/* Dependency-free numerical regression tests: node tests/test_fourier_zoo.cjs */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const M=require('../playground/fourier-core.js'),data=require('../playground/zoo-data.js');
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
assert.equal(data.length,8);assert.equal(new Set(data.map(m=>m.id)).size,8);assert.equal(new Set(data.map(m=>m.key)).size,8);
const old=fs.readFileSync(path.join(__dirname,'..','blog_assets','von_neumann_elephant','animals.js'),'utf8');
const oldLandmarks=JSON.parse(old.match(/const landmarks=(\{.*?\});/)[1]);
for(const m of data.filter(m=>['owl','fox','whale'].includes(m.key)))assert.deepEqual(m.landmarks,oldLandmarks[m.key]);
const square=[[0,0],[2,0],[2,2],[0,2],[0,0]];
assert.deepEqual(M.resample(square,4),square.slice(0,4));
assert.throws(()=>M.resample([[0,0],[0,0]]),/distinct/);
const circle=Array.from({length:256},(_,j)=>[Math.cos(M.TAU*j/256),Math.sin(M.TAU*j/256)]);
const c=M.dft(circle),c1=c.find(a=>a.k===1);close(c1.re,1);close(c1.im,0);close(M.error(c,1),0);
assert.equal(M.properCrossings([[0,0],[1,1],[0,1],[1,0]]),1);
assert.equal(M.properCrossings(square.slice(0,4)),0);
const original=M.resample([[0,0],[3,0],[2,1],[0,2]]);
const moved=original.slice(25).concat(original.slice(0,25)).map(([x,y])=>[30-4*y,-10+4*x]);
close(M.align(original,moved).distance,0,0.03);
const models=data.map(M.model);
for(const m of models){
 const ref=m.reference,full=M.reconstruct(m.coefficients);assert.equal(ref.length,M.N);close(M.rms(ref,full),0,1e-7);
 let last=Infinity;
 for(let k=1;k<=m.maxK;k++){
  const resting=m.curve(k);
  assert.ok(resting.every(q=>q.every(Number.isFinite)));
  const e=M.rms(resting,ref);close(e,M.error(m.coefficients,k),1e-7);assert.ok(e<=last+1e-8);last=e;
  assert.ok(M.energy(m.coefficients,k)>=0&&M.energy(m.coefficients,k)<100.000001);
 }
 const p=m.curve(m.defaultK);close(M.rms(p,M.deform(m.key,p,0)),0);assert.ok(M.rms(p,M.deform(m.key,p,1))>1e-4,m.name+' motion');
 assert.ok(Number.isFinite(M.entropy(m.coefficients)));
 console.log(m.id,m.name,'K='+m.defaultK,'RMS='+M.rms(p,ref).toFixed(3),'crossings='+M.properCrossings(p));
}
const elephant=models[0];close(M.rms(elephant.curve(5),elephant.reference),0);const t=1.234;
assert.deepEqual(M.elephant(t,5),[-60*Math.cos(t)+30*Math.sin(t)-8*Math.sin(2*t)+10*Math.sin(3*t),50*Math.sin(t)+18*Math.sin(2*t)-12*Math.cos(3*t)+14*Math.cos(5*t)]);
for(const a of models)for(const b of models){
 const paired=M.align(a.reference,b.reference);assert.ok(paired.distance>=0&&paired.distance<=2.00001);
 const ca=M.dft(paired.a),cb=M.dft(paired.b);
 const pa=M.reconstruct(M.retained(ca,20)),pb=M.reconstruct(M.retained(cb,20));
 close(M.rms(M.reconstruct(M.retained(M.mixCoefficients(ca,cb,0),20)),pa),0);
 close(M.rms(M.reconstruct(M.retained(M.mixCoefficients(ca,cb,1),20)),pb),0);
 const avg=pa.map(([x,y],i)=>[(x+pb[i][0])/2,(y+pb[i][1])/2]);
 close(M.rms(M.reconstruct(M.retained(M.mixCoefficients(ca,cb,.5),20)),avg),0);
}
assert.ok(M.rms(circle,M.customDeform(circle.map(([x,y])=>[x*100,y*100]),'left',1))>0);
const deaths=M.h0Deaths([[0,0],[1,0],[3,0],[3,4]]);
assert.deepEqual(deaths,[1,2,4]);assert.deepEqual(M.h0Deaths([[0,0],[0,0],[1,0]]),[0,1]);
const pca=M.pca2([[2,0],[-2,0],[0,1],[0,-1]]);
close(pca.variance[0],.8);close(pca.variance[1],.2);
close(pca.scores.reduce((s,p)=>s+p[0]*p[1],0),0);
close(pca.scores.reduce((s,p)=>s+p[0]*p[0],0),8);
const rows=models.map(m=>M.retained(M.dft(M.align(models[0].reference,m.reference).b),16).flatMap(c=>[c.re,c.im]));
const atlas=M.pca2(rows);assert.equal(atlas.scores.length,8);assert.ok(atlas.variance.every(v=>v>=0&&v<=1));
close(atlas.scores.reduce((s,p)=>s+p[0]*p[1],0),0,1e-7);
for(const axis of [0,1])close(atlas.scores.reduce((s,p)=>s+p[axis],0),0,1e-7);
console.log('H0 MST death thresholds and PCA orthogonal scores passed; atlas variance:',atlas.variance);
console.log('Numerical tests passed: original landmarks, full DFT reconstruction, Parseval RMS, monotonic cutoff, alignment, interpolation endpoints/midpoint, crossings and all eight motions.');
