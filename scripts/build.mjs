#!/usr/bin/env node
/* ============================================================
   日志构建脚本（零依赖）
   读取 posts/*.md，生成 data/posts.js 与 rss.xml
   用法：node scripts/build.mjs
   ============================================================ */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const markdown = require("../js/markdown.js");

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const POSTS_DIR = join(ROOT, "posts");
const DATA_DIR = join(ROOT, "data");
const RSS_PATH = join(ROOT, "rss.xml");

// 站点地址：仓库名 blog 时用 /blog；如果仓库名是 shaunchuan.github.io（用户主页），改成 https://shaunchuan.github.io
const SITE_URL = "https://shaunchuan.github.io/blog";
const SITE_TITLE = "黎忠顺的开发日志";
const SITE_DESC = "记录项目进度、踩坑与技术笔记。";

function parseFrontMatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0].trim() !== "---") {
    throw new Error("front matter 必须以 --- 开头");
  }
  let i = 1;
  const meta = {};
  for (; i < lines.length; i++) {
    if (lines[i].trim() === "---") break;
    const m = lines[i].match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (m) {
      const val = m[2].trim();
      meta[m[1]] = /^".*"$/.test(val) ? val.slice(1, -1) : val;
    }
  }
  const body = lines.slice(i + 1).join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
  if (!meta.no || !meta.slug || !meta.title || !meta.dateLabel) {
    throw new Error(`posts/${lines.join("")} 缺少必填字段（no/slug/title/dateLabel）`);
  }
  return {
    no: meta.no,
    slug: meta.slug,
    title: meta.title,
    dateLabel: meta.dateLabel,
    minutes: meta.minutes ? String(meta.minutes) : "3",
    tags: meta.tags ? JSON.parse(meta.tags) : [],
    excerpt: meta.excerpt || "",
    body: body
  };
}

function escapeTemplate(s) {
  return s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
}

function toRFC822(dateLabel) {
  const [y, m, d] = dateLabel.split(".").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toUTCString();
}

function escapeXml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const files = readdirSync(POSTS_DIR)
  .filter((f) => f.endsWith(".md"))
  .sort()
  .reverse(); // 04-xxx 在前

const posts = files.map((f) => parseFrontMatter(readFileSync(join(POSTS_DIR, f), "utf8")));
posts.sort((a, b) => b.dateLabel.localeCompare(a.dateLabel));

// ---------- 生成 data/posts.js ----------
const jsItems = posts
  .map((p) => {
    return (
      "  {\n" +
      `    no: ${JSON.stringify(p.no)},\n` +
      `    slug: ${JSON.stringify(p.slug)},\n` +
      `    title: ${JSON.stringify(p.title)},\n` +
      `    dateLabel: ${JSON.stringify(p.dateLabel)},\n` +
      `    minutes: ${p.minutes},\n` +
      `    tags: ${JSON.stringify(p.tags)},\n` +
      `    excerpt: ${JSON.stringify(p.excerpt)},\n` +
      "    body: `" +
      escapeTemplate(p.body) +
      "`\n" +
      "  }"
    );
  })
  .join(",\n");

const jsOut =
  "// 此文件由 scripts/build.mjs 自动生成，请勿手改。\n" +
  "// 编辑 posts/*.md 后运行：node scripts/build.mjs\n" +
  "window.POSTS = [\n" +
  jsItems +
  "\n];\n";
mkdirSync(DATA_DIR, { recursive: true });
writeFileSync(join(DATA_DIR, "posts.js"), jsOut, "utf8");

// ---------- 生成 rss.xml ----------
const items = posts
  .map((p) => {
    const link = `${SITE_URL}/post.html?id=${p.slug}`;
    const html = markdown.render(p.body);
    return (
      "  <item>\n" +
      `    <title>${escapeXml(p.title)}</title>\n` +
      `    <link>${escapeXml(link)}</link>\n` +
      `    <guid isPermaLink="false">${escapeXml(link)}</guid>\n` +
      `    <pubDate>${toRFC822(p.dateLabel)}</pubDate>\n` +
      `    <description><![CDATA[${html}]]></description>\n` +
      `    <category>${escapeXml(p.tags[0] || "日志")}</category>\n` +
      "  </item>"
    );
  })
  .join("\n");

const rssOut =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n` +
  "  <channel>\n" +
  `    <title>${escapeXml(SITE_TITLE)}</title>\n` +
  `    <link>${escapeXml(SITE_URL)}/</link>\n` +
  `    <description>${escapeXml(SITE_DESC)}</description>\n` +
  `    <atom:link href="${escapeXml(SITE_URL)}/rss.xml" rel="self" type="application/rss+xml"/>\n` +
  `    <language>zh-cn</language>\n` +
  `    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n` +
  items +
  "\n  </channel>\n</rss>\n";
writeFileSync(RSS_PATH, rssOut, "utf8");

console.log(`✓ 生成 data/posts.js（${posts.length} 篇）`);
console.log(`✓ 生成 rss.xml`);
