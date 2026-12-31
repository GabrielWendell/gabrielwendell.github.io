/* Phase V regression checks; uses only Node's built-in modules. */
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {execFileSync} = require("node:child_process");
const test = require("node:test");
const {SITE,esc,url,rel} = require("../scripts/discovery-helpers.cjs");
const root = path.resolve(__dirname,"..");
const read = file => fs.readFileSync(path.join(root,file),"utf8");
const exists = file => fs.existsSync(path.join(root,file));
const ctx={window:{}};
for (const file of ["blog/catalog.js","blog/resources.js"]) vm.runInNewContext(read(file),ctx);
const catalog=ctx.window.BLOG_CATALOG;
const resources=ctx.window.BLOG_RESOURCES;

test("every published article has static canonical, social, BlogPosting and citation metadata",()=>{
  const keys=new Set();
  for (const post of catalog.posts) {
    const data=resources[post.id], source=read(post.path);
    assert.ok(data);
    assert.equal([...source.matchAll(/rel="canonical"/g)].length,1);
    assert.ok(source.includes(`rel="canonical" href="${url(post.path)}"`));
    assert.ok(source.includes(`property="og:image" content="${url(post.cover.src)}"`));
    assert.ok(source.includes('type="application/rss+xml"'));
    assert.ok(source.includes('src="reproducibility.js" defer'));
    const json=JSON.parse(source.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
    assert.equal(json["@type"],"BlogPosting");
    assert.equal(json.url,url(post.path));
    assert.equal(json.headline,post.title);
    assert.equal(json.datePublished,data.date.length===10 ? data.date : undefined);
    const panel=source.match(/<section class="article-resources"[\s\S]*?<\/section>/)[0];
    assert.ok(source.indexOf(panel)>source.indexOf("</article>"),"Resource panel must remain outside authored article");
    assert.ok(panel.includes(`datetime="${data.date}"`));
    assert.ok(panel.includes("readonly>@misc{"));
    const key=panel.match(/@misc\{([^,]+),/)[1];
    assert.ok(!keys.has(key));
    keys.add(key);
    assert.ok(panel.includes('url = {'+url(post.path)+'}'));
    for(const file of data.files || []) {
      assert.ok(exists(file.path),file.path);
      assert.ok(panel.includes(`href="${esc(rel(post.path,file.path))}"`));
    }
    for(const section of data.sections || []) {
      assert.ok(source.includes(`id="${section.fragment}"`));
      assert.ok(panel.includes(`href="#${section.fragment}"`));
    }
  }
});

test("published landing pages discover the same RSS feed and the unfilled template is noindex",()=>{
  for(const page of ["blog.html","blog/collections.html",...catalog.collections.map(c=>c.path)]) {
    const source=read(page);
    assert.ok(source.includes(`rel="canonical" href="${url(page)}"`));
    assert.ok(source.includes(`type="application/rss+xml" title="Gabriel Wendell – Blog RSS" href="${rel(page,"feed.xml")}"`));
  }
  assert.ok(read("blog.html").includes('href="feed.xml" type="application/rss+xml">RSS feed</a>'));
  assert.ok(read("blog/post-template.html").includes('<meta name="robots" content="noindex,follow"'));
  for(const post of catalog.posts) assert.ok(!read(post.path).includes('name="robots" content="noindex'));
});

test("RSS contains one uniquely identified entry for each post and only known day precision",()=>{
  const feed=read("feed.xml");
  assert.match(feed,/^<\?xml version="1.0" encoding="UTF-8"\?>\n<rss version="2.0"/);
  assert.ok(feed.includes(`<atom:link href="${SITE}feed.xml" rel="self" type="application/rss+xml" />`));
  const items=[...feed.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(x=>x[1]);
  assert.equal(items.length,catalog.posts.length);
  catalog.posts.forEach((post,i)=>{
    const date=resources[post.id].date;
    const item=items[i];
    assert.ok(item.includes(`<guid isPermaLink="true">${url(post.path)}</guid>`));
    assert.ok(item.includes(`<title>${esc(post.title)}</title>`));
    assert.ok(item.includes(`<description>${esc(post.excerpt)}</description>`));
    assert.ok(item.includes(`<dc:date>${date}</dc:date>`));
    if(date.length===10) assert.ok(item.includes(`<pubDate>${new Date(date+"T00:00:00Z").toUTCString()}</pubDate>`));
    else assert.ok(!item.includes("<pubDate>"),"Month-only dates must not supply an invented day");
  });
});

test("sitemap includes public pages, collections, articles and labs once; excludes the template",()=>{
  const sitemap=read("sitemap.xml");
  assert.ok(sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'));
  const pages=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.equal(pages.length,new Set(pages).size);
  const required=[
    ...fs.readdirSync(root).filter(p=>p.endsWith(".html")),
    "blog/collections.html",
    ...catalog.posts.map(p=>p.path),
    ...catalog.collections.map(c=>c.path),
    ...fs.readdirSync(path.join(root,"playground")).filter(p=>p.endsWith(".html")).map(p=>"playground/"+p)
  ];
  for(const page of required) assert.ok(pages.includes(url(page)),page);
  for(const page of pages) {
    assert.ok(page.startsWith(SITE));
    const target=page.slice(SITE.length)||"index.html";
    assert.ok(exists(target),target);
  }
  assert.ok(!pages.includes(url("blog/post-template.html")));
  assert.ok(read("robots.txt").includes(`Sitemap: ${SITE}sitemap.xml`));
});

test("citation clipboard success and fallback reflect actual outcome",async()=>{
  async function click(clipboard){
    const input={value:"@misc{test}",focus(){this.focused=true;},select(){this.selected=true;}};
    const status={textContent:""};
    const button={hidden:true,addEventListener(type,callback){assert.equal(type,"click");this.click=callback;}};
    const elements={"#article-bibtex-text":input,".article-copy-citation":button,".article-copy-status":status};
    const navigator={clipboard};
    const document={getElementById(){return {querySelector(key){return elements[key];}};}};
    vm.runInNewContext(read("blog/reproducibility.js"),{document,navigator});
    assert.equal(button.hidden,false);
    await button.click();
    return {status,input};
  }
  let copied="";
  const success=await click({async writeText(text){copied=text;}});
  assert.equal(copied,"@misc{test}");
  assert.equal(success.status.textContent,"BibTeX copied.");
  const failed=await click({async writeText(){throw new Error("Denied");}});
  assert.ok(failed.input.focused && failed.input.selected);
  assert.match(failed.status.textContent,/selected.*copy command/i);
  const absent=await click(undefined);
  assert.ok(absent.input.focused && absent.input.selected);
});

test("discovery generator is deterministic and all published generated files are current",()=>{
  assert.doesNotThrow(()=>execFileSync(process.execPath,["scripts/build-discovery.cjs","--check"],{cwd:root,stdio:"pipe"}));
});
