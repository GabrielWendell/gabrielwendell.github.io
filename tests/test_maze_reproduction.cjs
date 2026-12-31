"use strict";
const fs = require("node:fs"), path = require("node:path");
const assert = require("node:assert/strict"), test = require("node:test");
const core = require("../playground/maze-core.js");
const fixtures = require("../python_codes/maze_physics/presets.json");
const recorded = require("../blog_assets/maze_physics/results.json");
const root = path.resolve(__dirname,"..");
const approx = (a,b,tol=1e-9) => assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)), `${a} versus ${b}`);

test("article's reference geometries match every browser preset exactly", () => {
  assert.deepEqual(Object.keys(fixtures), core.presets.map(x=>x.id));
  for (const id of Object.keys(fixtures)) assert.deepEqual(core.preset(id),fixtures[id],id);
});

test("browser iterative solution matches the independent Python direct solution, all cells and edges", () => {
  for (const [id,m] of Object.entries(fixtures)) {
    const js=core.solve(m),py=recorded.presets[id];
    assert.ok(js.converged,id);assert.equal(js.connected,py.connected,id);
    approx(js.sourceFlux,py.source_flux);approx(js.sinkFlux,py.sink_flux);
    approx(js.conductance,py.effective_conductance);approx(js.dissipation,py.dissipation);
    assert.ok(js.maxResidual<1e-9,id);
    assert.equal(js.shortestLength,py.shortest_steps);
    assert.equal(js.resistancePath.length ? js.resistancePath.length-1 : null,py.minimum_resistance_steps);
    assert.equal(js.flowPathLength,py.greedy_flow_steps);
    assert.equal(js.pressure.length,py.pressure.length);
    js.pressure.forEach((p,i)=>{if(py.pressure[i]===null)assert.equal(p,null,`${id} cell ${i}`);else {assert.notEqual(p,null);approx(p,py.pressure[i]);}});
    assert.equal(js.edges.length,py.edge_fluxes.length);
    js.edges.forEach((e,i)=>{const p=py.edge_fluxes[i];assert.equal(e.a,p.a);assert.equal(e.b,p.b);approx(e.flow,p.q);});
  }
});

test("independent permeability sweep agrees with the analytic series-parallel formula and browser", () => {
  assert.equal(recorded.permeability_sweep.length,68);
  for (const row of recorded.permeability_sweep) {
    const m=core.preset("branching"),w=m.width;
    for(let y=2;y<6;y++)for(let x=1;x<=17;x++)if(y===2||x===1||x===17)m.permeability[y*w+x]=row.k;
    const r=core.solve(m);
    assert.ok(r.converged);
    approx(row.direct,1/16);approx(row.detour,1/(1+23/row.k));
    approx(r.conductance,row.effective_conductance);
    const outgoing=(i)=>{const e=r.edges.find(e=>e.a===m.source&&e.b===i||e.b===m.source&&e.a===i);return e.a===m.source?e.flow:-e.flow;};
    approx(outgoing(m.source+1),row.direct);approx(outgoing(m.source-w),row.detour);
  }
});

test("recorded scaling tests agree with exact solutions and reference assets exist", () => {
  assert.deepEqual(recorded.series_scaling.map(x=>x.edges),[4,8,16,32,64,128]);
  for(const row of recorded.series_scaling){approx(row.G,1/row.edges,1e-12);assert.ok(row.abs_error<1e-12);}
  assert.equal(recorded.pressure_viscosity_scaling.length,16);
  for(const row of recorded.pressure_viscosity_scaling) {
    approx(row.Q,5/48*row.pressure_drop/row.viscosity,1e-12);
    const r=core.solve(fixtures.branching,{sourcePressure:row.pressure_drop,viscosity:row.viscosity});
    approx(r.sourceFlux,row.Q);
  }
  for (const file of ["cover.png","presets.png","branch-flux.png","resolution.png"]) assert.ok(fs.statSync(path.join(root,"blog_assets/maze_physics",file)).size>1000);
});

test("seed 9 reproduces a nonoptimal greedy trace in a uniform loopy maze",()=>{
  const f=require("../python_codes/maze_physics/seeded-maze.json"),py=recorded.seeded_maze.result;
  const m=core.randomMaze(f.width,f.height,f.seed);
  assert.deepEqual(m,f.maze);
  assert.equal(recorded.seeded_maze.seed,9);
  const js=core.solve(m);
  assert.ok(js.converged);
  assert.equal(js.shortestLength,34);
  assert.equal(js.resistancePath.length-1,34);
  assert.equal(js.flowPathLength,38);
  assert.equal(js.shortestLength,py.shortest_steps);
  assert.equal(js.flowPathLength,py.greedy_flow_steps);
  approx(js.conductance,py.effective_conductance);
  js.pressure.forEach((p,i)=>p===null?assert.equal(py.pressure[i],null):approx(p,py.pressure[i]));
  assert.ok(fs.statSync(path.join(root,"blog_assets/maze_physics/seeded-maze.png")).size>1000);
});
