/* Mini diagrams on the Playground hub are computed from the same numerical
 * kernels as the five full labs. They are static; no autoplay or animation. */
(function(){
  "use strict";
  const M=window.ScientificLabs;if(!M)return;
  const C="#6cd6ff", V="#c4a2fc", BG="#081522", G="#35516a";
  const canvases=Array.from(document.querySelectorAll("[data-lab-preview]"));
  if(!canvases.length)return;
  const state=M.ising(32,97);
  for(let i=0;i<90;i++)M.sweep(state,1.85);
  const points=M.pointCloud("circle",23),complex=M.vrComplex(points,.42),bif=M.bifurcation(2.5,4,180,230,34),
    wave=M.alfven(1,1,.14,2,0),transit=M.transit(.13,.25,121);
  for(const canvas of canvases){
    const ctx=canvas.getContext("2d");if(!ctx)continue;
    const w=canvas.width,h=canvas.height;
    ctx.fillStyle=BG;ctx.fillRect(0,0,w,h);
    function grid(){ctx.lineWidth=.6;ctx.strokeStyle=G;ctx.beginPath();for(let i=0;i<=8;i++){ctx.moveTo(i*w/8,0);ctx.lineTo(i*w/8,h);}for(let i=0;i<=4;i++){ctx.moveTo(0,i*h/4);ctx.lineTo(w,i*h/4);}ctx.stroke();}
    function line(data,X,Y,color,dash=[]){ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash(dash);ctx.beginPath();data.forEach((p,i)=>i?ctx.lineTo(X(p[0]),Y(p[1])):ctx.moveTo(X(p[0]),Y(p[1])));ctx.stroke();ctx.setLineDash([]);}
    if(canvas.dataset.labPreview==="ising"){
      const side=h-22,cell=side/state.n,x=(w-side)/2,y=(h-side)/2;
      grid();for(let i=0;i<state.spins.length;i++){ctx.fillStyle=state.spins[i]>0?C:V;ctx.fillRect(x+i%state.n*cell,y+((i/state.n)|0)*cell,cell-.4,cell-.4);}
    }else if(canvas.dataset.labPreview==="topology"){
      grid();const s=(h-20)/2,X=x=>w/2+s*x,Y=y=>h/2-s*y;
      ctx.fillStyle="#557fba30";for(const tri of complex.triangles){ctx.beginPath();tri.forEach((i,k)=>k?ctx.lineTo(X(points[i][0]),Y(points[i][1])):ctx.moveTo(X(points[i][0]),Y(points[i][1])));ctx.closePath();ctx.fill();}
      ctx.strokeStyle="#6ea6d1";ctx.lineWidth=1.2;ctx.beginPath();complex.edges.forEach(([i,j])=>{ctx.moveTo(X(points[i][0]),Y(points[i][1]));ctx.lineTo(X(points[j][0]),Y(points[j][1]));});ctx.stroke();
      ctx.fillStyle=C;for(const p of points){ctx.beginPath();ctx.arc(X(p[0]),Y(p[1]),2.7,0,Math.PI*2);ctx.fill();}
    }else if(canvas.dataset.labPreview==="chaos"){
      grid();ctx.fillStyle="#82ccff88";for(const [r,x] of bif)ctx.fillRect(20+(r-2.5)/1.5*(w-40),h-10-x*(h-20),1,1);
    }else if(canvas.dataset.labPreview==="mhd"){
      grid();const X=x=>15+x/(2*Math.PI)*(w-30),Y=y=>h/2-y/.18*(h-22)/2;
      line(wave.samples.map(s=>[s.x,s.by]),X,Y,C);line(wave.samples.map(s=>[s.x,s.vy]),X,Y,V,[5,3]);
    }else if(canvas.dataset.labPreview==="exoplanet"){
      grid();const X=x=>15+(x+1.6)/3.2*(w-30),Y=y=>12+(1-y)/(.13*.13)* (h-24);
      line(transit.map(s=>[s.x,s.flux]),X,Y,C);
    }
  }
})();
