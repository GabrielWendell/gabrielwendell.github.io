/* Dependency-free regression checks for the scientific blog.
 * Run from anywhere: node --test tests/test_blog_catalog.cjs
 */
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const read = rel => fs.readFileSync(path.join(root, rel), "utf8");
const exists = rel => fs.existsSync(path.join(root, rel));
const context = {window: {}};
vm.createContext(context);
vm.runInContext(read("blog/catalog.js"), context, {filename: "blog/catalog.js"});
const catalog = context.window.BLOG_CATALOG;
const posts = catalog.posts;
const collections = catalog.collections;
const postById = new Map(posts.map(p => [p.id, p]));
const collectionById = new Map(collections.map(c => [c.id, c]));

// The original posts must retain their existing paths (the template is not a post).
const originalPosts = [
  "cnn_1d_vs_2d_time_series", "finite_field",
  "topological-representation-of-exoplanet-transits", "topological_light_curves",
  "topological_stellar_spectra", "von-neumann-elephant-part-1",
  "von-neumann-elephant-part-2", "welcome",
  "why-cant-i-take-my-underwear-off-topologically"
];

function localTargets(file) {
  // Extract actual HTML attributes without treating the attributes of code samples
  // escaped as &lt;...&gt; as links. Fragment-only and external URLs are excluded.
  const html = read(file).replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, match => match.split(">")[0] + ">");
  const results = [];
  const pattern = /<[a-z][\w-]*(?:\s+[^<>]*?)?\s(?:href|src)\s*=\s*["']([^"']+)["'][^>]*>/gi;
  for (const match of html.matchAll(pattern)) {
    let url = match[1].replace(/&amp;/g, "&");
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url)) continue;
    const pathname = url.split(/[?#]/)[0];
    if (!pathname) continue;
    try {
      const resolved = pathname.startsWith("/")
        ? path.resolve(root, "." + decodeURIComponent(pathname))
        : path.resolve(root, path.dirname(file), decodeURIComponent(pathname));
      results.push({url, rel: path.relative(root, resolved).split(path.sep).join("/")});
    } catch(error) { assert.fail(`${file}: malformed URL ${url}`); }
  }
  return results;
}

test("catalogue keeps every original article, has unique IDs, and valid metadata", () => {
  assert.equal(postById.size, posts.length);
  assert.equal(new Set(posts.map(p => p.path)).size, posts.length);
  assert.equal(collectionById.size, collections.length);
  for (const id of originalPosts) {
    assert.ok(postById.has(id), id);
    assert.equal(postById.get(id).path, `blog/${id}.html`);
  }
  assert.ok(!postById.has("post-template"));
  for (const p of posts) {
    assert.ok(exists(p.path), p.path);
    assert.ok(p.title && p.excerpt && p.type && p.level && p.dateLabel, p.id);
    assert.match(p.date, /^\d{4}-(?:0[1-9]|1[0-2])(?:-\d{2})?$/);
    assert.ok(p.topics.length > 0 && p.tags.length > 0, p.id);
    assert.ok(p.tags.every(t => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t)), p.id);
    assert.equal(new Set(p.tags).size, p.tags.length, p.id);
    if (p.cover) {
      assert.ok(exists(p.cover.src), p.cover.src);
      assert.ok(p.cover.alt, p.id);
    }
    for (const id of p.related || []) {
      assert.ok(postById.has(id) && id !== p.id, `${p.id} related to ${id}`);
    }
    for (const id of p.collectionIds || []) {
      assert.ok(collectionById.has(id), id);
      assert.ok(collectionById.get(id).postIds.includes(p.id), `${id}: missing ${p.id}`);
    }
  }
  assert.ok(collectionById.has(catalog.featuredCollectionId));
});

test("static index exposes all posts without JavaScript and all collections have landing pages", () => {
  const indexTargets = new Set(localTargets("blog.html").map(x => x.rel));
  for (const p of posts) assert.ok(indexTargets.has(p.path), `Index missing ${p.path}`);
  assert.ok(indexTargets.has("blog/collections.html"));
  const collectionIndexTargets = new Set(localTargets("blog/collections.html").map(x => x.rel));
  for (const c of collections) {
    assert.ok(c.title && c.description && c.postIds.length > 0, c.id);
    assert.ok(exists(c.path), c.path);
    assert.ok(collectionIndexTargets.has(c.path), c.id);
    const targets = new Set(localTargets(c.path).map(x => x.rel));
    for (const id of c.postIds) {
      assert.ok(postById.has(id), id);
      assert.ok((postById.get(id).collectionIds || []).includes(c.id), `${id}: missing collection ${c.id}`);
      assert.ok(targets.has(postById.get(id).path), `${c.id}: missing ${id} link`);
    }
  }
});

test("all blog pages retain Betti and all local file links resolve", () => {
  const files = ["blog.html", "blog/post-template.html", "blog/collections.html",
    ...posts.map(p => p.path), ...collections.map(c => c.path)];
  for (const file of files) {
    const targets = localTargets(file);
    assert.ok(targets.some(x => x.rel === "mascot/mascot.js"), file);
    assert.ok(targets.some(x => x.rel === "mascot/mascot.css"), file);
    for (const target of targets) {
      assert.ok(exists(target.rel), `${file} -> ${target.url}`);
    }
  }
});

test("all published articles and the reusable template include common reading enhancements", () => {
  for (const file of [...posts.map(p => p.path), "blog/post-template.html"]) {
    const targets = new Set(localTargets(file).map(x => x.rel));
    assert.ok(targets.has("blog/article.js"), file);
    assert.ok(targets.has("blog/article.css"), file);
    assert.ok(targets.has("blog/catalog.js"), file);
    assert.match(read(file), /<article\b/i, file);
  }
});

test("generated homepage and collection markup is up to date", () => {
  const {execFileSync} = require("node:child_process");
  for (const file of ["scripts/build-blog-index.cjs", "scripts/build-collections.cjs"]) {
    execFileSync(process.execPath, [file, "--check"], {cwd: root, stdio: "pipe"});
  }
});
