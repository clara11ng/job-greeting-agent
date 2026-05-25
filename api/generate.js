export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.DIFY_API_KEY;
  const baseUrl = process.env.DIFY_API_BASE_URL || "https://api.dify.ai/v1";

  if (!apiKey) {
    return res.status(500).json({ error: "DIFY_API_KEY is not configured" });
  }

  try {
    const difyResponse = await fetch(`${baseUrl.replace(/\/$/, "")}/workflows/run`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: req.body || {},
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
      return res.status(difyResponse.status).json({
        error: data?.message || data?.error || "Dify request failed",
        detail: data,
      });
    }

    if (data?.data?.status === "failed") {
      return res.status(502).json({
        error: data.data.error || "Dify workflow failed",
        detail: data,
      });
    }

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({
      error: error.message || "Server error",
    });
  }
}
