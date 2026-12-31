/* Shared deterministic metadata helpers for static blog pages. */
"use strict";
const path = require("node:path");
const SITE = "https://gabrielwendell.github.io/";
const AUTHOR = "Gabriel Wendell Celestino Rocha";
const BLOG_NAME = "Gabriel Wendell – Blog";
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const url = dest => new URL(dest === "index.html" ? "" : dest, SITE).href;
const rel = (from, to) => path.posix.relative(path.posix.dirname(from), to);
const rssLink = dest => `<link rel="alternate" type="application/rss+xml" title="${esc(BLOG_NAME)} RSS" href="${esc(rel(dest, "feed.xml"))}" />`;

function metadataHead({dest, title, description, cover, post = null, date = null, blog = false}) {
  const meta = (attr, name, content) => `<meta ${attr}="${esc(name)}" content="${esc(content)}" />`;
  const lines = [
    `<link rel="canonical" href="${esc(url(dest))}" />`,
    rssLink(dest),
    meta("name","author",AUTHOR),
    meta("property","og:type",post ? "article" : "website"),
    meta("property","og:site_name",BLOG_NAME),
    meta("property","og:title",title),
    meta("property","og:description",description),
    meta("property","og:url",url(dest)),
    meta("name","twitter:card",cover ? "summary_large_image" : "summary"),
    meta("name","twitter:title",title),
    meta("name","twitter:description",description)
  ];
  if (cover) {
    lines.push(meta("property","og:image",url(cover.src)),meta("property","og:image:alt",cover.alt),meta("name","twitter:image",url(cover.src)),meta("name","twitter:image:alt",cover.alt));
  }
  if (post) {
    lines.push(meta("property","article:author",SITE));
    if (date.length === 10) lines.push(meta("property","article:published_time",date));
    post.tags.forEach(tag => lines.push(meta("property","article:tag",tag)));
  }
  if (post || blog) {
    const data = {
      "@context": "https://schema.org",
      "@type": post ? "BlogPosting" : "Blog",
      ...(post ? {headline:title,mainEntityOfPage:{"@type":"WebPage","@id":url(dest)}} : {name:title}),
      description,
      url:url(dest),
      inLanguage:"en",
      author:{"@type":"Person", name:AUTHOR, url:SITE},
      ...(cover ? {image:url(cover.src)} : {}),
      ...(post ? {isPartOf:{"@type":"Blog", name:BLOG_NAME, url:url("blog.html")}, keywords:post.tags.join(", ")} : {}),
      ...(post && date.length === 10 ? {datePublished:date} : {})
    };
    lines.push(`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`);
  }
  return lines.map(line => "  " + line).join("\n");
}

module.exports = {SITE, AUTHOR, BLOG_NAME, esc, url, rel, rssLink, metadataHead};
