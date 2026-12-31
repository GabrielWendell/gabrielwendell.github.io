/* Dimensionless steady pressure-driven flow on a four-neighbor grid.
 * A free cell represents a pressure control volume; a wall removes its faces.
 * The face conductance is the harmonic mean of cell permeabilities / viscosity
 * (unit face area / center spacing). Dirichlet terminals are ideal reservoirs.
 * No external libraries, no DOM, no time-dependent Navier–Stokes solver. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.MAZE_CORE = api;
})(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";

  const presets = Object.freeze([
    {id:"branching",title:"Branching maze",description:"Two uniform-permeability routes of different lengths and a blind alley."},
    {id:"wide-detour",title:"High-permeability detour",description:"The longer upper route conducts more flow because its interior permeability is eight times larger."},
    {id:"disconnected",title:"Blocked connection",description:"Walls sever both routes; each reservoir component equilibrates separately."},
    {id:"straight",title:"Straight channel",description:"One uniform path gives an exact series-resistance benchmark."}
  ].map(Object.freeze));

  function blank(width, height) {
    return {width,height,open:Array(width*height).fill(false),permeability:Array(width*height).fill(1),
      source:width+1,sink:(height-2)*width+width-2};
  }
  function preset(id = "branching") {
    if (!presets.some(p => p.id === id)) throw new RangeError("Unknown maze preset: " + id);
    const m=blank(19,13), w=m.width;
    m.source=6*w+1; m.sink=6*w+17;
    const set=(x,y,k=1)=>{m.open[y*w+x]=true;m.permeability[y*w+x]=k;};
    for(let x=1;x<=17;x++)set(x,6);
    if(id!=="straight"){
      const upper=id==="wide-detour"?8:1;
      for(let y=2;y<6;y++){set(1,y,upper);set(17,y,upper);}
      for(let x=1;x<=17;x++)set(x,2,upper);
      for(let y=7;y<=10;y++)set(9,y);
      if(id==="disconnected"){
        m.open[2*w+9]=false; m.open[6*w+9]=false;
      }
    }
    return m;
  }

  function validate(m) {
    if(!m||!Number.isInteger(m.width)||!Number.isInteger(m.height)||m.width<1||m.height<1||
      m.width>61||m.height>61||m.width*m.height>2500)throw new RangeError("Maze must be a grid of at most 61 cells per side and 2500 cells total.");
    const n=m.width*m.height;
    if(!m.open||!m.permeability||m.open.length!==n||m.permeability.length!==n)
      throw new TypeError("Open and permeability arrays must match the grid.");
    if(!Number.isInteger(m.source)||!Number.isInteger(m.sink)||m.source<0||m.sink<0||
      m.source>=n||m.sink>=n||m.source===m.sink||!m.open[m.source]||!m.open[m.sink])
      throw new RangeError("Source and sink must be distinct, open grid cells.");
    for(let i=0;i<n;i++)if(m.open[i]&&(!Number.isFinite(m.permeability[i])||m.permeability[i]<=0))
      throw new RangeError("Each open cell must have positive finite permeability.");
    return n;
  }
  function settings(options = {}) {
    const {sourcePressure=1,sinkPressure=0,viscosity=1,tolerance=1e-11,maxIterations=5000}=options;
    if(!Number.isFinite(sourcePressure)||!Number.isFinite(sinkPressure)||
       !Number.isFinite(sourcePressure-sinkPressure)||sourcePressure<=sinkPressure)
      throw new RangeError("Source pressure must exceed sink pressure by a finite amount.");
    if(!Number.isFinite(viscosity)||viscosity<=0)throw new RangeError("Viscosity must be finite and positive.");
    if(!Number.isFinite(tolerance)||tolerance<=0||tolerance>=1||
       !Number.isInteger(maxIterations)||maxIterations<1||maxIterations>100000)
      throw new RangeError("Invalid solver tolerance or iteration limit.");
    return {sourcePressure,sinkPressure,viscosity,tolerance,maxIterations};
  }

  function harmonic(a,b){
    const lo=Math.min(a,b),hi=Math.max(a,b);
    return lo/(0.5+0.5*(lo/hi));
  }
  function graph(m,viscosity){
    const n=validate(m), adj=Array.from({length:n},()=>[]),edges=[];
    function add(a,b){
      if(!m.open[b])return;
      const g=harmonic(m.permeability[a],m.permeability[b])/viscosity;
      if(!Number.isFinite(g)||g<=0)throw new RangeError("Conductance outside numerical range.");
      edges.push({a,b,g,flow:0});adj[a].push({v:b,g});adj[b].push({v:a,g});
    }
    for(let i=0;i<n;i++)if(m.open[i]){
      const x=i%m.width,y=Math.floor(i/m.width);
      if(x+1<m.width)add(i,i+1);
      if(y+1<m.height)add(i,i+m.width);
    }
    // Stable tie-breaker: increasing vertex index.
    for(const row of adj)row.sort((a,b)=>a.v-b.v);
    return {n,adj,edges};
  }
  function reach(adj,start) {
    const seen=new Uint8Array(adj.length), queue=[start];seen[start]=1;
    for(let i=0;i<queue.length;i++)for(const {v} of adj[queue[i]])if(!seen[v]){seen[v]=1;queue.push(v);}
    return seen;
  }
  function pathFromParents(parent,source,sink) {
    const p=[];let v=sink;
    while(v>=0 && v!==source){p.push(v);v=parent[v];}
    return v===source?[source,...p.reverse()]:[];
  }
  function bfs(adj,source,sink){
    const parent=new Int32Array(adj.length).fill(-1);parent[source]=source;
    const queue=[source];
    for(let i=0;i<queue.length&&parent[sink]<0;i++)for(const {v}of adj[queue[i]])if(parent[v]<0){parent[v]=queue[i];queue.push(v);}
    return pathFromParents(parent,source,sink);
  }

  // Dijkstra's algorithm using an O(V^2) scan; grid size is deliberately bounded.
  function dijkstra(adj,source,sink){
    const n=adj.length,d=new Float64Array(n).fill(Infinity),processed=new Uint8Array(n),
      parent=new Int32Array(n).fill(-1);
    d[source]=0;parent[source]=source;
    while(true){
      let u=-1,best=Infinity;
      for(let i=0;i<n;i++)if(!processed[i]&&d[i]<best){best=d[i];u=i;}
      if(u<0||u===sink)break;
      processed[u]=1;
      for(const {v,g} of adj[u])if(!processed[v]&&d[u]+1/g<d[v]){
        d[v]=d[u]+1/g;parent[v]=u;
      }
    }
    return {path:pathFromParents(parent,source,sink),cost:Number.isFinite(d[sink])?d[sink]:null};
  }

  function pathResistance(m,path,options={}){
    const viscosity=options.viscosity===undefined?1:options.viscosity;
    if(!Number.isFinite(viscosity)||viscosity<=0)throw new RangeError("Invalid viscosity.");
    const {adj}=graph(m,viscosity);
    if(!Array.isArray(path)||!path.length)return null;
    if(path.some(v=>!Number.isInteger(v)||v<0||v>=adj.length||!m.open[v]))throw new RangeError("Path contains an invalid cell.");
    let sum=0;
    for(let i=1;i<path.length;i++){
      const edge=adj[path[i-1]].find(({v})=>v===path[i]);
      if(!edge)throw new RangeError("Path contains non-adjacent cells.");
      sum+=1/edge.g;
    }
    return sum;
  }

  // Jacobi-preconditioned conjugate gradient for the symmetric positive definite
  // Dirichlet graph Laplacian on the terminal-connected interior unknowns.
  // We solve for a normalized pressure (1 at source, 0 at sink), making the
  // stopping criterion independent of the magnitude/offset of boundary values.
  function solveInterior(adj,connectedToSource,source,sink,theta,tol,maxIterations){
    const vertices=[],index=new Int32Array(adj.length).fill(-1);
    for(let u=0;u<adj.length;u++)if(connectedToSource[u]&&u!==source&&u!==sink){
      index[u]=vertices.length;vertices.push(u);
    }
    const n=vertices.length;
    if(!n)return {converged:true,iterations:0,relativeResidual:0};
    const diag=new Float64Array(n),rhs=new Float64Array(n),x=new Float64Array(n).fill(.5),
      r=new Float64Array(n),z=new Float64Array(n),p=new Float64Array(n),Ap=new Float64Array(n);
    // Scaling all conductances by a positive common factor leaves pressure
    // unchanged. Scale to avoid large intermediate coefficients.
    let scale=0;
    for(const u of vertices)for(const {g} of adj[u])scale=Math.max(scale,g);
    for(let i=0;i<n;i++)for(const {v,g} of adj[vertices[i]]){
      const c=g/scale;
      diag[i]+=c;
      if(v===source)rhs[i]+=c;
    }
    const matvec=(vec,dest)=>{
      for(let i=0;i<n;i++){
        let val=diag[i]*vec[i];
        for(const {v,g} of adj[vertices[i]])if(index[v]>=0)val-=(g/scale)*vec[index[v]];
        dest[i]=val;
      }
    };
    const inner=(a,b)=>{let s=0;for(let i=0;i<n;i++)s+=a[i]*b[i];return s;};
    const norm=a=>Math.sqrt(inner(a,a));
    const trueResidual=()=>{
      matvec(x,Ap);
      for(let i=0;i<n;i++)r[i]=rhs[i]-Ap[i];
      return norm(r);
    };
    let rnorm=trueResidual();
    const reference=Math.max(norm(rhs),rnorm,Number.MIN_VALUE);
    const target=tol*reference;
    const restart=()=>{
      for(let i=0;i<n;i++){z[i]=r[i]/diag[i];p[i]=z[i];}
      return inner(r,z);
    };
    let rho=restart(),iterations=0,converged=rnorm<=target;
    while(!converged&&iterations<maxIterations){
      matvec(p,Ap);
      const denom=inner(p,Ap);
      if(!(rho>0)||!(denom>0)||!Number.isFinite(denom))break;
      const alpha=rho/denom;
      for(let i=0;i<n;i++){x[i]+=alpha*p[i];r[i]-=alpha*Ap[i];}
      iterations++;
      rnorm=norm(r);
      // Recompute the actual residual when convergence is suspected; restart
      // if the recursively updated residual was too optimistic.
      if(rnorm<=target){
        rnorm=trueResidual();converged=rnorm<=target;
        if(!converged)rho=restart();
        continue;
      }
      for(let i=0;i<n;i++)z[i]=r[i]/diag[i];
      const next=inner(r,z),beta=next/rho;
      if(!Number.isFinite(beta))break;
      for(let i=0;i<n;i++)p[i]=z[i]+beta*p[i];
      rho=next;
    }
    rnorm=trueResidual();
    converged=rnorm<=target;
    for(let i=0;i<n;i++)theta[vertices[i]]=x[i];
    return {converged,iterations,relativeResidual:rnorm/reference};
  }

  // A deterministic local flux-guided route among edges of strictly decreasing
  // pressure. Mark vertices that can reach the sink downhill first; this
  // avoids selecting an apparent dead end due to roundoff in a flat branch.
  // This is NOT a streamline, shortest-path proof, or unique flow decomposition.
  function chooseFlowPath(adj,theta,source,sink){
    const n=adj.length,reachable=new Uint8Array(n),queue=[sink];
    reachable[sink]=1;
    for(let i=0;i<queue.length;i++){
      const u=queue[i];
      for(const {v}of adj[u])if(!reachable[v]&&theta[v]>theta[u]){
        reachable[v]=1;queue.push(v);
      }
    }
    if(!reachable[source])return [];
    const path=[source];
    let u=source;
    while(u!==sink && path.length<=n){
      let best=-1,bestFlow=0;
      for(const {v,g}of adj[u])if(reachable[v]){
        const current=g*(theta[u]-theta[v]);
        if(current>bestFlow){bestFlow=current;best=v;}
      }
      if(best<0)return [];
      path.push(best);u=best;
    }
    return u===sink?path:[];
  }

  function solve(m,options={}){
    const opts=settings(options),{sourcePressure,sinkPressure,viscosity,tolerance,maxIterations}=opts;
    const delta=sourcePressure-sinkPressure, {n,adj,edges}=graph(m,viscosity), {source,sink}=m;
    const fromSource=reach(adj,source),connected=!!fromSource[sink];
    const fromSink=connected?fromSource:reach(adj,sink);
    // Non-terminal-connected open components have undefined pressure and
    // exactly zero flow; use null, never invent a reference potential.
    const theta=Array(n).fill(null);
    for(let i=0;i<n;i++){
      if(fromSource[i])theta[i]=1;
      else if(fromSink[i])theta[i]=0;
    }
    theta[sink]=0;
    let cg={converged:true,iterations:0,relativeResidual:0};
    if(connected)cg=solveInterior(adj,fromSource,source,sink,theta,tolerance,maxIterations);
    const pressure=theta.map(t=>t===null?null:sinkPressure+delta*t);
    // Use pressure differences in normalized units to avoid subtractive loss
    // when the user supplied a large common boundary-pressure offset.
    const imbalance=new Float64Array(n);let dissipation=0;
    for(const e of edges){
      const drop=theta[e.a]===null||theta[e.b]===null?0:delta*(theta[e.a]-theta[e.b]);
      e.flow=e.g*drop;
      imbalance[e.a]+=e.flow;imbalance[e.b]-=e.flow;
      dissipation+=e.flow*drop;
    }
    let maxResidual=0,ss=0;
    for(let i=0;i<n;i++)if(i!==source&&i!==sink&&theta[i]!==null){
      const err=Math.abs(imbalance[i]);maxResidual=Math.max(maxResidual,err);ss+=err*err;
    }
    const sourceFlux=imbalance[source],sinkFlux=-imbalance[sink];
    const shortest=connected?bfs(adj,source,sink):[];
    const {path:resistancePath,cost:resistanceCost}=connected?dijkstra(adj,source,sink):{path:[],cost:null};
    const flowPath=connected&&cg.converged?chooseFlowPath(adj,theta,source,sink):[];
    const length=path=>path.length?path.length-1:null;
    return {pressure,edges,connected,...cg,residual:Math.sqrt(ss),maxResidual,
      sourceFlux,sinkFlux,conductance:sourceFlux/delta,dissipation,
      shortest,resistancePath,flowPath,shortestLength:length(shortest),resistanceCost,
      flowPathLength:length(flowPath)};
  }

  // Mulberry32: deterministic PRNG for a depth-first spanning-tree maze, plus
  // sparse extra passages in the interior to make some alternative branches.
  function randomMaze(width=19,height=13,seed=1){
    if(!Number.isInteger(width)||!Number.isInteger(height)||width<5||height<5||
       width>61||height>61||width*height>2500)throw new RangeError("Random maze dimensions must be 5–61 and at most 2500 cells total.");
    if(!Number.isInteger(seed))throw new RangeError("Seed must be an integer.");
    let state=seed>>>0;
    const rng=()=>{let t=state=(state+0x6D2B79F5)>>>0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
    const m=blank(width,height),maxX=width%2===1?width-2:width-3,maxY=height%2===1?height-2:height-3;
    m.source=width+1;m.sink=maxY*width+maxX;
    const stack=[[1,1]];m.open[m.source]=true;
    while(stack.length){
      const [x,y]=stack[stack.length-1],choices=[];
      for(const [dx,dy]of[[2,0],[-2,0],[0,2],[0,-2]]){
        const xx=x+dx,yy=y+dy;
        if(xx>=1&&xx<=maxX&&yy>=1&&yy<=maxY&&!m.open[yy*width+xx])choices.push([xx,yy]);
      }
      if(!choices.length){stack.pop();continue;}
      const [xx,yy]=choices[Math.floor(rng()*choices.length)];
      m.open[yy*width+xx]=true;m.open[((y+yy)/2)*width+(x+xx)/2]=true;stack.push([xx,yy]);
    }
    for(let y=1;y<=maxY;y++)for(let x=1;x<=maxX;x++)if(!m.open[y*width+x]){
      // Only remove separating walls between existing corridor cells (never
      // create an isolated open cell or modify the outer boundary).
      const across=(x%2===0&&y%2===1&&m.open[y*width+x-1]&&m.open[y*width+x+1])||
                   (x%2===1&&y%2===0&&m.open[(y-1)*width+x]&&m.open[(y+1)*width+x]);
      if(across&&rng()<.12)m.open[y*width+x]=true;
    }
    return m;
  }

  return Object.freeze({presets,preset,solve,pathResistance,randomMaze});
});
