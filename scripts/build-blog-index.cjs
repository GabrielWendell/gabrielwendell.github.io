/* Generate the static blog homepage sections from blog/catalog.js.
 * Run node scripts/build-blog-index.cjs after catalog changes. --check
 * reports generated markup that is out of date without writing anything.
 */
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const catalogScope = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "blog/catalog.js"), "utf8"), catalogScope);
const { posts, collections, featuredCollectionId } = catalogScope.window.BLOG_CATALOG;
const byId = new Map(posts.map(post => [post.id, post]));
const esc = text => String(text ?? "").replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[character]));
const slug = text => String(text).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
  .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const sortedUnique = values => [...new Set(values)].sort((a, b) => a.localeCompare(b, "en"));
const tagLabels = {"tda":"TDA","cnn":"CNN"};
const tagLabel = tag => tagLabels[tag] || tag.replace(/-/g, " ");
function image(cover, className, eager = false) {
  if (!cover || !cover.src) return `<div class="${className} blog-cover-fallback" aria-hidden="true"></div>`;
  return `<div class="${className}${cover.src.startsWith("blog_assets/covers/") ? " blog-cover-illustration" : ""}"><img src="${esc(cover.src)}" alt="${esc(cover.alt || "")}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" /></div>`;
}
function article(post) {
  const tags = post.tags.map(tag => `<a class="blog-tag" href="blog.html?tag=${encodeURIComponent(tag)}#browse" data-filter-tag="${esc(tag)}">${esc(tagLabel(tag))}</a>`).join("");
  return `<article class="blog-entry" data-post-id="${esc(post.id)}">
    ${image(post.cover, "blog-entry-cover")}
    <div class="blog-entry-body">
      <p class="blog-entry-meta"><time datetime="${esc(post.date)}">${esc(post.dateLabel)}</time><span aria-hidden="true">·</span>${esc(post.readingMinutes)} min read${post.seriesPart ? `<span aria-hidden="true">·</span>Part ${esc(post.seriesPart)}` : ""}</p>
      <p class="blog-entry-topic">${esc(post.topics[0])}</p>
      <h3><a href="${esc(post.path)}">${esc(post.title)}</a></h3>
      <p class="blog-entry-excerpt">${esc(post.excerpt)}</p>
      <p class="blog-entry-form"><span>${esc(post.type)}</span><span>${esc(post.level)}</span></p>
      <div class="blog-tags" aria-label="Article tags">${tags}</div>
    </div>
  </article>`;
}
function selectBlock(id, label, name, placeholder, pairs) {
  return `<div class="blog-filter-field">
    <label for="${id}">${esc(label)}</label>
    <select id="${id}" name="${name}"><option value="">${esc(placeholder)}</option>${pairs.map(([value, text]) => `<option value="${esc(value)}">${esc(text)}</option>`).join("")}</select>
  </div>`;
}
const filters = `<div class="blog-filter-facets">
  ${selectBlock("blog-topic", "Topic", "topic", "All topics", sortedUnique(posts.flatMap(post => post.topics)).map(topic => [slug(topic), topic]))}
  ${selectBlock("blog-format", "Format", "format", "All formats", sortedUnique(posts.map(post => post.type)).map(type => [slug(type), type]))}
  ${selectBlock("blog-level", "Technical level", "level", "All levels", ["Introductory","Intermediate","Advanced"].filter(level => posts.some(post => post.level === level)).map(level => [slug(level), level]))}
  ${selectBlock("blog-tag", "Tag", "tag", "All tags", sortedUnique(posts.flatMap(post => post.tags)).map(tag => [tag, tagLabel(tag)]))}
</div>`;
function collectionCard(collection) {
  return `<article class="blog-collection">
    ${image(collection.cover, "blog-collection-cover")}
    <div class="blog-collection-body">
      <p class="blog-entry-meta">${esc(collection.kind)} <span aria-hidden="true">·</span> ${collection.postIds.length} articles</p>
      <h3><a href="${esc(collection.path)}">${esc(collection.title)}</a></h3>
      <p>${esc(collection.description)}</p>
      ${collection.playground ? `<a class="blog-collection-demo" href="${esc(collection.playground.path)}">Companion: ${esc(collection.playground.title)} <span aria-hidden="true">↗</span></a>` : ""}
    </div>
  </article>`;
}
function featured(collection) {
  if (!collection) return "";
  const orderedPosts = collection.postIds.map(id => byId.get(id));
  const partLabels = orderedPosts.map((post, index) => `<li><span class="blog-feature-part">${String(index+1).padStart(2,"0")}</span> <a href="${esc(post.path)}">${esc(post.title)}</a></li>`).join("");
  return `<div class="blog-featured-frame">
    ${image(collection.cover, "blog-featured-cover", true)}
    <div class="blog-featured-body">
      <p class="page-kicker">Featured series <span aria-hidden="true">·</span> ${orderedPosts.length} parts</p>
      <h2><a href="${esc(collection.path)}">${esc(collection.title)}</a></h2>
      <p class="blog-featured-summary">${esc(collection.description)}</p>
      <ol class="blog-feature-parts" aria-label="Series reading order">${partLabels}</ol>
      <div class="blog-featured-actions">
        <a class="btn btn-primary" href="${esc(collection.path)}">Explore series</a>
        ${collection.playground ? `<a class="btn btn-outline" href="${esc(collection.playground.path)}">${esc(collection.playground.title)} <span aria-hidden="true">↗</span></a>` : ""}
      </div>
    </div>
  </div>`;
}
const target = path.join(root,"blog.html");
const initialHtml = fs.readFileSync(target,"utf8");
let html = initialHtml;
const sections = {
  featured:featured(collections.find(collection => collection.id === featuredCollectionId)),
  filters,
  articles: posts.map(article).join("\n"),
  collections: collections.map(collectionCard).join("\n")
};
for (const [key, content] of Object.entries(sections)) {
  const pattern = new RegExp(`(<!-- BLOG-GENERATED: ${key}:start -->)[\\s\\S]*?(<!-- BLOG-GENERATED: ${key}:end -->)`);
  if (!pattern.test(html)) throw new Error(`Missing generated region: ${key}`);
  const indentation = key === "filters" || key === "articles" || key === "collections" ? "          " : "        ";
  html = html.replace(pattern, (_match, begin, end) => begin + "\n" +
    content.split("\n").map(line => indentation + line).join("\n") +
    "\n" + indentation + end);
}
if (process.argv.includes("--check")) {
  if (html !== initialHtml) { console.error("blog.html is stale; run node scripts/build-blog-index.cjs"); process.exitCode = 1; }
  else console.log("Blog index generated markup is current.");
} else {
  fs.writeFileSync(target, html);
  console.log(`Generated homepage: ${posts.length} articles, ${collections.length} collections.`);
}
