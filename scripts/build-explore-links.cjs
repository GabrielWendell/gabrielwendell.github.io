#!/usr/bin/env node
/* Build static blog-to-lab and blog-to-atlas cross-links from the catalogs.
 * No dependencies; use --check for a non-writing freshness check. */
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,".."),scope={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,"blog/catalog.js"),"utf8"),scope);
const catalog=scope.window.BLOG_CATALOG,labs=require("../playground/labs-data.js");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const atlas=(id)=>"knowledge-atlas.html?node="+encodeURIComponent(id)+"&view=focus";
const rel=(dest,src)=>path.posix.relative(path.posix.dirname(dest),src);
const marker=(name,content)=>`<!-- BLOG-EXPLORE: ${name}:start -->\n${content}\n  <!-- BLOG-EXPLORE: ${name}:end -->`;
function withBlock(source,name,content,anchor,after=false){
  const newline=source.includes("\r\n")?"\r\n":"\n";
  const start=`<!-- BLOG-EXPLORE: ${name}:start -->`,end=`<!-- BLOG-EXPLORE: ${name}:end -->`;
  const rendered=marker(name,content).replace(/\n/g,newline);
  if(source.includes(start)&&source.includes(end))return source.slice(0,source.indexOf(start))+rendered+source.slice(source.indexOf(end)+end.length);
  if(!source.includes(anchor))throw new Error("Missing anchor "+anchor);
  return source.replace(anchor,after?anchor+newline+"  "+rendered:"  "+rendered+newline+anchor);
}
function write(dest,transform){
  const filename=path.join(root,dest),before=fs.readFileSync(filename,"utf8"),after=transform(before);
  if(process.argv.includes("--check")){
    if(before!==after){console.error(dest+" is stale; run node scripts/build-explore-links.cjs");process.exitCode=1;}
  }else fs.writeFileSync(filename,after);
}
function head(dest){return `  <link rel="stylesheet" href="${esc(rel(dest,"blog/explore-links.css"))}" />`;}
function postPanel(post){
  const associated=labs.filter(l=>l.postIds.includes(post.id));
  const atlasPath=rel(post.path,atlas("article:"+post.id));
  return `      <section class="blog-explore-panel blog-explore-article" aria-labelledby="blog-explore-title">
        <div class="blog-explore-heading"><div>
          <h2 id="blog-explore-title">Keep exploring</h2>
          <p>Connect the article to mathematical concepts and associated experiments.</p>
        </div><a class="blog-explore-action" href="${esc(atlasPath)}">Explore this article in the Atlas →</a></div>
        ${associated.length?'<div class="blog-explore-labs">'+associated.map(l=>`<a class="blog-explore-lab" href="${esc(rel(post.path,l.path))}"><span class="blog-explore-symbol" aria-hidden="true">${esc(l.symbol||"↗")}</span><span><strong>${esc(l.title)}</strong><small>${esc(l.description)}</small></span><span aria-hidden="true">→</span></a>`).join("\n")+'</div>':'<p class="blog-explore-note">Browse the <a href="../playground.html">Playground experiments</a> to discover related scientific models.</p>'}
      </section>`;
}
for(const post of catalog.posts)write(post.path,source=>{
  source=withBlock(source,"head",head(post.path),"</head>");
  return withBlock(source,"links",postPanel(post),"</article>",true);
});
write("blog/post-template.html",source=>{
  // A copied template should never retain another post's resource or Atlas ID.
  return withBlock(source,"head",head("blog/post-template.html"),"</head>");
});
write("blog.html",source=>{
  source=withBlock(source,"head",head("blog.html"),"</head>");
  const cards=labs.map(l=>`<a class="blog-explore-lab" href="${esc(l.path)}"><span class="blog-explore-symbol" aria-hidden="true">${esc(l.symbol||"↗")}</span><span><strong>${esc(l.title)}</strong><small>${esc(l.description)}</small></span><span aria-hidden="true">→</span></a>`).join("\n");
  const block=`      <section class="blog-section blog-explore-panel" id="scientific-playground" aria-labelledby="blog-explore-title">
        <div class="blog-explore-heading"><div><h2 id="blog-explore-title">From theory to experiment</h2><p>Try a scientific model yourself, then follow its connections in the Knowledge Atlas.</p></div><div class="blog-explore-actions"><a class="blog-explore-action" href="playground.html">All experiments →</a><a class="blog-explore-action" href="knowledge-atlas.html">Knowledge Atlas →</a></div></div>
        <div class="blog-explore-labs">${cards}</div>
      </section>`;
  return withBlock(source,"links",block,'      <section class="blog-section blog-about" aria-labelledby="about-blog-title">');
});
if(!process.argv.includes("--check"))console.log("Generated static blog–Playground–Atlas links.");
