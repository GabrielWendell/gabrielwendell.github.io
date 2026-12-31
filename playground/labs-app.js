/* The UI layer has no dependencies besides labs-core.js. All simulations
 * start paused and stop on navigation away or when the document is hidden. */
(function () {
  "use strict";
  const ids=["ising","topology","chaos","mhd","exoplanet"];
  function fromHash(hash) {
    try { const candidate=decodeURIComponent(String(hash).replace(/^#/,"")); return ids.includes(candidate)?candidate:null; }
    catch (_) { return null; }
  }
  if(typeof module==="object"&&module.exports){module.exports={fromHash};return;}
  const M=window.ScientificLabs;
  if(!M)return;
  const $=id=>document.getElementById(id);
  const n=id=>Number($(id).value);
  const val=(id,v)=>{$(id).textContent=v;};
  const fixed=(v,d=3)=>Number.isFinite(v)?v.toFixed(d):v===-Infinity?"−∞":v===Infinity?"+∞":"—";
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const colors={cyan:"#6cd6ff",violet:"#c4a2fc",axis:"#869fbd",grid:"#21354a",text:"#c6d7eb",bg:"#071320"};
  const controlIds=Array.from(document.querySelectorAll(".lab-control input,.lab-control select")).map(input=>input.id);
  const defaults=Object.fromEntries(controlIds.map(id=>[id,$(id).value]));
  function formatControl(id) {
    const e=$(id), out=$(id+"-value");
    if(!out)return;
    const digits=(e.step.split(".")[1]||"").length; out.textContent=fixed(Number(e.value),digits);
  }
  function resetControls(prefix) {
    for(const id of controlIds.filter(x=>x.startsWith(prefix+"-"))){$(id).value=defaults[id];formatControl(id);}
  }
  function seedOf(id) {
    const v=n(id);return Number.isFinite(v)?Math.floor(clamp(v,0,4294967295)):0;
  }
  function canvas(id) {
    const node=$(id), w=Math.floor(node.clientWidth), h=Math.floor(node.clientHeight);
    if (w<10||h<10) return null;
    const ratio=Math.min(window.devicePixelRatio||1,2);
    if(node.width!==Math.round(w*ratio)||node.height!==Math.round(h*ratio)){node.width=Math.round(w*ratio);node.height=Math.round(h*ratio);}
    const ctx=node.getContext("2d");if(!ctx)return null;
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
    ctx.fillStyle=colors.bg;ctx.fillRect(0,0,w,h);
    ctx.font="11px Inter, system-ui, sans-serif";
    ctx.lineCap="round";ctx.lineJoin="round";
    return {ctx,w,h};
  }
  function axes(id,{xmin=0,xmax=1,ymin=0,ymax=1,xlabel="",ylabel="",xticks=5,yticks=5,xfmt=v=>fixed(v,1),yfmt=v=>fixed(v,1),square=false}={}) {
    const stage=canvas(id);if(!stage)return null;
    const {ctx,w,h}=stage;
    let l=58,r=w-14,t=15,b=h-46;
    if(square){const side=Math.min(r-l,b-t);l+=(r-l-side)/2;b=t+side;r=l+side;}
    const X=x=>l+(x-xmin)/(xmax-xmin)*(r-l),Y=y=>b-(y-ymin)/(ymax-ymin)*(b-t);
    ctx.lineWidth=1;ctx.strokeStyle=colors.grid;ctx.fillStyle=colors.axis;
    for(let i=0;i<=xticks;i++){
      const f=i/xticks,x=l+(r-l)*f;ctx.beginPath();ctx.moveTo(x,t);ctx.lineTo(x,b);ctx.stroke();
      ctx.textAlign="center";ctx.textBaseline="top";ctx.fillText(xfmt(xmin+(xmax-xmin)*f),x,b+7);
    }
    for(let i=0;i<=yticks;i++){
      const f=i/yticks,y=b-(b-t)*f;ctx.beginPath();ctx.moveTo(l,y);ctx.lineTo(r,y);ctx.stroke();
      ctx.textAlign="right";ctx.textBaseline="middle";ctx.fillText(yfmt(ymin+(ymax-ymin)*f),l-7,y);
    }
    ctx.strokeStyle="#526b89";ctx.strokeRect(l+.5,t+.5,r-l,b-t);
    ctx.textAlign="center";ctx.textBaseline="bottom";ctx.fillStyle=colors.text;ctx.fillText(xlabel,(l+r)/2,h-6);
    if(ylabel){ctx.save();ctx.translate(13,(t+b)/2);ctx.rotate(-Math.PI/2);ctx.fillText(ylabel,0,0);ctx.restore();}
    return {...stage,X,Y,l,r,t,b};
  }
  function clip(plot,fn){
    if(!plot)return;const {ctx,l,r,t,b}=plot;ctx.save();ctx.beginPath();ctx.rect(l,t,r-l,b-t);ctx.clip();fn(ctx);ctx.restore();
  }
  function line(plot,points,color,width=1.7,dash=[]){
    if(!plot||points.length<2)return;
    clip(plot,ctx=>{ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);points.forEach((p,i)=>i?ctx.lineTo(plot.X(p[0]),plot.Y(p[1])):ctx.moveTo(plot.X(p[0]),plot.Y(p[1])));ctx.stroke();ctx.setLineDash([]);});
  }
  function stepLine(plot,points,color){
    if(!plot||!points.length)return;
    const path=[points[0]];
    for(let i=1;i<points.length;i++)path.push([points[i][0],points[i-1][1]],points[i]);
    line(plot,path,color,2);
  }
  function marker(plot,x){if(!plot)return;clip(plot,ctx=>{ctx.strokeStyle="#f8e1a9";ctx.lineWidth=1.5;ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(plot.X(x),plot.t);ctx.lineTo(plot.X(x),plot.b);ctx.stroke();ctx.setLineDash([]);});}

  let spin=null,spinTrace=[],spinAccept=null,isingTimer=null;
  function isingResetState(){spin=M.ising(32,seedOf("ising-seed"),$("ising-start").value==="ordered");spinTrace=[{step:0,m:M.spinObservables(spin,n("ising-field")).m}];spinAccept=null;drawIsing();}
  function drawIsing(){
    if(!spin)return;
    const obs=M.spinObservables(spin,n("ising-field"));
    val("ising-sweeps",spin.sweeps);val("ising-m",fixed(obs.m));val("ising-energy",fixed(obs.energy));val("ising-accept",spinAccept===null?"—":fixed(100*spinAccept,1)+"%");
    const g=canvas("ising-grid");
    if(g){
      const {ctx,w,h}=g, side=Math.min(w-28,h-36), l=(w-side)/2,t=(h-side)/2-2, cell=side/spin.n;
      for(let y=0;y<spin.n;y++)for(let x=0;x<spin.n;x++){
        ctx.fillStyle=spin.spins[y*spin.n+x]===1?colors.cyan:"#a28bec";ctx.fillRect(l+x*cell,t+y*cell,Math.max(1,cell-.65),Math.max(1,cell-.65));
      }
      ctx.fillStyle=colors.text;ctx.textAlign="center";ctx.textBaseline="top";ctx.fillText(spin.n+" × "+spin.n+" periodic grid",w/2,t+side+8);
    }
    const end=Math.max(20,spin.sweeps),start=Math.max(0,end-100);
    const chart=axes("ising-trace",{xmin:start,xmax:end,ymin:-1.05,ymax:1.05,xlabel:"Monte Carlo sweeps",ylabel:"m",xticks:4,yticks:4,xfmt:x=>String(Math.round(x))});
    line(chart,[[start,0],[end,0]],"#526075",1,[3,3]);
    line(chart,spinTrace.filter(x=>x.step>=start).map(x=>[x.step,x.m]),colors.cyan,2);
    if(chart&&spinTrace.length===1)clip(chart,ctx=>{ctx.fillStyle=colors.cyan;ctx.beginPath();ctx.arc(chart.X(0),chart.Y(obs.m),3,0,2*Math.PI);ctx.fill();});
  }
  function advanceIsing(steps=1){
    for(let i=0;i<steps;i++){spinAccept=M.sweep(spin,n("ising-temp"),n("ising-field"));spinTrace.push({step:spin.sweeps,m:M.spinObservables(spin,n("ising-field")).m});}
    if(spinTrace.length>160)spinTrace=spinTrace.slice(-160);drawIsing();
  }
  function stopIsing(){if(isingTimer!==null)clearInterval(isingTimer);isingTimer=null;$("ising-run").setAttribute("aria-pressed","false");val("ising-run","Run");$("ising-step").disabled=false;}
  $("ising-run").addEventListener("click",()=>{
    if(isingTimer!==null){stopIsing();return;}
    $("ising-run").setAttribute("aria-pressed","true");val("ising-run","Pause");$("ising-step").disabled=true;
    isingTimer=setInterval(()=>advanceIsing(2),100);
  });
  $("ising-step").addEventListener("click",()=>advanceIsing(1));
  $("ising-reset").addEventListener("click",()=>{stopIsing();resetControls("ising");isingResetState();});
  for(const id of ["ising-seed","ising-start"])$(id).addEventListener("change",()=>{stopIsing();isingResetState();});
  for(const id of ["ising-temp","ising-field"])$(id).addEventListener("input",()=>{formatControl(id);drawIsing();});

  let cloud=null,betti=null;
  function newCloud(){cloud=M.pointCloud($("topology-shape").value,seedOf("topology-seed"));betti=M.bettiCurve(cloud);drawTopology();}
  function drawTopology(){
    if(!cloud)return;
    const c=M.vrComplex(cloud,n("topology-eps"));
    val("topology-b0",c.beta0);val("topology-b1",c.beta1);val("topology-edges",c.edges.length);val("topology-triangles",c.triangles.length);
    const plot=axes("topology-cloud",{xmin:-1,xmax:1,ymin:-1,ymax:1,xlabel:"x (arb. units)",ylabel:"y (arb. units)",xticks:4,yticks:4,square:true});
    if(plot)clip(plot,ctx=>{
      ctx.fillStyle="#7598c41a";
      // Fill included faces; the complex is exact even when overlapping faces
      // in its planar visualization become visually indistinguishable.
      for(const tri of c.triangles){
        ctx.beginPath();tri.forEach((i,k)=>k?ctx.lineTo(plot.X(cloud[i][0]),plot.Y(cloud[i][1])):ctx.moveTo(plot.X(cloud[i][0]),plot.Y(cloud[i][1])));ctx.closePath();ctx.fill();
      }
      ctx.strokeStyle="#649ac6a3";ctx.lineWidth=1;ctx.beginPath();
      for(const [i,j] of c.edges){ctx.moveTo(plot.X(cloud[i][0]),plot.Y(cloud[i][1]));ctx.lineTo(plot.X(cloud[j][0]),plot.Y(cloud[j][1]));}
      ctx.stroke();ctx.fillStyle="#e8f5ff";
      for(const p of cloud){ctx.beginPath();ctx.arc(plot.X(p[0]),plot.Y(p[1]),3.4,0,2*Math.PI);ctx.fill();}
    });
    const ymax=Math.max(cloud.length,...betti.map(x=>x.beta1));
    const rate=axes("topology-curve",{xmin:0,xmax:1.8,ymin:0,ymax,xlabel:"Distance threshold ε",ylabel:"Betti number",xticks:6,yticks:6,yfmt:x=>String(Math.round(x))});
    stepLine(rate,betti.map(x=>[x.e,x.beta0]),colors.cyan);
    stepLine(rate,betti.map(x=>[x.e,x.beta1]),colors.violet);
    marker(rate,n("topology-eps"));
  }
  for(const id of ["topology-shape","topology-seed"])$(id).addEventListener("change",newCloud);
  $("topology-eps").addEventListener("input",()=>{formatControl("topology-eps");drawTopology();});
  $("topology-reset").addEventListener("click",()=>{resetControls("topology");newCloud();});

  let bif=null;
  function drawChaos(){
    const r=n("chaos-r"),x0=n("chaos-x0"),a=M.logisticOrbit(r,x0,100),b=M.logisticOrbit(r,x0+1e-6,100);
    const lambda=M.finiteLyapunov(r,x0);
    val("chaos-lyap",fixed(lambda,4));val("chaos-last",fixed(a[100],5));val("chaos-distance",Math.abs(a[100]-b[100]).toExponential(2));
    const orbit=axes("chaos-orbit",{xmin:0,xmax:100,ymin:0,ymax:1,xlabel:"Iteration n",ylabel:"xₙ",xfmt:v=>String(Math.round(v))});
    line(orbit,Array.from(a,(x,i)=>[i,x]),colors.cyan,1.4);
    line(orbit,Array.from(b,(x,i)=>[i,x]),colors.violet,1.4,[3,2]);
    if(!bif)bif=M.bifurcation();
    const diagram=axes("chaos-bifurcation",{xmin:2.5,xmax:4,ymin:0,ymax:1,xlabel:"Control parameter r",ylabel:"Asymptotic samples",xticks:3});
    if(diagram)clip(diagram,ctx=>{ctx.fillStyle="#9acefc60";for(const [r0,x] of bif)ctx.fillRect(diagram.X(r0),diagram.Y(x),1.25,1.25);});
    marker(diagram,r);
  }
  for(const id of ["chaos-r","chaos-x0"])$(id).addEventListener("input",()=>{formatControl(id);drawChaos();});
  $("chaos-reset").addEventListener("click",()=>{resetControls("chaos");drawChaos();});

  let mhdTimer=null;
  function drawMHD(){
    const B=n("mhd-b"),rho=n("mhd-rho"),A=n("mhd-amplitude"),k=n("mhd-k"),t=n("mhd-t");
    const data=M.alfven(B,rho,A,k,t);
    val("mhd-va",fixed(data.vA));val("mhd-omega",fixed(data.omega));val("mhd-mag",fixed(data.energyMag,5));val("mhd-kin",fixed(data.energyKin,5));
    const plot=axes("mhd-wave",{xmin:0,xmax:2*Math.PI,ymin:-.22,ymax:.22,xlabel:"x (normalized length)",ylabel:"Normalized perturbations",xticks:4,yticks:4,yfmt:x=>fixed(x,2),xfmt:(x)=>fixed(x,1)});
    if(plot)line(plot,[[0,0],[2*Math.PI,0]],"#526075",1,[3,3]);
    line(plot,data.samples.map(s=>[s.x,s.by/B]),colors.cyan,2.2);
    line(plot,data.samples.map(s=>[s.x,s.vy/data.vA]),colors.violet,1.7,[5,3]);
    const field=axes("mhd-field",{xmin:0,xmax:2*Math.PI,ymin:-1.5,ymax:1.5,xlabel:"x (normalized length)",ylabel:"y (3× displacement)",xticks:4,yticks:4});
    for(const offset of [-.8,-.4,0,.4,.8])line(field,data.samples.map(s=>[s.x,offset-3*A/k*Math.cos(k*s.x-data.omega*t)]),"#75cfffba",1.4);
  }
  function stopMHD(){if(mhdTimer!==null)clearInterval(mhdTimer);mhdTimer=null;$("mhd-run").setAttribute("aria-pressed","false");val("mhd-run","Animate");}
  $("mhd-run").addEventListener("click",()=>{
    if(mhdTimer!==null){stopMHD();return;}
    if(n("mhd-t")>=10)$("mhd-t").value="0";
    $("mhd-run").setAttribute("aria-pressed","true");val("mhd-run","Pause");
    mhdTimer=setInterval(()=>{const t=Math.min(10,n("mhd-t")+.05);$("mhd-t").value=fixed(t,2);formatControl("mhd-t");drawMHD();if(t>=10)stopMHD();},60);
  });
  for(const id of ["mhd-b","mhd-rho","mhd-amplitude","mhd-k","mhd-t"])$(id).addEventListener("input",()=>{if(id==="mhd-t")stopMHD();formatControl(id);drawMHD();});
  $("mhd-reset").addEventListener("click",()=>{stopMHD();resetControls("mhd");drawMHD();});

  function drawExo(){
    const k=n("exo-k"),b=n("exo-impact"),delay=n("exo-delay"),samples=M.transit(k,b),pairs=M.delayEmbedding(samples,delay);
    const low=Math.min(...samples.map(x=>x.flux));
    val("exo-depth",String(Math.round((1-low)*1e6)));val("exo-min",fixed(low,6));val("exo-type",b>=1+k?"No transit":b<=1-k?"Full crossing":"Grazing");val("exo-pairs",pairs.length);
    const ymin=1-1.12*k*k,ymax=1+.07*k*k,fmt=x=>fixed(x,k<.08?4:3);
    const curve=axes("exo-curve",{xmin:-1.6,xmax:1.6,ymin,ymax,xlabel:"Projected x / R★",ylabel:"Relative flux",xticks:4,yticks:4,yfmt:fmt});
    line(curve,samples.map(s=>[s.x,s.flux]),colors.cyan,2.2);
    const delayPlot=axes("exo-embedding",{xmin:ymin,xmax:ymax,ymin,ymax,xlabel:"Fᵢ",ylabel:"Fᵢ₊τ",xticks:3,yticks:4,xfmt:fmt,yfmt:fmt,square:true});
    if(delayPlot)clip(delayPlot,ctx=>{
      for(let i=1;i<pairs.length;i++){
        ctx.strokeStyle="hsl("+String(190+80*i/pairs.length)+" 80% 70%)";ctx.lineWidth=1.6;
        ctx.beginPath();ctx.moveTo(delayPlot.X(pairs[i-1][0]),delayPlot.Y(pairs[i-1][1]));ctx.lineTo(delayPlot.X(pairs[i][0]),delayPlot.Y(pairs[i][1]));ctx.stroke();
      }
      for(let i=0;i<pairs.length;i+=3){ctx.fillStyle="hsl("+String(190+80*i/pairs.length)+" 80% 75%)";ctx.beginPath();ctx.arc(delayPlot.X(pairs[i][0]),delayPlot.Y(pairs[i][1]),2,0,2*Math.PI);ctx.fill();}
    });
  }
  for(const id of ["exo-k","exo-impact","exo-delay"])$(id).addEventListener("input",()=>{formatControl(id);drawExo();});
  $("exo-reset").addEventListener("click",()=>{resetControls("exo");drawExo();});

  let active=null;
  const redraw={ising:drawIsing,topology:drawTopology,chaos:drawChaos,mhd:drawMHD,exoplanet:drawExo};
  function choose(id,scroll=false){
    if(!ids.includes(id))return;
    if(id!==active){stopIsing();stopMHD();}
    active=id;
    document.querySelectorAll("[data-lab-panel]").forEach(panel=>{panel.hidden=panel.id!==id;});
    document.querySelectorAll("[data-select-lab]").forEach(link=>{if(link.dataset.selectLab===id)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");});
    if(id==="ising"&&!spin)isingResetState();
    if(id==="topology"&&!cloud)newCloud();
    requestAnimationFrame(()=>{redraw[id]();if(scroll)$(id).scrollIntoView({block:"start"});});
  }
  window.addEventListener("hashchange",()=>{const id=fromHash(location.hash);if(id)choose(id,true);});
  document.addEventListener("visibilitychange",()=>{if(document.hidden){stopIsing();stopMHD();}});
  window.addEventListener("pagehide",()=>{stopIsing();stopMHD();});
  const prefersReduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)");
  if(prefersReduced&&prefersReduced.addEventListener)prefersReduced.addEventListener("change",e=>{if(e.matches){stopIsing();stopMHD();}});
  let resizeFrame=0;
  function resize(){if(!active)return;cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>redraw[active]());}
  window.addEventListener("resize",resize);
  if(window.ResizeObserver){const observer=new ResizeObserver(resize);document.querySelectorAll("[data-lab-panel]").forEach(panel=>observer.observe(panel));}
  controlIds.forEach(formatControl);
  const first=fromHash(location.hash);
  choose(first||"ising",Boolean(first));
})();
