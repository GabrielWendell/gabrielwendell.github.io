#!/usr/bin/env node
/* Build SEO metadata, static citation/resource panels, RSS and sitemap.
 * Run after updating blog/catalog.js and blog/resources.js. --check is read-only.
 */
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {SITE, AUTHOR, BLOG_NAME, esc, url, rel, rssLink, metadataHead} = require("./discovery-helpers.cjs");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const exists = file => fs.existsSync(path.join(root, file));
const sandbox = {window:{}};
for (const file of ["blog/catalog.js","blog/resources.js"]) {
  vm.runInNewContext(read(file),sandbox,{filename:file});
}
const catalog = sandbox.window.BLOG_CATALOG;
const resources = sandbox.window.BLOG_RESOURCES;
const check = process.argv.includes("--check");
const mark = (name, body) => `<!-- BLOG-DISCOVERY: ${name}:start -->\n${body}\n  <!-- BLOG-DISCOVERY: ${name}:end -->`;
const months = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];

function write(dest, content) {
  if (!exists(dest) || read(dest) !== content) {
    if (check) {
      console.error(`${dest} is stale; run node scripts/build-discovery.cjs`);
      process.exitCode = 1;
    } else {
      fs.writeFileSync(path.join(root,dest),content,"utf8");
      console.log(`Wrote ${dest}`);
    }
  } else if (check) console.log(`${dest}: generated discovery markup is current.`);
  else console.log(`${dest}: current.`);
}

function block(source, name, content, anchor, after = false) {
  const lineEnding = source.includes("\r\n") ? "\r\n" : "\n";
  const rendered = mark(name, content).replace(/\n/g,lineEnding);
  const start = `<!-- BLOG-DISCOVERY: ${name}:start -->`;
  const end = `<!-- BLOG-DISCOVERY: ${name}:end -->`;
  if (source.includes(start)) {
    const begin = source.indexOf(start), finish = source.indexOf(end,begin);
    if (finish < 0) throw new Error("Missing end marker: "+name);
    return source.slice(0,begin)+rendered+source.slice(finish+end.length);
  }
  if (!source.includes(anchor)) throw new Error("Missing insertion anchor: "+name);
  return source.replace(anchor,after ? anchor+lineEnding+"  "+rendered : "  "+rendered+lineEnding+anchor);
}

function dateLabel(date, post) {
  return date.length === 10 ? new Intl.DateTimeFormat("en", {dateStyle:"long",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z")) : post.dateLabel;
}
function bibtex(post, date) {
  const key = "rocha"+date.slice(0,4)+post.id.replace(/[^a-zA-Z0-9]+/g,"");
  // Braces within titles would otherwise change the BibTeX field grammar.
  const title = post.title.replace(/[{}]/g, "");
  return `@misc{${key},
  author = {Rocha, Gabriel Wendell Celestino},
  title = {{${title}}},
  year = {${date.slice(0,4)}},
  month = ${months[Number(date.slice(5,7))-1]},
${date.length === 10 ? `  date = {${date}},\n` : ""}  howpublished = {Gabriel Wendell's Blog},
  url = {${url(post.path)}},
  note = {Blog post}
}`;
}
function assertResource(post, data, source) {
  if (!data || !/^\d{4}-\d{2}(-\d{2})?$/.test(data.date) || !data.date.startsWith(post.date)) throw new Error("Missing or inconsistent publication date: "+post.id);
  if (data.date.length === 10 && (!Number.isFinite(Date.parse(data.date)) || new Date(data.date).toISOString().slice(0,10)!==data.date)) throw new Error("Invalid date: "+post.id);
  const authoredHeader = source.split('<article class="section">')[0];
  if (!authoredHeader.includes(`datetime="${data.date}"`) && !authoredHeader.includes(dateLabel(data.date,post))) throw new Error("Publication date not present in original article: "+post.id);
  if (!data.note) throw new Error("Missing resource scope: "+post.id);
  for (const file of data.files || []) {
    if (path.isAbsolute(file.path) || file.path.split("/").includes("..") || !exists(file.path)) throw new Error("Missing or invalid resource file: "+file.path);
  }
  for (const section of data.sections || []) {
    if (!source.includes(`id="${section.fragment}"`)) throw new Error("Missing resource fragment: "+section.fragment+" in "+post.id);
  }
  if (post.cover && !exists(post.cover.src)) throw new Error("Missing cover: "+post.cover.src);
}

function panel(post, data) {
  const files = data.files || [], sections = data.sections || [];
  const links = [
    ...files.map(file => `          <li><a href="${esc(rel(post.path,file.path))}" download>${esc(file.label)}</a> <span class="article-resource-type">${esc(file.type)}</span></li>`),
    ...sections.map(section => `          <li><a href="#${esc(section.fragment)}">${esc(section.label)}</a></li>`)
  ];
  return `      <section class="article-resources" id="reproducibility" aria-labelledby="article-resources-title">
        <h2 id="article-resources-title">Resources &amp; citation</h2>
        <p>${esc(data.note)}</p>${data.environment ? "\n        <p><strong>Environment:</strong> "+esc(data.environment)+"</p>" : ""}${links.length ? `\n        <h3>Code, data and reference material</h3>
        <ul class="article-resource-links">
${links.join("\n")}
        </ul>` : ""}${data.commands?.length ? `\n        <details class="article-resource-commands">
          <summary>Run the example locally</summary>
          <p>In an isolated Python environment, run these commands from the repository root. Dependencies are not version-pinned unless specified above.</p>
          <pre><code>${esc(data.commands.join("\n"))}</code></pre>
        </details>` : ""}
        <h3>How to cite this article</h3>
        <p class="article-citation">${esc(AUTHOR)}. <time datetime="${esc(data.date)}">${esc(dateLabel(data.date,post))}</time>. <cite>${esc(post.title)}</cite>. Gabriel Wendell’s Blog. <a href="${esc(url(post.path))}">Permanent article URL</a>.</p>
        <details class="article-bibtex">
          <summary>BibTeX citation</summary>
          <label for="article-bibtex-text">Copy or select the citation below.</label>
          <textarea id="article-bibtex-text" rows="9" spellcheck="false" readonly>${esc(bibtex(post,data.date))}</textarea>
          <button type="button" class="article-copy-citation" hidden>Copy BibTeX</button>
          <span class="article-copy-status" role="status" aria-live="polite"></span>
        </details>
      </section>`;
}

for (const post of catalog.posts) {
  let source = read(post.path);
  const data = resources[post.id];
  assertResource(post,data,source);
  // A copied template may carry a placeholder noindex. Only published catalog
  // entries receive canonical URLs and indexing metadata.
  source=source.replace(/^[ \t]*<!-- BLOG-DISCOVERY: template:start -->[\s\S]*?<!-- BLOG-DISCOVERY: template:end -->\r?\n/m,"");
  source=block(source,"head",metadataHead({dest:post.path,title:post.title,description:post.excerpt,cover:post.cover,post,date:data.date})+"\n  <script src=\"reproducibility.js\" defer></script>","</head>");
  source=block(source,"resources",panel(post,data),"</article>",true);
  write(post.path,source);
}

{
  const dest="blog.html", description="Research notes, mathematical essays and interactive computational experiments by Gabriel Wendell.";
  let source=read(dest);
  const featured=catalog.collections.find(c=>c.id===catalog.featuredCollectionId);
  source=block(source,"head",metadataHead({dest,title:BLOG_NAME,description,cover:featured?.cover,blog:true}),"</head>");
  source=block(source,"rss-link",'          <a class="btn btn-outline" href="feed.xml" type="application/rss+xml">RSS feed</a>','<a class="btn btn-outline" href="#collections">Explore collections</a>',true);
  write(dest,source);
}

{
  const dest="blog/post-template.html";
  let source=read(dest);
  source=block(source,"template",'  <meta name="robots" content="noindex,follow" />\n  '+rssLink(dest)+'\n  <!-- When publishing, register the post in blog/catalog.js and blog/resources.js, then run node scripts/build-discovery.cjs. -->',"</head>");
  write(dest,source);
}

const xmlDecl='<?xml version="1.0" encoding="UTF-8"?>\n';
const items=catalog.posts.map(post=>{
  const data=resources[post.id], publication=data.date.length===10 ? `\n      <pubDate>${new Date(data.date+"T00:00:00Z").toUTCString()}</pubDate>` : "";
  return `    <item>
      <title>${esc(post.title)}</title>
      <link>${esc(url(post.path))}</link>
      <guid isPermaLink="true">${esc(url(post.path))}</guid>
      <description>${esc(post.excerpt)}</description>
      <dc:creator>${esc(AUTHOR)}</dc:creator>
      <dc:date>${esc(data.date)}</dc:date>${publication}
${post.topics.map(topic=>`      <category>${esc(topic)}</category>`).join("\n")}
    </item>`;
});
write("feed.xml",xmlDecl+`<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${esc(BLOG_NAME)}</title>
    <link>${url("blog.html")}</link>
    <description>Scientific research notes, mathematical essays and interactive computational experiments.</description>
    <language>en</language>
    <atom:link href="${url("feed.xml")}" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>\n`);

const rootPages=fs.readdirSync(root).filter(file=>file.endsWith(".html")).sort();
const labPages=fs.readdirSync(path.join(root,"playground")).filter(file=>file.endsWith(".html")).sort().map(file=>"playground/"+file);
const pages=[...new Set([...rootPages,"blog/collections.html",...catalog.collections.map(c=>c.path),...catalog.posts.map(p=>p.path),...labPages])];
pages.forEach(file=>{if (!exists(file)) throw new Error("Missing sitemap page: "+file);});
write("sitemap.xml",xmlDecl+`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(file=>`  <url><loc>${esc(url(file))}</loc></url>`).join("\n")}
</urlset>\n`);
write("robots.txt",`User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
