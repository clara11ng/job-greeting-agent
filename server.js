import { createServer } from "node:http";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 5173);
const logPath = join(rootDir, "node-server.err.log");

loadEnv();

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);

    if (req.method === "POST" && url.pathname === "/api/generate") {
      await handleGenerate(req, res);
      return;
    }

    if (req.method !== "GET") {
      sendJson(res, 405, { error: "Method not allowed" });
      return;
    }

    const pathname = url.pathname === "/" ? "/index.html" : url.pathname;
    const filePath = resolve(rootDir, `.${decodeURIComponent(pathname)}`);

    if (!filePath.startsWith(rootDir)) {
      sendJson(res, 403, { error: "Forbidden" });
      return;
    }

    const content = await readFile(filePath);
    res.writeHead(200, {
      "Content-Type": mimeTypes[extname(filePath)] || "application/octet-stream",
    });
    res.end(content);
  } catch (error) {
    sendJson(res, 404, { error: "Not found" });
  }
});

server.on("error", (error) => {
  appendFileSync(logPath, `${new Date().toISOString()} ${error.stack || error.message}\n`);
});

process.on("uncaughtException", (error) => {
  appendFileSync(logPath, `${new Date().toISOString()} ${error.stack || error.message}\n`);
  process.exit(1);
});

process.on("unhandledRejection", (error) => {
  appendFileSync(logPath, `${new Date().toISOString()} ${error?.stack || error}\n`);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Job Greeting Agent running at http://127.0.0.1:${port}`);
});

async function handleGenerate(req, res) {
  const apiKey = process.env.DIFY_API_KEY;
  const baseUrl = process.env.DIFY_API_BASE_URL || "https://api.dify.ai/v1";

  if (!apiKey || apiKey.includes("your-dify-api-key")) {
    sendJson(res, 501, {
      error: "DIFY_API_KEY is not configured. Copy .env.example to .env and fill your Dify app API key.",
    });
    return;
  }

  const payload = await readJsonBody(req);
  const difyResponse = await fetch(`${baseUrl.replace(/\/$/, "")}/workflows/run`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs: payload,
      response_mode: "blocking",
      user: process.env.DIFY_USER || "job-agent-demo",
    }),
  });

  const text = await difyResponse.text();
  let data;

  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }

  if (!difyResponse.ok) {
    sendJson(res, difyResponse.status, {
      error: data?.message || data?.error || "Dify request failed",
      detail: data,
    });
    return;
  }

  if (data?.data?.status === "failed") {
    sendJson(res, 502, {
      error: data.data.error || "Dify workflow failed",
      input_sizes: getInputSizes(payload),
      detail: data,
    });
    return;
  }

  sendJson(res, 200, data);
}

function getInputSizes(payload) {
  return Object.fromEntries(
    Object.entries(payload || {}).map(([key, value]) => [key, String(value ?? "").length]),
  );
}

function readJsonBody(req) {
  return new Promise((resolveBody, rejectBody) => {
    let raw = "";

    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 2_000_000) {
        rejectBody(new Error("Request body too large"));
        req.destroy();
      }
    });

    req.on("end", () => {
      try {
        resolveBody(JSON.parse(raw || "{}"));
      } catch (error) {
        rejectBody(error);
      }
    });
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function loadEnv() {
  const envPath = join(rootDir, ".env");
  if (!existsSync(envPath)) return;

  const lines = readFileSync(envPath, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const equalsIndex = trimmed.indexOf("=");
    if (equalsIndex === -1) continue;

    const key = trimmed.slice(0, equalsIndex).trim();
    const value = trimmed.slice(equalsIndex + 1).trim().replace(/^["']|["']$/g, "");

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}
