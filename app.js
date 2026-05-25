const exampleResume = `李想｜产品运营｜3年经验

工作经历：
2022.07-至今  某在线教育公司  产品运营
- 负责学习产品的用户增长和转化优化，搭建新用户激活路径，将7日激活率从32%提升到46%。
- 与产品、研发、设计团队协作推进会员权益页改版，通过A/B测试使付费转化率提升18%。
- 负责用户分层运营，基于行为数据设计召回策略，月均召回沉默用户1.2万人。

项目经历：
增长活动项目：围绕暑期课程包设计裂变活动和站内触达策略，活动期间新增付费用户3200+，ROI提升至1.8。

技能：用户增长、数据分析、活动运营、A/B测试、SQL基础、跨部门协作、用户分层。`;

const exampleJd = `岗位：产品运营

岗位职责：
1. 负责用户增长、激活、留存和转化相关运营策略；
2. 基于数据分析发现用户行为问题，推动产品和运营策略优化；
3. 策划并落地线上活动，提升用户参与和付费转化；
4. 与产品、研发、设计等团队协作，推动项目落地并复盘效果。

任职要求：
1. 2年以上互联网产品运营或用户运营经验；
2. 熟悉用户分层、活动运营、数据分析和转化漏斗；
3. 具备较好的项目推进能力和跨部门沟通能力；
4. 有教育、内容或会员业务经验优先。`;

const platformConfig = {
  boss: {
    name: "Boss 直聘",
    style: "短、直接、口语化",
    maxHint: "建议 80-140 字",
  },
  liepin: {
    name: "猎聘",
    style: "职业化，突出年限和成果",
    maxHint: "建议 120-180 字",
  },
  "linkedin-cn": {
    name: "LinkedIn 中文",
    style: "礼貌、正式、适合弱关系沟通",
    maxHint: "建议 120-180 字",
  },
  "linkedin-en": {
    name: "LinkedIn 英文",
    style: "英文商务私信",
    maxHint: "建议 70-120 words",
  },
  referral: {
    name: "内推私聊",
    style: "自然、可信、方便对方转发",
    maxHint: "建议 100-160 字",
  },
  email: {
    name: "邮件投递",
    style: "正式、结构清晰、包含邮件主题",
    maxHint: "建议 180-350 字",
  },
};

const toneConfig = {
  natural: "自然亲和",
  concise: "简洁直接",
  formal: "专业正式",
  confident: "高匹配自信",
};

const skillKeywords = [
  "用户增长",
  "数据分析",
  "活动运营",
  "产品运营",
  "用户运营",
  "A/B测试",
  "SQL",
  "转化",
  "留存",
  "激活",
  "跨部门",
  "项目推进",
  "用户分层",
  "会员",
  "教育",
  "内容",
  "B端",
  "C端",
  "销售",
  "市场",
  "社群",
  "增长",
  "运营策略",
];

const englishTerms = {
  用户增长: "user growth",
  数据分析: "data analysis",
  活动运营: "campaign operations",
  产品运营: "product operations",
  用户运营: "user operations",
  "A/B测试": "A/B testing",
  SQL: "SQL",
  转化: "conversion optimization",
  留存: "retention",
  激活: "activation",
  跨部门: "cross-functional collaboration",
  项目推进: "project execution",
  用户分层: "user segmentation",
  会员: "membership business",
  教育: "education",
  内容: "content business",
  B端: "B2B",
  C端: "B2C",
  销售: "sales",
  市场: "marketing",
  社群: "community operations",
  增长: "growth",
  运营策略: "operations strategy",
};

const englishRoles = {
  产品运营: "Product Operations",
  用户运营: "User Operations",
  数据分析: "Data Analyst",
  产品经理: "Product Manager",
  市场运营: "Marketing Operations",
  内容运营: "Content Operations",
  该岗位: "this role",
};

const els = {
  resume: document.querySelector("#resume"),
  jd: document.querySelector("#jd"),
  platform: document.querySelector("#platform"),
  tone: document.querySelector("#tone"),
  length: document.querySelector("#length"),
  school: document.querySelector("#school"),
  major: document.querySelector("#major"),
  gradYear: document.querySelector("#gradYear"),
  startDate: document.querySelector("#startDate"),
  daysPerWeek: document.querySelector("#daysPerWeek"),
  duration: document.querySelector("#duration"),
  resumeFile: document.querySelector("#resumeFile"),
  fileStatus: document.querySelector("#fileStatus"),
  jdImage: document.querySelector("#jdImage"),
  jdImageStatus: document.querySelector("#jdImageStatus"),
  loadExample: document.querySelector("#loadExample"),
  generate: document.querySelector("#generate"),
  clear: document.querySelector("#clear"),
  outputs: document.querySelector("#outputs"),
  emptyState: document.querySelector("#emptyState"),
  status: document.querySelector("#status"),
  insights: document.querySelector("#insights"),
};

const lengthConfig = {
  "80-120": {
    name: "80-120 字",
    hint: "适合先试探沟通",
    tier: "short",
  },
  "120-180": {
    name: "120-180 字",
    hint: "适合大多数招聘平台",
    tier: "standard",
  },
  "180-260": {
    name: "180-260 字",
    hint: "适合高匹配岗位或正式沟通",
    tier: "long",
  },
  "260-350": {
    name: "260-350 字",
    hint: "适合充分说明匹配理由",
    tier: "extraLong",
  },
};

async function readTextFile(file) {
  return file.text();
}

async function readDocxFile(file) {
  if (!window.mammoth) {
    throw new Error("DOCX 解析库未加载，请检查网络后重试，或先复制简历文本。");
  }

  const arrayBuffer = await file.arrayBuffer();
  const result = await window.mammoth.extractRawText({ arrayBuffer });
  return result.value.trim();
}

async function readPdfFile(file) {
  const pdfjs = window.pdfjsLib || globalThis.pdfjsLib;
  if (!pdfjs) {
    throw new Error("PDF 解析库未加载，请检查网络后重试，或先复制简历文本。");
  }

  if (pdfjs.GlobalWorkerOptions) {
    pdfjs.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs";
  }

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  const pages = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => item.str).join(" "));
  }

  return pages.join("\n").trim();
}

async function readResumeFile(file) {
  const fileName = file.name.toLowerCase();

  if (fileName.endsWith(".txt") || fileName.endsWith(".md")) {
    return readTextFile(file);
  }

  if (fileName.endsWith(".docx")) {
    return readDocxFile(file);
  }

  if (fileName.endsWith(".pdf")) {
    return readPdfFile(file);
  }

  throw new Error("暂不支持该文件格式，请上传 PDF、DOCX、TXT 或 MD。");
}

async function readJdImage(file) {
  if (!window.Tesseract) {
    throw new Error("图片识别库未加载，请检查网络后重试，或先手动粘贴 JD 文本。");
  }

  const result = await window.Tesseract.recognize(file, "chi_sim+eng", {
    logger(progress) {
      if (progress.status === "recognizing text") {
        const percent = Math.round(progress.progress * 100);
        els.jdImageStatus.textContent = `正在识别截图文字：${percent}%`;
      }
    },
  });

  return result.data.text.trim();
}

function normalizeText(text) {
  return text.replace(/\s+/g, " ").trim();
}

function findKeywords(resume, jd) {
  const source = `${resume} ${jd}`;
  return skillKeywords.filter((keyword) => source.includes(keyword));
}

function findSharedKeywords(resume, jd) {
  return skillKeywords.filter((keyword) => resume.includes(keyword) && jd.includes(keyword));
}

function extractProofPoints(resume) {
  const proofs = [];
  const patterns = [
    /[\u4e00-\u9fa5A-Za-z0-9/]+率[^，。；;\n]*(?:提升|从)[^，。；;\n]*/g,
    /月均召回[^，。；;\n]*/g,
    /新增[^，。；;\n]*/g,
    /ROI[^，。；;\n]*/g,
  ];

  patterns.forEach((pattern) => {
    const matches = resume.match(pattern);
    if (matches) proofs.push(...matches);
  });

  return [...new Set(proofs.map((proof) => proof.trim()))].slice(0, 2);
}

function splitSentences(text) {
  return text
    .split(/[\n。；;]+/)
    .map((sentence) => sentence.replace(/^[-•\s]+/, "").trim())
    .filter((sentence) => sentence.length >= 8);
}

function extractEvidenceSentences(resume, keywords) {
  const sentences = splitSentences(resume);
  const evidence = [];

  keywords.forEach((keyword) => {
    const matched = sentences.find((sentence) => sentence.includes(keyword));
    if (matched) {
      evidence.push({
        keyword,
        sentence: matched.length > 58 ? `${matched.slice(0, 58)}...` : matched,
      });
    }
  });

  return evidence
    .filter((item, index, array) => array.findIndex((other) => other.sentence === item.sentence) === index)
    .slice(0, 3);
}

function inferRole(jd) {
  const commonRoles = ["产品运营", "用户运营", "数据分析", "产品经理", "市场运营", "内容运营"];
  const roleMatch = jd.match(/岗位[:：]\s*([^。；;，,\n]+)/);

  if (roleMatch) {
    const rawRole = roleMatch[1].replace(/\s+/g, "");
    const knownRole = commonRoles.find((role) => rawRole.includes(role));
    return knownRole || rawRole.slice(0, 12);
  }

  return commonRoles.find((role) => jd.includes(role)) || "该岗位";
}

function buildHighlights(resume, jd) {
  const shared = findSharedKeywords(resume, jd);
  const all = findKeywords(resume, jd);
  const proofs = extractProofPoints(resume);
  const role = inferRole(jd);

  const core = shared.length ? shared.slice(0, 4) : all.slice(0, 4);
  const evidence = extractEvidenceSentences(resume, core);
  const proof = proofs.length ? proofs.join("、") : "相关项目经验";

  return {
    role,
    core,
    evidence,
    proof,
    hasStrongMatch: shared.length >= 3,
  };
}

function getCandidateProfile() {
  return {
    school: els.school.value.trim(),
    major: els.major.value.trim(),
    gradYear: els.gradYear.value.trim(),
    startDate: els.startDate.value.trim(),
    daysPerWeek: els.daysPerWeek.value,
    duration: els.duration.value,
  };
}

function buildProfileIntro(profile, platform) {
  const school = profile.school || "XX大学";
  const major = profile.major || "相关专业";
  const gradYear = profile.gradYear || "应届";
  const startDate = profile.startDate || "近期";

  if (platform === "linkedin-en") {
    return `I am a ${gradYear} student majoring in ${major} at ${school}, available from ${startDate} for ${profile.daysPerWeek} days per week and a ${profile.duration} internship.`;
  }

  return `我是${school}${major}专业${gradYear}学生，最早${startDate}到岗，可每周到岗${profile.daysPerWeek}天，实习${profile.duration}。`;
}

function buildFitSentence(highlights, platform) {
  if (platform === "linkedin-en") {
    return `My background matches this role in ${toEnglishList(highlights.core.slice(0, 3))}, with outcomes such as ${toEnglishProof(highlights.proof)}.`;
  }

  const coreText = highlights.core.length ? highlights.core.slice(0, 3).join("、") : "岗位相关能力";
  const evidenceText = highlights.evidence.length
    ? `例如${highlights.evidence.map((item) => `“${item.sentence}”`).join("，")}`
    : "";
  const proofText =
    highlights.proof === "相关项目经验"
      ? evidenceText || "简历中有相关项目和实践经历"
      : `简历中有${highlights.proof}等项目结果${evidenceText ? `，也能对应到${evidenceText}` : ""}`;

  return `JD中提到的${coreText}与我的经历匹配度较高，${proofText}。`;
}

function buildClosing(platform) {
  if (platform === "email") return "随信附上简历，期待有机会进一步沟通，谢谢。";
  if (platform === "linkedin-en") return "I would be glad to connect and discuss further.";
  if (platform === "referral") return "如果方便的话，想请您帮忙看看是否适合内推，谢谢。";
  return "如果岗位还在招聘，期待进一步沟通，谢谢。";
}

function buildStructuredMessages(highlights, platform, index) {
  const profile = getCandidateProfile();
  const intro = buildProfileIntro(profile, platform);
  const fit = buildFitSentence(highlights, platform);
  const close = buildClosing(platform);
  const role = platform === "linkedin-en" ? toEnglishRole(highlights.role) : highlights.role;

  if (platform === "linkedin-en") {
  const messages = [
    `Hi, ${intro} ${fit} ${close}`,
    `Hello, ${intro} I am interested in the ${role} opportunity. ${fit} ${close}`,
    `Hi, ${intro} I noticed the ${role} role and would like to reach out. ${fit} ${close}`,
  ];
    return messages[index];
  }

  if (platform === "email") {
    const messages = [
      `您好，\n\n${intro}我关注到贵司正在招聘${role}，希望投递该岗位。\n\n${fit}\n\n${close}`,
      `您好，\n\n${intro}我想申请贵司${role}岗位。\n\n${fit}\n\n${close}`,
      `您好，\n\n${intro}看到贵司${role}岗位后比较感兴趣。\n\n${fit}\n\n${close}`,
    ];
    return messages[index];
  }

  const messages = [
    `您好，${intro}${fit}${close}`,
    `您好，${intro}我想沟通一下${role}岗位。${fit}${close}`,
    `您好，${intro}看到贵司${role}岗位后比较感兴趣。${fit}${close}`,
  ];
  return messages[index];
}

function toEnglishList(items) {
  const translated = items.map((item) => englishTerms[item] || item).filter(Boolean);

  if (!translated.length) return "relevant experience";
  if (translated.length === 1) return translated[0];
  if (translated.length === 2) return `${translated[0]} and ${translated[1]}`;

  return `${translated.slice(0, -1).join(", ")} and ${translated[translated.length - 1]}`;
}

function toEnglishRole(role) {
  return englishRoles[role] || role.replace(/[^\w\s-]/g, "") || "this role";
}

function toEnglishProof(proof) {
  if (!proof || proof === "相关项目经验") return "measurable project outcomes";

  return proof
    .replace(/将7日激活率从([\d.]+)%提升到([\d.]+)%/g, "improving 7-day activation from $1% to $2%")
    .replace(/通过A\/B测试使付费转化率提升([\d.]+)%/g, "increasing paid conversion by $1% through A/B testing")
    .replace(/月均召回沉默用户([\d.]+万人?)/g, "reactivating $1 inactive users per month")
    .replace(/新增付费用户([\d.]+\+?)/g, "acquiring $1 new paid users")
    .replace(/、/g, " and ")
    .replace(/[，。；：]/g, " ");
}

function getOpeningVariant(highlights, platform, tone, index) {
  return buildStructuredMessages(highlights, platform, index);
}

function buildChineseMatchDetails(highlights) {
  const core = highlights.core.length ? highlights.core.slice(0, 3) : ["岗位相关能力"];
  const coreText = core.join("、");
  const proofText = highlights.proof === "相关项目经验" ? "相关项目经历" : highlights.proof;
  const evidence = highlights.evidence;
  const evidenceLines = evidence.map((item) => `JD要求${item.keyword}，简历中对应经历是“${item.sentence}”。`);

  return [
    evidenceLines[0] || `具体来看，JD中比较强调${coreText}，我的简历中也有对应的项目和实践经历。`,
    evidenceLines[1] || `在经历匹配上，我可以重点说明${core[0]}相关内容，并结合${proofText}补充实际产出。`,
    core.length > 1
      ? evidenceLines[2] || `能力匹配上，${core.slice(1).join("、")}也和岗位要求有重合，可以作为沟通时的补充亮点。`
      : "能力匹配上，我的相关经历可以围绕岗位要求进一步展开说明。",
    "如果需要，我可以进一步补充项目目标、执行过程和结果数据，方便您判断匹配度。",
  ];
}

function splitChineseClosing(text) {
  const closings = [
    "如果岗位还在招聘，期待进一步沟通，谢谢。",
    "随信附上简历，期待有机会进一步沟通，谢谢。",
    "如果方便的话，想请您帮忙看看是否适合内推，谢谢。",
    "期待有机会进一步沟通，谢谢。",
  ];

  const closing = closings.find((item) => text.endsWith(item));

  if (!closing) {
    return { body: text, closing: "" };
  }

  return {
    body: text.slice(0, -closing.length),
    closing,
  };
}

function adjustLength(text, highlights, platform, length) {
  const tier = lengthConfig[length].tier;

  if (platform === "linkedin-en") {
    if (tier === "short") {
      return text.split(". ").slice(0, 2).join(". ").replace(/\.$/, "") + ".";
    }

    if (tier === "long" || tier === "extraLong") {
      const extra =
        tier === "extraLong"
          ? " I would also be happy to share more about the specific projects, metrics, and cross-functional work behind these results if helpful."
          : "";
      return `${text} In particular, I noticed that the role emphasizes ${toEnglishList(highlights.core.slice(0, 3))}, which aligns with the projects I have worked on. If the position is still open, I would be happy to share more details about my background and discuss whether there may be a good fit.${extra}`;
    }

    return text;
  }

  if (tier === "short") {
    return text
      .replace(/，也有[^。]+等可量化项目结果/g, "")
      .replace(/，也有[^。]+相关成果/g, "")
      .replace(/如果岗位还在招聘，/g, "")
      .replace(/进一步了解团队目前的招聘重点/g, "进一步沟通");
  }

  if (tier === "long" || tier === "extraLong") {
    const details = buildChineseMatchDetails(highlights);
    const { body, closing } = splitChineseClosing(text);
    const longText = `${body}${details[0]}${details[1]}`;

    if (tier === "extraLong") {
      return `${longText}${details[2]}${details[3]}${closing}`;
    }

    return `${longText}${closing}`;
  }

  return text;
}

function countDisplayChars(text, platform) {
  const cleanText = text.replace(/\s+/g, "");

  if (platform === "linkedin-en") {
    const words = text.trim().split(/\s+/).filter(Boolean);
    return {
      count: words.length,
      unit: "words",
      label: `${words.length} words`,
    };
  }

  return {
    count: cleanText.length,
    unit: "字",
    label: `${cleanText.length} 字`,
  };
}

function parseLengthRange(length) {
  const [min, max] = length.split("-").map(Number);
  return { min, max };
}

function getLengthMeta(text, platform, length) {
  const stats = countDisplayChars(text, platform);
  const range = parseLengthRange(length);

  return {
    ...stats,
    inRange: stats.count >= range.min && stats.count <= range.max,
    rangeLabel: getRangeLabel(platform, length),
  };
}

function getRangeLabel(platform, length) {
  const range = parseLengthRange(length);
  return platform === "linkedin-en"
    ? `target ${range.min}-${range.max} words`
    : `目标 ${range.min}-${range.max} 字`;
}

function fitsLengthRange(text, platform, length) {
  const stats = countDisplayChars(text, platform);
  const range = parseLengthRange(length);
  return stats.count >= range.min && stats.count <= range.max;
}

function polishMessage(text) {
  return text
    .replace(/\s+/g, "")
    .replace(/岗位岗位/g, "岗位")
    .replace(/，。/g, "。")
    .replace(/；。/g, "。")
    .replace(/、。/g, "。")
    .replace(/，$/g, "。")
    .replace(/，如果/g, "。如果")
    .replace(/希望想/g, "希望能")
    .replace(/进一步沟通下/g, "进一步沟通一下")
    .replace(/方便的话希望/g, "希望");
}

function trimChineseBySentence(text, platform, length) {
  const range = parseLengthRange(length);
  const sentences = text.match(/[^。！？!?]+[。！？!?]/g);

  if (!sentences || sentences.length <= 1) {
    return `${text.slice(0, range.max - 1).replace(/[，,；;：:]$/, "")}。`;
  }

  let compact = "";
  for (const sentence of sentences) {
    const next = `${compact}${sentence}`;
    if (countDisplayChars(next, platform).count > range.max) break;
    compact = next;
  }

  if (countDisplayChars(compact, platform).count >= range.min) return compact;
  return `${text.slice(0, range.max - 1).replace(/[，,；;：:]$/, "")}。`;
}

function fitLengthToRange(text, highlights, platform, length) {
  const range = parseLengthRange(length);

  if (platform === "linkedin-en") {
    let result = text.replace(/\s+/g, " ").trim();
    const additions = [
      `The strongest overlap is around ${toEnglishList(highlights.core.slice(0, 3))}.`,
      "I would be happy to share the relevant projects, metrics, and collaboration details if helpful.",
      "I am especially interested in roles where I can combine data-driven analysis with hands-on execution.",
      "If the role is still open, I would appreciate the chance to briefly discuss whether my background fits your current hiring needs.",
      "In my previous work, I focused not only on planning operational strategies but also on tracking results, validating assumptions, and iterating based on user behavior.",
      "That is why this opportunity stood out to me: the responsibilities appear to require both structured analysis and practical ownership of growth-related outcomes.",
      "I would be glad to provide more context on the scope of my work, the teams I collaborated with, and how those experiences may translate to this role.",
    ];

    for (const addition of additions) {
      if (countDisplayChars(result, platform).count >= range.min) break;
      result = `${result} ${addition}`;
    }

    while (countDisplayChars(result, platform).count < range.min) {
      result = `${result} I would welcome the opportunity to discuss this further and understand what the team is prioritizing for this position.`;
    }

    if (countDisplayChars(result, platform).count <= range.max) return result;

    const words = result.split(/\s+/).filter(Boolean);
    return words.slice(0, range.max).join(" ").replace(/[,:;]$/, ".").replace(/\.$/, "") + ".";
  }

  if (platform === "email") {
    let result = text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    const details = buildChineseMatchDetails(highlights);
    const additions = [
      `\n\n${details[0]}${details[1]}`,
      `\n\n${details[2]}${details[3]}`,
      "\n\n期待有机会进一步交流，也感谢您抽空阅读我的申请。",
    ];

    let closing = "";
    let body = result;

    const split = splitChineseClosing(result);
    body = split.body;
    closing = split.closing;
    result = body;

    for (const addition of additions) {
      if (countDisplayChars(result, platform).count >= range.min) break;
      result = `${result}${addition}`;
    }

    result = `${result}${closing}`;

    if (countDisplayChars(result, platform).count <= range.max) return result;

    return trimChineseBySentence(result, platform, length);
  }

  let result = polishMessage(text);
  const core = highlights.core.length ? highlights.core.slice(0, 3).join("、") : "岗位相关能力";
  const additions = [
    ...buildChineseMatchDetails(highlights),
    `整体看，我和岗位中${core}相关要求有较明确的对应关系。`,
  ];

  if (countDisplayChars(result, platform).count < range.min) {
    const split = splitChineseClosing(result);
    result = split.body;

    for (const addition of additions) {
      if (countDisplayChars(`${result}${split.closing}`, platform).count >= range.min) break;
      result = polishMessage(`${result}${addition}`);
    }

    result = polishMessage(`${result}${split.closing}`);
  }

  const stats = countDisplayChars(result, platform);
  if (stats.count <= range.max) return result;

  return polishMessage(trimChineseBySentence(result, platform, length));
}

function adaptForPlatform(text, platform) {
  if (platform === "liepin") {
    return text.replace("您好，", "您好，我正在关注新的职业机会，");
  }

  if (platform === "referral") {
    return text
      .replace("贵司", "这个团队")
      .replace("希望能和您进一步沟通这个机会。", "如果方便的话，想请您帮忙看看是否适合内推。");
  }

  if (platform === "linkedin-cn") {
    return text.replace("您好，", "您好，很高兴连接到您。");
  }

  if (platform === "email") {
    return text;
  }

  return text;
}

function renderInsights(highlights, platform, length) {
  const config = platformConfig[platform];
  const matchText = highlights.core.length ? highlights.core.slice(0, 3).join("、") : "简历信息不足";
  const riskText = highlights.hasStrongMatch ? "未发现明显夸大" : "匹配点较少，建议补充经历";

  els.insights.innerHTML = `
    <div>
      <span class="metric-label">匹配亮点</span>
      <strong>${matchText}</strong>
    </div>
    <div>
      <span class="metric-label">平台风格</span>
      <strong>${config.name}｜${getRangeLabel(platform, length).replace("target ", "")}</strong>
    </div>
    <div>
      <span class="metric-label">风险检查</span>
      <strong class="${highlights.hasStrongMatch ? "" : "warning"}">${riskText}</strong>
    </div>
  `;
}

function normalizeOutputItem(item) {
  if (typeof item === "string") {
    return {
      text: item,
      highlights: [],
      word_count: null,
      reason: "",
    };
  }

  return {
    text: item.text || "",
    highlights: Array.isArray(item.highlights) ? item.highlights : [],
    word_count: Number.isFinite(Number(item.word_count)) ? Number(item.word_count) : null,
    reason: item.reason || "",
  };
}

function renderOutputs(messages, highlights, platform, tone, length) {
  els.emptyState.style.display = "none";
  els.outputs.innerHTML = "";

  messages.map(normalizeOutputItem).forEach((item, index) => {
    const message = item.text;
    const lengthMeta = item.word_count
      ? {
          count: item.word_count,
          label: platform === "linkedin-en" ? `${item.word_count} words` : `${item.word_count} 字`,
          inRange: fitsLengthRangeByCount(item.word_count, length),
        }
      : getLengthMeta(message, platform, length);
    const cardHighlights = item.highlights.length ? item.highlights : highlights.core;
    const reasonText =
      item.reason ||
      `突出点：${cardHighlights.length ? cardHighlights.join("、") : "岗位相关经历"}。平台适配：${platformConfig[platform].style}；长度策略：${lengthConfig[length].hint}${platform === "email" ? "；邮件主题建议按招聘方要求填写" : ""}。`;
    const card = document.createElement("article");
    card.className = "message-card";
    card.innerHTML = `
      <div class="card-top">
        <h3 class="card-title">版本 ${index + 1}</h3>
        <div class="tag-row">
          <span class="tag">${toneConfig[tone]}</span>
          <span class="tag ${lengthMeta.inRange ? "" : "warning-tag"}">${lengthMeta.label}｜${getRangeLabel(platform, length)}</span>
        </div>
      </div>
      <p class="message-text">${message}</p>
      <p class="reason">${reasonText}</p>
      <div class="card-actions">
        <button class="copy-button" type="button">复制</button>
        <button class="rewrite-button" type="button">更自然</button>
      </div>
    `;

    card.querySelector(".copy-button").addEventListener("click", async (event) => {
      await navigator.clipboard.writeText(message);
      event.currentTarget.textContent = "已复制";
      setTimeout(() => {
        event.currentTarget.textContent = "复制";
      }, 1100);
    });

    card.querySelector(".rewrite-button").addEventListener("click", () => {
      const rewritten = message
        .replace(/较为匹配/g, "比较匹配")
        .replace(/期待有机会/g, "希望有机会")
        .replace(/进一步交流/g, "进一步聊聊")
        .replace(/贵司/g, platform === "boss" ? "你们公司" : "贵司");
      card.querySelector(".message-text").textContent = rewritten;
    });

    els.outputs.appendChild(card);
  });
}

function fitsLengthRangeByCount(count, length) {
  const range = parseLengthRange(length);
  return count >= range.min && count <= range.max;
}

function collectPayload(resume, jd, platform, tone, length) {
  return {
    resume,
    jd,
    platform: platformConfig[platform]?.name || platform,
    tone: toneConfig[tone] || tone,
    length,
    school: els.school.value.trim(),
    major: els.major.value.trim(),
    gradYear: els.gradYear.value.trim(),
    startDate: els.startDate.value.trim(),
    daysPerWeek: els.daysPerWeek.value,
    duration: els.duration.value,
  };
}

async function requestDify(payload) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const message = error.error || "Dify 请求失败";
    const detail = error.input_sizes ? ` 输入长度：${JSON.stringify(error.input_sizes)}` : "";
    throw new Error(`${message}${detail}`);
  }

  return response.json();
}

function extractDifyText(data) {
  const outputs = data?.data?.outputs || data?.outputs || data?.data || data;
  return outputs?.result || outputs?.text || outputs?.answer || outputs?.output || data?.raw || "";
}

function parseModelResult(data) {
  const rawText = typeof data === "string" ? data : extractDifyText(data);
  const cleaned = stripReasoningText(String(rawText))
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const messagesIndex = cleaned.indexOf('"messages"');
  const jsonStart = messagesIndex >= 0 ? cleaned.lastIndexOf("{", messagesIndex) : cleaned.indexOf("{");
  const jsonEnd = cleaned.lastIndexOf("}");
  const jsonText = jsonStart >= 0 && jsonEnd >= jsonStart ? cleaned.slice(jsonStart, jsonEnd + 1) : cleaned;
  const parsed = JSON.parse(jsonText);

  if (!Array.isArray(parsed.messages)) {
    throw new Error("模型结果缺少 messages 数组");
  }

  return parsed;
}

function stripReasoningText(text) {
  return text
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<think>[\s\S]*?(?=\{\s*"messages"\s*:)/gi, "")
    .replace(/```json/gi, "```");
}

function isInvalidModelMessage(text) {
  if (!text || text.includes("{{") || text.includes("}}")) return true;
  const sentences = text.match(/[^。！？!?]+[。！？!?]/g) || [];
  const seen = new Set();

  for (const sentence of sentences.map((item) => item.trim())) {
    if (sentence.length < 10) continue;
    if (seen.has(sentence)) return true;
    seen.add(sentence);
  }

  return false;
}

function generateLocalMessages(resume, jd, platform, tone, length) {
  const highlights = buildHighlights(resume, jd);
  const messages = [0, 1, 2].map((index) => {
    const base = getOpeningVariant(highlights, platform, tone, index);
    const adjusted = adjustLength(adaptForPlatform(base, platform), highlights, platform, length);
    return fitLengthToRange(adjusted, highlights, platform, length);
  });

  return { highlights, messages };
}

async function generate() {
  const resume = normalizeText(els.resume.value);
  const jd = normalizeText(els.jd.value);
  const platform = els.platform.value;
  const tone = els.tone.value;
  const length = els.length.value;

  if (!resume || !jd) {
    els.status.textContent = "缺少输入";
    els.emptyState.style.display = "grid";
    els.emptyState.querySelector("h3").textContent = "需要简历和 JD";
    els.emptyState.querySelector("p").textContent = "请先粘贴简历和目标岗位 JD，或者点击左侧的“填入示例”。";
    els.outputs.innerHTML = "";
    return;
  }

  els.status.textContent = "调用模型中";
  const local = generateLocalMessages(resume, jd, platform, tone, length);

  try {
    const modelData = await requestDify(collectPayload(resume, jd, platform, tone, length));
    const parsed = parseModelResult(modelData);
    const messages = parsed.messages.filter((message) => message?.text).slice(0, 3);

    if (messages.length !== 3) {
      throw new Error("模型没有返回 3 条话术");
    }

    if (messages.some((message) => isInvalidModelMessage(message.text))) {
      throw new Error("模型结果包含未替换变量或重复句子");
    }

    els.status.textContent = "模型已生成";
    renderInsights(local.highlights, platform, length);
    renderOutputs(messages, local.highlights, platform, tone, length);
  } catch (error) {
    console.warn(error);
    els.status.textContent = getFallbackStatus(error);
    els.status.title = error.message || "";
    renderInsights(local.highlights, platform, length);
    renderOutputs(local.messages, local.highlights, platform, tone, length);
  }
}

function getFallbackStatus(error) {
  const message = error?.message || "";

  if (message.includes("fetch")) return "Dify 未连接";
  if (message.includes("429") || message.includes("速率限制")) return "Dify 限流";
  if (message.includes("余额") || message.includes("quota")) return "Dify 额度异常";
  if (message.includes("JSON") || message.includes("Unexpected") || message.includes("模型结果")) return "Dify 格式异常";

  return "本地兜底生成";
}

els.loadExample.addEventListener("click", () => {
  els.resume.value = exampleResume;
  els.jd.value = exampleJd;
  els.platform.value = "boss";
  els.tone.value = "natural";
  els.length.value = "120-180";
  els.school.value = "某某大学";
  els.major.value = "市场营销";
  els.gradYear.value = "2027届";
  els.startDate.value = "6月中旬";
  els.daysPerWeek.value = "5";
  els.duration.value = "6个月";
  els.fileStatus.textContent = "已填入示例简历";
  els.jdImageStatus.textContent = "已填入示例 JD";
  els.status.textContent = "示例已填入";
});

els.resumeFile.addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (!file) return;

  els.fileStatus.textContent = `正在读取：${file.name}`;
  els.resumeFile.disabled = true;

  try {
    const text = await readResumeFile(file);
    if (!text) {
      throw new Error("没有从文件中读取到文本，请确认文件不是扫描件或图片版 PDF。");
    }

    els.resume.value = text;
    els.fileStatus.textContent = `已读取：${file.name}`;
    els.status.textContent = "简历已导入";
  } catch (error) {
    els.fileStatus.textContent = error.message;
    els.status.textContent = "文件读取失败";
  } finally {
    els.resumeFile.disabled = false;
  }
});

els.jdImage.addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (!file) return;

  els.jdImageStatus.textContent = `正在读取：${file.name}`;
  els.jdImage.disabled = true;

  try {
    const text = await readJdImage(file);
    if (!text) {
      throw new Error("没有从图片中识别到文字，请换一张更清晰的截图或手动粘贴 JD。");
    }

    els.jd.value = text;
    els.jdImageStatus.textContent = `已识别：${file.name}`;
    els.status.textContent = "JD 已导入";
  } catch (error) {
    els.jdImageStatus.textContent = error.message;
    els.status.textContent = "图片识别失败";
  } finally {
    els.jdImage.disabled = false;
  }
});

els.generate.addEventListener("click", generate);

els.clear.addEventListener("click", () => {
  els.resume.value = "";
  els.jd.value = "";
  els.school.value = "";
  els.major.value = "";
  els.gradYear.value = "2027届";
  els.startDate.value = "";
  els.daysPerWeek.value = "5";
  els.duration.value = "6个月";
  els.resumeFile.value = "";
  els.jdImage.value = "";
  els.fileStatus.textContent = "支持 PDF / DOCX / TXT / MD，也可以直接粘贴文本";
  els.jdImageStatus.textContent = "支持 PNG / JPG / WEBP，也可以直接粘贴文本";
  els.outputs.innerHTML = "";
  els.emptyState.style.display = "grid";
  els.emptyState.querySelector("h3").textContent = "先放入一份简历和一个 JD";
  els.emptyState.querySelector("p").textContent =
    "Agent 会先提取匹配点，再生成 3 条适合当前平台的开场白。面试官也可以直接点“填入示例”快速体验。";
  els.status.textContent = "等待输入";
  els.insights.innerHTML = `
    <div>
      <span class="metric-label">匹配亮点</span>
      <strong>未分析</strong>
    </div>
    <div>
      <span class="metric-label">平台风格</span>
      <strong>未选择</strong>
    </div>
    <div>
      <span class="metric-label">风险检查</span>
      <strong>未检查</strong>
    </div>
  `;
});
