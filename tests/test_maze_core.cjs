/* Analytical/numerical regression tests for the dependency-free maze solver.
 * Run: node --test tests/test_maze_core.cjs */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const M=require("../playground/maze-core.js");
const almost=(actual,expected,tol=1e-10)=>assert.ok(Math.abs(actual-expected)<=tol*Math.max(1,Math.abs(expected)),`${actual} vs ${expected}`);
const series=(permeability)=>({width:permeability.length,height:1,open:permeability.map(()=>true),permeability,source:0,sink:permeability.length-1});
function flow(r,a,b){
  const e=r.edges.find(({a:x,b:y})=>(x===a&&y===b)||(x===b&&y===a));
  assert.ok(e,"expected adjacent cells");return e.a===a?e.flow:-e.flow;
}
function assertPhysics(m,r,pin=1,pout=0,tol=1e-8){
  assert.ok(r.converged,"solver did not converge");
  assert.ok(r.relativeResidual<=1e-11);
  assert.ok(r.maxResidual<=tol);
  almost(r.sourceFlux,r.sinkFlux,tol);
  almost(r.dissipation,r.sourceFlux*(pin-pout),tol);
  almost(r.conductance,r.sourceFlux/(pin-pout),tol);
  for(let i=0;i<m.open.length;i++){
    if(!m.open[i])assert.equal(r.pressure[i],null);
    if(r.pressure[i]!==null)assert.ok(Number.isFinite(r.pressure[i])&&r.pressure[i]>=pout-tol&&r.pressure[i]<=pin+tol);
  }
  r.edges.forEach(({a,b,g,flow:f})=>{
    assert.ok(m.open[a]&&m.open[b]&&g>0);
    const x=r.pressure[a],y=r.pressure[b];
    if(x===null||y===null){assert.equal(x,null);assert.equal(y,null);assert.equal(f,0);}
    else almost(f,g*(x-y),tol);
  });
  if(r.connected) {
    for(const route of [r.shortest,r.resistancePath,r.flowPath]){
      assert.equal(route[0],m.source);assert.equal(route.at(-1),m.sink);
      assert.equal(new Set(route).size,route.length);
      for(let i=1;i<route.length;i++)assert.ok(Math.abs(route[i]%m.width-route[i-1]%m.width)+Math.abs(Math.floor(route[i]/m.width)-Math.floor(route[i-1]/m.width))===1);
    }
    for(let i=1;i<r.flowPath.length;i++)assert.ok(r.pressure[r.flowPath[i-1]]>r.pressure[r.flowPath[i]]);
  }
}
test("series pressure profile, harmonic faces, resistance, conservation and dissipation",()=>{
  const a=series([1,1,1,1,1]),u=M.solve(a);
  assertPhysics(a,u);
  u.pressure.forEach((p,i)=>almost(p,1-i/4));
  almost(u.sourceFlux,1/4);almost(u.resistanceCost,4);assert.deepEqual(u.shortest,[0,1,2,3,4]);
  const b=series([1,2,8]),v=M.solve(b);
  assertPhysics(b,v);
  almost(v.edges[0].g,4/3);almost(v.edges[1].g,16/5);
  almost(v.resistanceCost,17/16);
  almost(v.sourceFlux,16/17);almost(v.pressure[1],5/17);
  almost(M.pathResistance(b,v.shortest),17/16);
});
test("parallel routes split by inverse series resistance; blind alley is isobaric",()=>{
  const m=M.preset("branching"),r=M.solve(m);
  assertPhysics(m,r);
  almost(r.sourceFlux,5/48);
  almost(flow(r,m.source,m.source+1),1/16);almost(flow(r,m.source,m.source-m.width),1/24);
  for(let y=6;y<=10;y++)almost(r.pressure[y*m.width+9],.5);
  for(let y=6;y<10;y++)almost(flow(r,y*m.width+9,(y+1)*m.width+9),0);
  assert.equal(r.shortestLength,16);assert.equal(r.flowPathLength,16);
  assert.equal(r.resistancePath.length-1,16);almost(r.resistanceCost,16);
});
test("more conductive longer detour carries more flow than the shortest route",()=>{
  const m=M.preset("wide-detour"),r=M.solve(m);
  assertPhysics(m,r);
  almost(r.sourceFlux,1/16+8/31);
  almost(flow(r,m.source,m.source+1),1/16);almost(flow(r,m.source,m.source-m.width),8/31);
  assert.equal(r.shortestLength,16);assert.equal(r.flowPathLength,24);
  assert.equal(r.resistancePath.length-1,24);almost(r.resistanceCost,31/8);
  almost(M.pathResistance(m,r.shortest),16);almost(M.pathResistance(m,r.resistancePath),31/8);
  almost(r.dissipation,159/496);
});
test("blocked and floating components do not produce fictitious pressure gradients or paths",()=>{
  const m=M.preset("disconnected"),r=M.solve(m);
  assertPhysics(m,r);
  assert.equal(r.connected,false);assert.equal(r.converged,true);assert.equal(r.iterations,0);
  almost(r.sourceFlux,0);almost(r.sinkFlux,0);almost(r.dissipation,0);
  assert.deepEqual(r.shortest,[]);assert.deepEqual(r.resistancePath,[]);assert.deepEqual(r.flowPath,[]);
  assert.equal(r.shortestLength,null);assert.equal(r.flowPathLength,null);assert.equal(r.resistanceCost,null);
  assert.equal(r.pressure[m.source+1],1);assert.equal(r.pressure[m.sink-1],0);
  for(let y=7;y<=10;y++)assert.equal(r.pressure[y*m.width+9],null);
  assert.ok(r.edges.every(e=>e.flow===0));
});
test("pressure and viscosity rescaling preserve normalized solution, routes and linear flux law",()=>{
  const m=M.preset("wide-detour"),a=M.solve(m),b=M.solve(m,{sourcePressure:5,sinkPressure:-1,viscosity:3});
  assertPhysics(m,b,5,-1);
  almost(b.sourceFlux,2*a.sourceFlux);almost(b.conductance,a.conductance/3);
  almost(b.dissipation,12*a.dissipation);almost(b.resistanceCost,3*a.resistanceCost);
  a.pressure.forEach((p,i)=>p===null?assert.equal(b.pressure[i],null):almost(b.pressure[i],6*p-1));
  assert.deepEqual(a.shortest,b.shortest);assert.deepEqual(a.resistancePath,b.resistancePath);assert.deepEqual(a.flowPath,b.flowPath);
});
test("increasing conductance cannot lower effective conductance; modifying fixture returns fresh arrays",()=>{
  const m=M.preset("branching"),before=M.solve(m);
  for(let i=0;i<m.open.length;i++)if(m.open[i]&&i%2===0)m.permeability[i]*=3;
  const after=M.solve(m);assertPhysics(m,after);
  assert.ok(after.sourceFlux>=before.sourceFlux-1e-10);
  assert.deepEqual(M.preset("branching").permeability,Array(m.open.length).fill(1));
});
test("seeded random mazes are reproducible, connected and numerically conservative",()=>{
  for(const [width,height,seed] of [[19,13,12],[20,14,71],[31,31,301],[49,49,2026]]) {
    const m=M.randomMaze(width,height,seed);
    assert.deepEqual(m,M.randomMaze(width,height,seed));
    assert.notDeepEqual(m.open,M.randomMaze(width,height,seed+1).open);
    const r=M.solve(m);
    assert.equal(r.connected,true);
    assertPhysics(m,r);
    assert.ok(r.sourceFlux>0);
    // A uniform maze has unit edge resistance; BFS and Dijkstra agree on cost.
    almost(r.resistanceCost,r.shortestLength);
    for(let i=0;i<m.open.length;i++)if(m.open[i])assert.notEqual(r.pressure[i],null);
  }
});
test("insufficient solver iteration budget is reported and not mistaken for a flow route",()=>{
  const r=M.solve(M.preset("wide-detour"),{maxIterations:1,tolerance:1e-13});
  assert.equal(r.connected,true);assert.equal(r.converged,false);assert.equal(r.iterations,1);
  assert.ok(r.relativeResidual>1e-13);assert.ok(r.shortest.length);assert.deepEqual(r.flowPath,[]);
});
test("invalid boundary conditions, dimensions, permeabilities and paths are rejected",()=>{
  assert.throws(()=>M.preset("unknown"),RangeError);
  assert.throws(()=>M.randomMaze(3,3,0),RangeError);
  assert.throws(()=>M.randomMaze(19,13,1.5),RangeError);
  assert.throws(()=>M.solve(series([1,0,2])),RangeError);
  assert.throws(()=>M.solve(series([1,NaN,2])),RangeError);
  assert.throws(()=>M.solve(series([1,1,1]),{viscosity:0}),RangeError);
  assert.throws(()=>M.solve(series([1,1,1]),{sourcePressure:0,sinkPressure:1}),RangeError);
  const m=series([1,1,1]);m.open[m.source]=false;
  assert.throws(()=>M.solve(m),RangeError);
  assert.throws(()=>M.pathResistance(series([1,1,1]),[0,2]),RangeError);
});
