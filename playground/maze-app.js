/* Interactive UI for the dimensionless steady Darcy/resistor-network model. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else if (root.document && root.MAZE_CORE) api.init(root.document, root.MAZE_CORE, root);
})(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";
  const SVG_NS = "http://www.w3.org/2000/svg";
  const clamp = (value, a, b) => Math.max(a, Math.min(b, value));
  function fmt(value) {
    if (value === null || value === undefined || !Number.isFinite(value)) return "—";
    const a = Math.abs(value);
    if (a === 0) return "0";
    return a < .001 || a >= 10000 ? value.toExponential(3) : +value.toPrecision(5) + "";
  }
  function color(value) {
    const stops = [[29,75,132],[36,142,154],[241,209,112]];
    const t = clamp(value, 0, 1) * 2, i = Math.min(1, Math.floor(t));
    return "rgb(" + stops[i].map((s,c)=>Math.round(s + (stops[i+1][c]-s)*(t-i))).join(",") + ")";
  }
  function copyMaze(m) {
    return {width:m.width,height:m.height,open:Array.from(m.open),permeability:Array.from(m.permeability),source:m.source,sink:m.sink};
  }
  function cellPosition(maze, index) {
    return {x:index%maze.width+.5,y:Math.floor(index/maze.width)+.5};
  }
  // Pure operations simplify independent regression tests and ensure terminal
  // cells always stay open and distinct (the pressure problem stays valid).
  function editMaze(maze,index,tool,k) {
    if(!Number.isInteger(index)||index<0||index>=maze.open.length) return {changed:false,message:"Cell outside the maze."};
    if(tool==="wall"&&(index===maze.source||index===maze.sink)) return {changed:false,message:"Move this terminal before closing its cell."};
    if(tool==="source"&&index===maze.sink || tool==="sink"&&index===maze.source) return {changed:false,message:"Inlet and outlet must occupy distinct cells."};
    if(tool==="material"&&!maze.open[index]) return {changed:false,message:"Open the cell before painting its permeability."};
    const old=copyMaze(maze);
    if(tool==="wall") maze.open[index]=false;
    else if(tool==="open") maze.open[index]=true;
    else if(tool==="source") {maze.open[index]=true;maze.source=index;}
    else if(tool==="sink") {maze.open[index]=true;maze.sink=index;}
    else if(tool==="material") {
      if(!Number.isFinite(k)||k<=0) return {changed:false,message:"Permeability must be positive and finite."};
      maze.permeability[index]=k;
    }
    const changed=old.open[index]!==maze.open[index]||old.permeability[index]!==maze.permeability[index]||
      old.source!==maze.source||old.sink!==maze.sink;
    return {changed,previous:changed?old:null,message:changed?"Updated and solved.":""};
  }
  // Pure geometric construction for overlays; arrow size depends on the
  // largest absolute current since all compared edges have unit length.
  function flowGeometry(maze,edges) {
    const peak=edges.reduce((m,e)=>Math.max(m,Math.abs(e.flow)),0);
    if(!(peak>1e-14)) return [];
    return edges.filter(e=>Math.abs(e.flow)>peak*1e-7).map(e=>{
      const [a,b]=e.flow>0?[e.a,e.b]:[e.b,e.a], p=cellPosition(maze,a),q=cellPosition(maze,b);
      const dx=q.x-p.x,dy=q.y-p.y,relative=Math.abs(e.flow)/peak;
      const width=.035+.13*Math.sqrt(relative),head=.12+.11*Math.sqrt(relative);
      return {x1:p.x+.22*dx,y1:p.y+.22*dy,x2:q.x-.22*dx,y2:q.y-.22*dy,dx,dy,width,head,relative};
    });
  }
  function init(doc,core,win) {
    const $=id=>doc.getElementById(id);
    if(!$("maze-interactive")) return;
    const grid=$("maze-grid"), overlay=$("maze-overlay"), stage=$("maze-stage"), presetMenu=$("maze-preset");
    const toolTip={
      inspect:"Select any grid cell to inspect it without making a change.",
      wall:"Close a non-terminal cell, preventing all flow across its faces.",
      open:"Open a solid cell to connect it to its open neighbors.",
      source:"Place the high-pressure inlet on a different cell (walls will open).",
      sink:"Place the low-pressure outlet on a different cell (walls will open).",
      material:"Choose a positive paint permeability, then select open cells."
    };
    let maze,result,undo=[],cursor=0,buttons=[],origin={id:"branching"};
    const routeDefs=[
      {control:"maze-shortest",key:"shortest",color:"#8de8ff",dash:".27 .16",offset:-.15},
      {control:"maze-resistance",key:"resistancePath",color:"#ffa85d",dash:".16 .12",offset:.15},
      {control:"maze-greedy",key:"flowPath",color:"#f6a2f5",dash:".035 .15",offset:0}
    ];
    core.presets.forEach(p=>{
      const option=doc.createElement("option");option.value=p.id;option.textContent=p.title;presetMenu.appendChild(option);
    });
    const rand=doc.createElement("option");rand.value="random";rand.textContent="Seeded random maze";presetMenu.appendChild(rand);
    function text(id,value) {$(id).textContent=value;}
    function status(message,warning=false) {
      const el=$("maze-status");el.textContent=message;el.dataset.warning=String(warning);
    }
    function svg(tag,attrs={}) {
      const el=doc.createElementNS(SVG_NS,tag);
      for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,String(v));
      return el;
    }
    function cellLabel(index) {
      const x=index%maze.width+1,y=Math.floor(index/maze.width)+1;
      const prefix="Row "+y+", column "+x+" — ";
      if(!maze.open[index]) return prefix+"wall.";
      const terminal=index===maze.source?"Inlet, ":index===maze.sink?"Outlet, ":"";
      const p=result?.pressure[index];
      const pressure=p===null?"pressure undefined (unanchored component)":Number.isFinite(p)?"pressure "+fmt(p):"pressure unavailable";
      return prefix+terminal+"open cell, k "+fmt(maze.permeability[index])+", "+pressure+".";
    }
    function select(index,focus=false,message="") {
      if(buttons[cursor]) {
        buttons[cursor].tabIndex=-1;
        buttons[cursor].dataset.selected="false";
      }
      cursor=index;
      if(buttons[cursor]){
        buttons[cursor].tabIndex=0;
        buttons[cursor].dataset.selected="true";
        if(focus && typeof buttons[cursor].focus==="function") buttons[cursor].focus();
      }
      text("maze-inspect",cellLabel(cursor)+(message?" "+message:""));
    }
    function handleGridKey(event,index) {
      let x=index%maze.width,y=Math.floor(index/maze.width);
      if(event.key==="ArrowLeft")x--;else if(event.key==="ArrowRight")x++;
      else if(event.key==="ArrowUp")y--;else if(event.key==="ArrowDown")y++;
      else if(event.key==="Home")x=0;else if(event.key==="End")x=maze.width-1;else return;
      x=clamp(x,0,maze.width-1);y=clamp(y,0,maze.height-1);
      event.preventDefault();select(y*maze.width+x,true);
    }
    function apply(index) {
      const op=editMaze(maze,index,$("maze-tool").value,Number($("maze-k").value));
      if(op.changed) {
        undo.push(op.previous);
        if(undo.length>80)undo.shift();
        solveAndRender();
      }
      select(index,false,op.message);
    }
    function buildGrid() {
      grid.replaceChildren();
      buttons=[];
      stage.style.aspectRatio=maze.width+" / "+maze.height;
      /* Keep cells at least 24 CSS pixels wide on mobile; the stage scrolls
       horizontally rather than reducing the entire maze to a tiny target. */
      stage.style.minWidth=(24*maze.width)+"px";
      grid.style.setProperty("--maze-cols",maze.width);
      grid.style.setProperty("--maze-rows",maze.height);
      overlay.setAttribute("viewBox","0 0 "+maze.width+" "+maze.height);
      overlay.setAttribute("preserveAspectRatio","none");
      for(let i=0;i<maze.open.length;i++) {
        const b=doc.createElement("button");b.type="button";b.className="maze-cell";b.tabIndex=-1;
        b.addEventListener("click",()=>apply(i));
        b.addEventListener("focus",()=>{if(cursor!==i) select(i,false);});
        b.addEventListener("keydown",event=>handleGridKey(event,i));
        buttons.push(b);grid.appendChild(b);
      }
    }
    function renderCells() {
      const mode=$("maze-display").value;
      for(let i=0;i<buttons.length;i++){
        const b=buttons[i],terminal=i===maze.source?"S":i===maze.sink?"T":null,p=result?.pressure[i];
        const floating=maze.open[i]&&p===null;
        b.className="maze-cell"+(!maze.open[i]?" wall":"")+(floating&&mode==="pressure"?" floating":"")+(terminal?" terminal":"");
        b.style.background="";
        if(maze.open[i]&&!terminal){
          if(mode==="permeability")b.style.background=color((maze.permeability[i]-.2)/7.8);
          else if(mode==="geometry")b.style.background="#466782";
          else if(Number.isFinite(p))b.style.background=color(p);
        }
        b.textContent=terminal||"";
        const label=cellLabel(i);b.setAttribute("aria-label",label);b.title=label;
      }
      $("maze-scale").hidden=mode==="geometry";
      $("maze-floating-key").hidden=mode!=="pressure";
      if(mode==="permeability"){
        text("maze-scale-low","0.2 — low k");text("maze-scale-high","8 — high k");
      }else{
        text("maze-scale-low","0 — low pressure");text("maze-scale-high","1 — high pressure");
      }
    }
    function renderOverlay() {
      overlay.replaceChildren();
      if(!result) return;
      if($("maze-flux").checked && result.converged) {
        const g=svg("g",{fill:"#edf5ff",stroke:"#edf5ff","stroke-linecap":"round",opacity:.9});
        for(const a of flowGeometry(maze,result.edges)){
          // Finish the shaft at the triangle base. Arrow tips never cover
          // the cell-center inlet/outlet labels.
          const ax=a.x2-a.dx*a.head,ay=a.y2-a.dy*a.head;
          g.appendChild(svg("line",{x1:a.x1,y1:a.y1,x2:ax,y2:ay,"stroke-width":a.width}));
          const half=a.head*.53,bx=ax-a.dy*half,by=ay+a.dx*half,cx=ax+a.dy*half,cy=ay-a.dx*half;
          g.appendChild(svg("polygon",{points:a.x2+","+a.y2+" "+bx+","+by+" "+cx+","+cy,stroke:"none"}));
        }
        if(g.children.length) overlay.appendChild(g);
      }
      for(const route of routeDefs) {
        if(!$(route.control).checked||result[route.key].length<2) continue;
        const points=result[route.key].map(i=>{const p=cellPosition(maze,i);return (p.x+route.offset)+","+(p.y+route.offset);}).join(" ");
        overlay.appendChild(svg("polyline",{points,fill:"none",stroke:"#0b192a","stroke-width":.21,"stroke-linejoin":"round","stroke-linecap":"round",opacity:.88}));
        overlay.appendChild(svg("polyline",{points,fill:"none",stroke:route.color,"stroke-width":.115,"stroke-linejoin":"round","stroke-linecap":"round","stroke-dasharray":route.dash}));
      }
    }
    function renderMetrics() {
      if(!result)return;
      const valid=result.converged;
      text("maze-inlet-value",valid?fmt(result.sourceFlux):"—");
      text("maze-outlet-value",valid?fmt(result.sinkFlux):"—");
      text("maze-conductance",valid?fmt(result.conductance):"—");
      text("maze-residual",fmt(result.maxResidual));
      text("maze-dissipation",valid?fmt(result.dissipation):"—");
      text("maze-iterations",String(result.iterations));
      for(const [prefix,path] of [["bfs",result.shortest],["dijkstra",result.resistancePath],["greedy",result.flowPath]]) {
        const n=path.length?path.length-1:null;
        text("maze-"+prefix+"-length",fmt(n));
        text("maze-"+prefix+"-resistance",path.length?fmt(core.pathResistance(maze,path)):"—");
      }
    }
    function solveAndRender() {
      try {
        result=core.solve(maze);
        renderCells();renderOverlay();renderMetrics();select(cursor,false);
        if(!result.connected) status("Inlet and outlet are disconnected. The terminal components equilibrate separately; there is no through-flow.",true);
        else if(!result.converged) status("The solver did not converge. Pressure colors are provisional; hydraulic metrics and flux arrows are withheld. Exact graph routes remain available.",true);
        else status("Connected · pressure solution converged · |Qin − Qout| = "+fmt(Math.abs(result.sourceFlux-result.sinkFlux))+".");
      } catch(error) {
        result=null;renderCells();renderOverlay();
        ["inlet-value","outlet-value","conductance","residual","dissipation","iterations","bfs-length","bfs-resistance","dijkstra-length","dijkstra-resistance","greedy-length","greedy-resistance"].forEach(s=>text("maze-"+s,"—"));
        status("Unable to solve this configuration: "+error.message,true);
      }
      $("maze-download").disabled=!result;
      $("maze-undo").disabled=undo.length===0;
      const current=origin.id==="random"?"Deterministic seeded maze ("+origin.seed+"); seeded generation may add loops.":core.presets.find(p=>p.id===origin.id).description;
      text("maze-preset-description",current+(undo.length?" (edited)":""));
    }
    function seedFromUI() {
      const raw=$("maze-seed").value.trim(),seed=Number(raw);
      if(!raw||!Number.isInteger(seed)||seed<0||seed>4294967295) throw new Error("Enter an integer seed from 0 to 4294967295.");
      return seed;
    }
    function load(id,seed) {
      const next=id==="random"?core.randomMaze(19,13,seed):core.preset(id);
      origin={id,seed};maze=next;cursor=maze.source;undo=[];presetMenu.value=id;
      buildGrid();solveAndRender();
    }
    function useMenuPreset(event) {
      try{const id=event.target.value;load(id,id==="random"?seedFromUI():undefined);}
      catch(error){presetMenu.value=origin.id;status(error.message,true);}
    }
    function download() {
      if(!result)return;
      const bundle={
        schema:"maze-physics-lab/1",model:"steady dimensionless Darcy/resistor network, unit cell size",
        settings:{sourcePressure:1,sinkPressure:0,viscosity:1},origin,maze:copyMaze(maze),result
      };
      const blob=new win.Blob([JSON.stringify(bundle,null,2)+"\n"],{type:"application/json"});
      const url=win.URL.createObjectURL(blob),a=doc.createElement("a");
      a.href=url;a.download="maze-physics-results.json";doc.body.appendChild(a);
      a.click();a.remove();win.setTimeout(()=>win.URL.revokeObjectURL(url),1000);
    }
    presetMenu.addEventListener("change",useMenuPreset);
    $("maze-random").addEventListener("click",()=>{try{load("random",seedFromUI());}catch(error){status(error.message,true);}});
    $("maze-reset").addEventListener("click",()=>load(origin.id,origin.seed));
    $("maze-undo").addEventListener("click",()=>{
      if(undo.length){maze=undo.pop();solveAndRender();}
    });
    $("maze-tool").addEventListener("change",()=>text("maze-tool-tip",toolTip[$("maze-tool").value]));
    $("maze-k").addEventListener("input",()=>text("maze-k-output",fmt(Number($("maze-k").value))));
    $("maze-display").addEventListener("change",renderCells);
    ["maze-flux","maze-shortest","maze-resistance","maze-greedy"].forEach(id=>$(id).addEventListener("change",renderOverlay));
    $("maze-download").addEventListener("click",download);
    $("maze-interactive").hidden=false;
    load("branching");
    return Object.freeze({getMaze:()=>copyMaze(maze),getResult:()=>result});
  }
  return Object.freeze({fmt,color,editMaze,flowGeometry,init});
});
