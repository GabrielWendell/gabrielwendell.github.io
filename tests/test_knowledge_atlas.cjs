"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const core=require("../atlas/atlas-core.js"),curated=require("../atlas/atlas-data.js"),labs=require("../playground/labs-data.js");
const root=path.resolve(__dirname,".."),scope={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,"blog/catalog.js"),"utf8"),scope);
const catalog=scope.window.BLOG_CATALOG,graph=core.buildGraph(curated,catalog,labs);
const ids=rows=>Array.from(rows,n=>n.id);
test("Atlas integrates all real catalog articles, collections, labs and curated research",()=>{
  assert.equal(graph.byId.size,graph.nodes.length);
  assert.equal(graph.invalid.length,0);
  for(const p of catalog.posts)assert.ok(graph.byId.has("article:"+p.id));
  for(const l of labs)assert.ok(graph.byId.has("lab:"+l.id));
  for(const c of catalog.collections)assert.ok(graph.byId.has("collection:"+c.id));
  for(const k of core.kinds)assert.ok(graph.nodes.some(n=>n.kind===k),k);
  for(const e of graph.edges){assert.ok(graph.byId.has(e.from));assert.ok(graph.byId.has(e.to));assert.notEqual(e.from,e.to);}
  for(const node of graph.nodes.filter(n=>n.path)){
    const [where,fragment]=node.path.split("#"),source=path.join(root,where.split("?")[0]);
    assert.ok(fs.existsSync(source),node.path);
    if(fragment && !fragment.includes("="))assert.ok(fs.readFileSync(source,"utf8").includes(`id="${fragment}"`),node.path);
  }
});
test("search supports terms and a node-type filter without hard-coded result counts",()=>{
  assert.ok(ids(core.search(graph,"persistent homology","concept")).includes("concept:persistent-homology"));
  assert.ok(ids(core.search(graph,"Fourier","lab")).includes("lab:fourier"));
  assert.deepEqual(ids(core.search(graph,"zzzzqxxxx")),[]);
});
test("topic/concept relationships and collection/lab links are navigable in both directions",()=>{
  for(const [x,y] of [["concept:persistent-homology","lab:topology"],["article:von-neumann-elephant-part-2","lab:fourier"],["article:topological_light_curves","collection:topological-representations"],["research:topodos","concept:spectral-gaps"]]){
    assert.ok(core.neighbors(graph,x).some(n=>n.node.id===y),x+" -> "+y);
    assert.ok(core.neighbors(graph,y).some(n=>n.node.id===x),y+" -> "+x);
  }
});
test("focus lists are bounded and layout contains unique finite coordinates",()=>{
  for(const n of graph.nodes){
    const focus=core.focusNodes(graph,n.id,10);
    assert.ok(focus.length<=10);
    assert.equal(new Set(ids(focus)).size,focus.length);
    const layout=core.radialLayout([n,...focus],n);
    assert.equal(layout.size,focus.length+1);
    for(const p of layout.values())assert.ok(p.x>=0&&p.x<=900&&p.y>=0&&p.y<=580);
  }
});
test("deep links round trip to a real selection, including subdirectory hosting",()=>{
  const href=new URL("https://example.test/subsite/knowledge-atlas.html?source=article");
  const u=core.toUrl(href,"lab:exoplanet","focus");
  assert.deepEqual(core.fromUrl(u,graph),{id:"lab:exoplanet",view:"focus"});
  assert.equal(u.searchParams.get("source"),"article");
  assert.equal(u.pathname,"/subsite/knowledge-atlas.html");
  assert.deepEqual(core.fromUrl(new URL("https://example.test/knowledge-atlas.html?node=missing"),graph),{id:"topic:topology-geometry",view:"overview"});
});
test("blog–experiment–Atlas static links and build output are current",()=>{
  for(const post of catalog.posts){
    const html=fs.readFileSync(path.join(root,post.path),"utf8");
    assert.ok(html.includes("knowledge-atlas.html?node="+encodeURIComponent("article:"+post.id)),post.id);
    for(const lab of labs.filter(l=>l.postIds.includes(post.id)))assert.ok(html.includes(lab.path),lab.id+" -> "+post.id);
  }
  const {execFileSync}=require("node:child_process");
  execFileSync(process.execPath,["scripts/build-explore-links.cjs","--check"],{cwd:root});
  const atlas=fs.readFileSync(path.join(root,"knowledge-atlas.html"),"utf8");
  for(const name of ["atlas-search","atlas-graph","atlas-detail","atlas-fallback","mascot/mascot.js"])assert.ok(atlas.includes(name));
});
