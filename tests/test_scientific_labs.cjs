/* Scientific-model regressions and mock-DOM interaction smoke test.
 * Run: node --test tests/test_scientific_labs.cjs
 * This does not substitute for real browser rendering or manual accessibility review.
 */
"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict"),test=require("node:test");
const root=path.join(__dirname,".."),pg=path.join(root,"playground");
const M=require(path.join(pg,"labs-core.js")),catalog=require(path.join(pg,"labs-data.js"));
const {fromHash}=require(path.join(pg,"labs-app.js"));
const almost=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);

test("seeded Ising simulation uses periodic bonds, correct flip energy and reproducible sweeps",()=>{
 const a=M.ising(32,23),b=M.ising(32,23),c=M.ising(8,1,true);
 assert.deepEqual(a.spins,b.spins);
 assert.deepEqual(M.spinObservables(c,.3),{m:1,energy:-2.3});
 almost(M.isingDelta(c,0,.3),8.6);
 const E0=M.spinObservables(c,.3).energy*c.spins.length;
 c.spins[0]*=-1;
 almost(M.spinObservables(c,.3).energy*c.spins.length-E0,8.6);
 for(let i=0;i<25;i++){assert.equal(M.sweep(a,2.2,.1),M.sweep(b,2.2,.1));}
 assert.deepEqual(a.spins,b.spins);
 assert.equal(a.sweeps,25);
 const obs=M.spinObservables(a,.1);
 assert.ok(Math.abs(obs.m)<=1&&Math.abs(obs.energy)<=2.1+1e-10);
 const cold=M.ising(8,1,true); assert.equal(M.sweep(cold,.001),0); assert.equal(M.spinObservables(cold).m,1);
});
test("Vietoris–Rips H0/H1 ranks agree with square, triangle and complete complex",()=>{
 const square=[[0,0],[1,0],[1,1],[0,1]];
 let c=M.vrComplex(square,.99);assert.equal(c.beta0,4);assert.equal(c.beta1,0);
 c=M.vrComplex(square,1); assert.equal(c.edges.length,4);assert.equal(c.triangles.length,0);assert.equal(c.beta0,1);assert.equal(c.beta1,1);
 c=M.vrComplex(square,Math.sqrt(2));assert.equal(c.edges.length,6);assert.equal(c.triangles.length,4);assert.equal(c.rankD2,3);assert.equal(c.beta1,0);
 c=M.vrComplex([[0,0],[1,0],[0,1]],Math.sqrt(2));assert.equal(c.rankD2,1);assert.equal(c.beta1,0);
 const pts=M.pointCloud("circle",23),curve=M.bettiCurve(pts);
 assert.ok(curve.some(v=>v.beta1===1));
 for(let i=1;i<curve.length;i++){
  assert.ok(curve[i].e>curve[i-1].e);assert.ok(curve[i].beta0<=curve[i-1].beta0);
  assert.ok(curve[i].beta1>=0);
 }
 assert.equal(curve[0].beta0,18);assert.equal(curve.at(-1).beta0,1);assert.equal(curve.at(-1).beta1,0);
});
test("logistic recurrence, stable fixed point and finite-time Lyapunov estimate",()=>{
 almost(M.logisticStep(3.2,.25),.6);
 const stable=M.logisticOrbit(2.9,.347,1000);almost(stable.at(-1),1-1/2.9,1e-8);
 almost(M.finiteLyapunov(2.9,.347),Math.log(.9),1e-5);
 const c=M.logisticOrbit(4,.347,500);assert.ok(c.every(x=>x>=0&&x<=1));
 assert.ok(Math.abs(M.finiteLyapunov(4,.347)-Math.log(2))<.04);
 const b=M.bifurcation(2.5,4,20,100,10);assert.equal(b.length,200);almost(b[0][0],2.5);almost(b.at(-1)[0],4);
});
test("linear right-going Alfvén wave respects analytic dispersion and equal energies",()=>{
 const a=M.alfven(2,4,.12,3,.27);
 almost(a.vA,1);almost(a.omega,3);almost(a.energyKin,a.energyMag);almost(a.energyMag,(.12*2)**2/4);
 for(const s of a.samples){almost(s.vy,-s.by/2);almost(s.by,.24*Math.sin(3*s.x-3*.27));}
 const b=M.alfven(2,1,.12,3,.27);almost(b.vA,2);almost(b.omega,6);
 const c=M.alfven(2,4,.12,3,.27+2*Math.PI/a.omega);
 c.samples.forEach((s,i)=>almost(s.by,a.samples[i].by));
});
test("uniform-star occultation geometry and delay pairs are bounded, symmetric and reproducible",()=>{
 const k=.14;almost(M.overlapArea(k,0),Math.PI*k*k);almost(M.overlapArea(k,1-k),Math.PI*k*k);almost(M.overlapArea(k,1+k),0);
 let prev=Infinity;
 for(let j=0;j<=100;j++){const o=M.overlapArea(k,j/70);assert.ok(o<=prev+1e-12&&o>=0);prev=o;}
 const full=M.transit(k,.2);almost(full[120].flux,1-k*k);
 full.forEach((p,i)=>{almost(p.flux,full.at(-1-i).flux);assert.ok(p.flux>=1-k*k-1e-12&&p.flux<=1);});
 assert.ok(M.transit(k,1.2).every(p=>p.flux===1));
 assert.ok(M.transit(k,1).at(120).flux>1-k*k&&M.transit(k,1).at(120).flux<1);
 const pairs=M.delayEmbedding(full,15);
 assert.equal(pairs.length,full.length-15);assert.deepEqual(pairs[0],[full[0].flux,full[15].flux]);
});
test("catalog deep links, reciprocal reading resources and hub links exist",()=>{
 const html=fs.readFileSync(path.join(pg,"labs.html"),"utf8"),hub=fs.readFileSync(path.join(root,"playground.html"),"utf8"),zoo=fs.readFileSync(path.join(pg,"fourier-zoo.html"),"utf8");
 const postCtx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,"blog/catalog.js"),"utf8"),postCtx);
 const posts=new Set(postCtx.window.BLOG_CATALOG.posts.map(p=>p.id));
 assert.equal(new Set(catalog.map(l=>l.id)).size,7);
 for(const lab of catalog){
  const [file,hash]=lab.path.split("#");
  assert.ok(fs.existsSync(path.join(root,file)),file);
  for(const postId of lab.postIds)assert.ok(posts.has(postId),postId);
  if(lab.id==="fourier"){assert.ok(zoo.includes("node=lab%3Afourier"));continue;}
  if(lab.id==="maze"){const maze=fs.readFileSync(path.join(root,file),"utf8");assert.ok(maze.includes("node=lab%3Amaze"));assert.ok(hub.includes(`href="${lab.path}"`));assert.ok(html.includes(`href="maze-physics.html"`));continue;}
  assert.equal(fromHash("#"+hash),lab.id);
  assert.ok(html.includes(`id="${hash}"`));assert.ok(html.includes(`data-select-lab="${hash}"`));
  assert.ok(html.includes(`node=lab%3A${hash}`));assert.ok(hub.includes(`href="${lab.path}"`));
 }
 assert.equal(fromHash("#missing"),null);assert.equal(fromHash("#%"),null);assert.equal(fromHash("#%74opology"),"topology");
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size,"duplicate HTML IDs");
 for(const match of html.matchAll(/<label\s+for="([^"]+)"/g))assert.ok(ids.includes(match[1]),"invalid label target "+match[1]);
});

test("mock browser: deep links switch lab, controls redraw, simulations pause and reset",()=>{
 const html=fs.readFileSync(path.join(pg,"labs.html"),"utf8");
 const timers=new Map(),frames=new Map();let counter=0;
 class Node{
  constructor(tag='div') {this.tagName=tag;this.attrs={};this.handlers={};this.dataset={};this.hidden=false;this.disabled=false;this.value="";this.step="";this.clientWidth=400;this.clientHeight=300;this.width=400;this.height=300;this.draws=[];this.textContent="";}
  setAttribute(k,v){this.attrs[k]=String(v);}
  removeAttribute(k){delete this.attrs[k];}
  addEventListener(k,fn){(this.handlers[k]??=[]).push(fn);}
  fire(k,extra={}){for(const fn of this.handlers[k]||[])fn(extra);}
  scrollIntoView(){this.scrolled=true;}
  getContext(){return this.g??=new Proxy({},{get:(o,k)=>k in o?o[k]:(...args)=>{if(k==="clearRect")this.draws=[];if(["lineTo","arc","fillRect","fillText"].includes(k))this.draws.push([k,...args]);},set:(o,k,v)=>{o[k]=v;return true;}});}
 }
 const nodes=new Map();
 for(const m of html.matchAll(/<([a-z][\w-]*)\b([^<>]*\bid="([^"]+)"[^<>]*)>/gi)){
  const [,tag,attrs,id]=m,node=new Node(tag);node.id=id;
  for(const a of attrs.matchAll(/([\w-]+)="([^"]*)"/g)){node.attrs[a[1]]=a[2];if(["value","step","width","height"].includes(a[1]))node[a[1]]=a[2];}
  if(tag==="select"){const option=html.slice(m.index+m[0].length).match(/<option\s+value="([^"]+)"/);node.value=option[1];}
  nodes.set(id,node);
 }
 const panelIds=["ising","topology","chaos","mhd","exoplanet"];
 const panels=panelIds.map(id=>nodes.get(id)),tabs=panelIds.map(id=>{const tab=new Node("a");tab.dataset.selectLab=id;return tab;});
 const controls=[...nodes.values()].filter(node=>["input","select"].includes(node.tagName));
 const doc=new Node("document");doc.hidden=false;doc.getElementById=id=>nodes.get(id)||null;
 doc.querySelectorAll=q=>q===".lab-control input,.lab-control select"?controls:q==="[data-lab-panel]"?panels:q==="[data-select-lab]"?tabs:[];
 const win=new Node("window"),media=new Node("media");
 win.ScientificLabs=M;win.devicePixelRatio=1;win.matchMedia=()=>media;
 const location={hash:"#topology"};
 const context=vm.createContext({window:win,document:doc,location,console,Math,requestAnimationFrame:f=>{frames.set(++counter,f);return counter;},cancelAnimationFrame:i=>frames.delete(i),setInterval:f=>{timers.set(++counter,f);return counter;},clearInterval:i=>timers.delete(i)});
 vm.runInContext(fs.readFileSync(path.join(pg,"labs-app.js"),"utf8"),context);
 const flush=()=>{const pending=[...frames.values()];frames.clear();pending.forEach(f=>f());};
 const $=id=>nodes.get(id),go=id=>{location.hash="#"+id;win.fire("hashchange");flush();};
 flush();assert.equal($("topology").hidden,false);assert.equal($("ising").hidden,true);assert.equal($("topology-b1").textContent,1);assert.ok($("topology-cloud").draws.length>0);
 $("topology-eps").value="1.8";$("topology-eps").fire("input");assert.equal($("topology-b1").textContent,0);
 $("topology-reset").fire("click");assert.equal($("topology-b1").textContent,1);
 go("ising");assert.equal($("ising-sweeps").textContent,0);
 $("ising-step").fire("click");assert.equal($("ising-sweeps").textContent,1);assert.ok($("ising-grid").draws.length>0);
 $("ising-run").fire("click");assert.equal(timers.size,1);[...timers.values()][0]();assert.equal($("ising-sweeps").textContent,3);
 go("chaos");assert.equal(timers.size,0);assert.equal($("chaos").hidden,false);assert.ok($("chaos-bifurcation").draws.length>0);assert.equal($("ising-run").attrs["aria-pressed"],"false");
 $("chaos-r").value="2.9";$("chaos-r").fire("input");assert.ok(Number($("chaos-lyap").textContent)<0);
 go("mhd");assert.equal($("mhd-va").textContent,"1.000");
 $("mhd-b").value="2";$("mhd-b").fire("input");assert.equal($("mhd-va").textContent,"2.000");
 $("mhd-run").fire("click");assert.equal(timers.size,1);[...timers.values()][0]();assert.equal($("mhd-t").value,"0.05");
 doc.hidden=true;doc.fire("visibilitychange");assert.equal(timers.size,0);
 go("exoplanet");assert.equal($("exo-depth").textContent,"14400");assert.equal($("exo-pairs").textContent,226);
 $("exo-impact").value="1.25";$("exo-impact").fire("input");assert.equal($("exo-depth").textContent,"0");
 $("exo-reset").fire("click");assert.equal($("exo-depth").textContent,"14400");
 assert.ok($("exo-curve").draws.length>0);
});
