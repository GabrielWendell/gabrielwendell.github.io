/* Dependency-free smoke tests for Maze Physics Lab controls, accessibility,
 * editing and export. Mock-DOM checks complement rather than replace browser
 * rendering and manual accessibility verification. */
"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,"..");
const core=require(path.join(root,"playground/maze-core.js"));
const app=require(path.join(root,"playground/maze-app.js"));

test("interactive editor preserves distinct open terminals and validates permeability",()=>{
 const m=core.preset("branching"),s=m.source,t=m.sink;
 assert.equal(app.editMaze(m,s,"wall",1).changed,false);assert.equal(m.open[s],true);
 assert.equal(app.editMaze(m,t,"source",1).changed,false);assert.equal(m.source,s);
 assert.equal(app.editMaze(m,s,"sink",1).changed,false);assert.equal(m.sink,t);
 const wall=m.open.indexOf(false);
 assert.equal(app.editMaze(m,wall,"material",3).changed,false);
 let op=app.editMaze(m,wall,"open",3);assert.equal(op.changed,true);assert.equal(op.previous.open[wall],false);
 assert.equal(m.open[wall],true);assert.equal(app.editMaze(m,wall,"material",5).changed,true);
 assert.equal(m.permeability[wall],5);assert.equal(app.editMaze(m,wall,"material",0).changed,false);
 assert.equal(app.editMaze(m,wall,"source",1).changed,true);assert.equal(m.source,wall);
 assert.doesNotThrow(()=>core.solve(m));assert.equal(app.editMaze(m,s,"inspect",1).changed,false);
});

test("flux arrow geometry respects signed flow, normalized magnitude, and dead ends",()=>{
 const m=core.preset("wide-detour");
 const r=core.solve(m),arrows=app.flowGeometry(m,r.edges);
 assert.ok(arrows.length>0);
 assert.ok(arrows.every(a=>a.relative>0&&a.relative<=1&&a.width>0&&a.head>0));
 assert.ok(arrows.some(a=>a.relative===1));
 assert.deepEqual(app.flowGeometry(m,core.solve(core.preset("disconnected")).edges),[]);
 const e={a:0,b:1,flow:-1},arrow=app.flowGeometry(m,[e])[0];
 assert.ok(arrow.x1>arrow.x2);assert.equal(arrow.dx,-1);
 assert.equal(app.fmt(null),"—");assert.equal(app.fmt(0),"0");assert.match(app.fmt(1e-16),/e-16$/);
});

test("Maze Lab HTML includes its own accessible controls, scripts, references and no duplicate IDs",()=>{
 const html=fs.readFileSync(path.join(root,"playground/maze-physics.html"),"utf8");
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size);
 for(const m of html.matchAll(/<label\s+for="([^"]+)"/g)) assert.ok(ids.includes(m[1]),"missing label target "+m[1]);
 for(const item of ["maze-core.js","maze-app.js","maze.css","../blog/can-a-fluid-solve-a-maze.html","../playground.html","../knowledge-atlas.html?node=lab%3Amaze"]) assert.ok(html.includes(item),item+" missing");
 assert.ok(html.includes('aria-describedby="maze-key-help"'));
 assert.ok(html.includes('role="status" aria-live="polite"'));
});

test("mock DOM: preset switching, route overlay, keyboard and pointer editing, undo, seeded generation and JSON export",async()=>{
 const html=fs.readFileSync(path.join(root,"playground/maze-physics.html"),"utf8"),nodes=new Map();
 let clicked=null,bundle=null,docs=null,revoked=null;
 class Node{
   constructor(tag="div"){this.tagName=tag;this.attrs={};this.dataset={};this.children=[];this.handlers={};this.hidden=false;this.disabled=false;this.value="";this.checked=false;this.textContent="";this.className="";this.style={setProperty(k,v){this[k]=String(v);}}}
   appendChild(child){this.children.push(child);child.parentNode=this;return child;}
   replaceChildren(){this.children=[];}
   remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(c=>c!==this);}
   setAttribute(k,v){this.attrs[k]=String(v);}
   addEventListener(k,fn){(this.handlers[k]??=[]).push(fn);}
   fire(k,extra={}){for(const fn of this.handlers[k]||[])fn({target:this,...extra});}
   focus(){docs.activeElement=this;this.fire("focus");}
   click(){if(this.tagName==="a"){clicked=this;return;}this.fire("click");}
 }
 for(const m of html.matchAll(/<([a-z][\w-]*)\b([^<>]*\bid="([^"]+)"[^<>]*)>/gi)){
   const [,tag,attrs,id]=m,node=new Node(tag);node.id=id;
   for(const a of attrs.matchAll(/([\w-]+)="([^"]*)"/g)){node.attrs[a[1]]=a[2];if(a[1]==="value")node.value=a[2];}
   node.hidden=/\bhidden\b/.test(attrs);node.disabled=/\bdisabled\b/.test(attrs);node.checked=/\bchecked\b/.test(attrs);
   if(tag==="select"&&id!=="maze-preset"){const option=html.slice(m.index+m[0].length).match(/<option\s+value="([^"]+)"/);node.value=option[1];}
   nodes.set(id,node);
 }
 docs={body:new Node("body"),getElementById:id=>nodes.get(id)||null,createElement:tag=>new Node(tag),createElementNS:(_ns,tag)=>new Node(tag)};
 const win={Blob,URL:{createObjectURL(blob){bundle=blob;return "blob:test";},revokeObjectURL(url){revoked=url;}},setTimeout:fn=>fn()};
 const state=app.init(docs,core,win),$=id=>nodes.get(id),grid=$("maze-grid");
 assert.equal($("maze-interactive").hidden,false);assert.equal(grid.children.length,19*13);
 assert.equal($("maze-bfs-length").textContent,"16");assert.equal($("maze-dijkstra-length").textContent,"16");
 assert.ok($("maze-overlay").children.length>=5);
 assert.ok(grid.children[state.getMaze().source].attrs["aria-label"].includes("Inlet"));
 assert.equal(grid.children.filter(b=>b.tabIndex===0).length,1);
 $("maze-preset").value="wide-detour";$("maze-preset").fire("change");
 assert.equal($("maze-bfs-length").textContent,"16");assert.equal($("maze-dijkstra-length").textContent,"24");
 assert.equal($("maze-greedy-length").textContent,"24");assert.ok(Number($("maze-dissipation").textContent)>0);
 $("maze-greedy").checked=true;$("maze-greedy").fire("change");
 assert.ok($("maze-overlay").children.length>=7);
 const s=state.getMaze().source;grid.children[s].focus();
 let prevented=false;grid.children[s].fire("keydown",{key:"ArrowRight",preventDefault(){prevented=true;}});
 assert.ok(prevented);assert.equal(docs.activeElement,grid.children[s+1]);assert.equal(grid.children[s+1].tabIndex,0);
 $("maze-tool").value="wall";$("maze-tool").fire("change");
 // Native buttons activate through click with mouse or keyboard.
 grid.children[s+1].click();assert.equal(state.getMaze().open[s+1],false);assert.equal($("maze-undo").disabled,false);
 assert.equal($("maze-bfs-length").textContent,"24");
 $("maze-undo").fire("click");assert.equal(state.getMaze().open[s+1],true);assert.equal($("maze-bfs-length").textContent,"16");
 $("maze-tool").value="material";$("maze-k").value="3.2";$("maze-k").fire("input");
 grid.children[s+1].click();assert.equal(state.getMaze().permeability[s+1],3.2);assert.equal($("maze-k-output").textContent,"3.2");
 $("maze-display").value="permeability";$("maze-display").fire("change");assert.equal($("maze-scale-low").textContent,"0.2 — low k");
 $("maze-display").value="geometry";$("maze-display").fire("change");assert.equal($("maze-scale").hidden,true);
 $("maze-display").value="pressure";$("maze-display").fire("change");assert.equal($("maze-scale").hidden,false);
 $("maze-preset").value="disconnected";$("maze-preset").fire("change");
 assert.equal($("maze-inlet-value").textContent,"0");assert.equal($("maze-bfs-length").textContent,"—");
 assert.match($("maze-status").textContent,/disconnected/);assert.equal($("maze-status").dataset.warning,"true");
 assert.equal($("maze-overlay").children.length,0);
 $("maze-seed").value="123";$("maze-random").fire("click");assert.equal(state.getResult().connected,true);
 const first=state.getMaze();$("maze-random").fire("click");assert.deepEqual(state.getMaze(),first);
 $("maze-seed").value="";$("maze-random").fire("click");assert.match($("maze-status").textContent,/integer seed/);
 $("maze-reset").fire("click");assert.deepEqual(state.getMaze(),first);
 $("maze-download").fire("click");assert.equal(clicked.download,"maze-physics-results.json");assert.equal(revoked,"blob:test");
 const data=JSON.parse(await bundle.text());assert.equal(data.schema,"maze-physics-lab/1");assert.deepEqual(data.maze,first);assert.ok(data.result.converged);
});
