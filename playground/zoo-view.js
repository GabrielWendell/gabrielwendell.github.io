(function(root){
  'use strict';
  const M=root.FourierZooMath;
  const BG='#091421',GRID='#1b3043',TEXT='#b8c9db',MUTED='#6c879f',ACCENT='#a6daf7';
  function prepare(canvas){
    const r=canvas.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height),d=Math.min(2,window.devicePixelRatio||1);
    const bw=Math.round(w*d),bh=Math.round(h*d);
    if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh;}
    const ctx=canvas.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);ctx.fillStyle=BG;ctx.fillRect(0,0,w,h);return {ctx,w,h};
  }
  function transform(w,h,extent=122){const scale=Math.min(w,h)*.47/extent;return {scale,X:x=>w/2+x*scale,Y:y=>h/2-y*scale};}
  function trace(ctx,p,T,close=true){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(T.X(x),T.Y(y)):ctx.moveTo(T.X(x),T.Y(y)));if(close&&p.length)ctx.closePath();}
  function grid(ctx,w,h,T,extent=122,axes=false){
    ctx.lineWidth=.7;ctx.strokeStyle=GRID;
    for(let x=-200;x<=200;x+=25){ctx.beginPath();ctx.moveTo(T.X(x),0);ctx.lineTo(T.X(x),h);ctx.stroke();}
    for(let y=-200;y<=200;y+=25){ctx.beginPath();ctx.moveTo(0,T.Y(y));ctx.lineTo(w,T.Y(y));ctx.stroke();}
    if(axes){ctx.strokeStyle='#41566b';ctx.beginPath();ctx.moveTo(T.X(0),0);ctx.lineTo(T.X(0),h);ctx.moveTo(0,T.Y(0));ctx.lineTo(w,T.Y(0));ctx.stroke();}
  }
  function details(g,T,key,phase){
    const P=(x,y)=>M.displaced(key,x,y,phase);
    function dot(x,y,r,color){const q=P(x,y);g.beginPath();g.arc(T.X(q[0]),T.Y(q[1]),Math.max(.9,r*T.scale),0,M.TAU);g.fillStyle=color;g.fill();}
    function line(p,color,width=1.4){trace(g,p.map(x=>P(...x)),T,false);g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke();}
    if(key==='elephant')dot(20,28,4,'#15273b');
    if(key==='owl'){for(const x of [-25,25]){dot(x,30,17,'#f4eaff');dot(x,30,7,'#251937');dot(x+2,32,2,'#fff');}trace(g,[[-8,11],[8,11],[0,-5]],T);g.fillStyle='#f5ba60';g.fill();}
    if(key==='fox'){dot(75,35,4.1,'#36231e');dot(101,35,3.4,'#36231e');}
    if(key==='whale'){dot(-64,15,3.8,'#092e3a');line([[-87,-3],[-66,-10],[-51,-7]],'#0d4650');}
    if(key==='butterfly'){line([[0,-59],[0,40],[0,51]],'#382b2c',Math.max(2,T.scale*5));line([[0,42],[-13,62],[-22,69]],'#ffe8bc');line([[0,42],[13,62],[22,69]],'#ffe8bc');}
    if(key==='jellyfish'){line([[-64,24],[-35,38],[0,43],[35,38],[64,24]],'#fbdaff',1.4);}
    if(key==='octopus'){for(const x of [-19,19]){dot(x,36,7,'#ffe9ee');dot(x,35,3.5,'#643345');}}
    if(key==='seahorse'){dot(18,66,4.5,'#163c39');line([[-8,24],[4,11],[15,-3]],'#356f61');}
  }
  function animal(canvas,m,base,options={}){
    const {ctx:g,w,h}=prepare(canvas),T=transform(w,h,options.extent||122),phase=options.phase||0;
    if(options.grid!==false)grid(g,w,h,T,122,!!options.axes);
    const p=options.points||M.deform(m.key,base,phase);
    if(options.reference){trace(g,m.reference,T);g.setLineDash([4,4]);g.strokeStyle='#a9bbca';g.lineWidth=1.15;g.globalAlpha=.75;g.stroke();g.globalAlpha=1;g.setLineDash([]);}
    if(p.length){trace(g,p,T);g.fillStyle=m.color||'#83d6e5';g.globalAlpha=.65;g.fill();g.globalAlpha=1;g.strokeStyle=m.color||'#9bebf2';g.lineWidth=options.small?1.35:2;g.lineJoin='round';g.stroke();}
    if(options.details&&options.k>=(m.key==='elephant'?3:6))details(g,T,m.key,phase);
    if(options.epicycles){
      const c=M.retained(m.coefficients,options.k),q=c.find(p=>p.k===0)||{re:0,im:0};let x=q.re,y=q.im;
      const terms=c.filter(p=>p.k!==0&&M.mag(p)>1e-8).sort((a,b)=>M.mag(b)-M.mag(a));
      const t=options.traceTime||0;
      for(const a of terms){let r=M.mag(a),nx=x+a.re*Math.cos(a.k*t)-a.im*Math.sin(a.k*t),ny=y+a.re*Math.sin(a.k*t)+a.im*Math.cos(a.k*t);
        if(r*T.scale>=.8){g.beginPath();g.arc(T.X(x),T.Y(y),r*T.scale,0,M.TAU);g.strokeStyle='#d9e4f1';g.globalAlpha=.35;g.lineWidth=.8;g.stroke();g.globalAlpha=1;}
        trace(g,[[x,y],[nx,ny]],T,false);g.strokeStyle='#f2cc76';g.lineWidth=1.4;g.stroke();x=nx;y=ny;
      }
      g.beginPath();g.arc(T.X(x),T.Y(y),4,0,M.TAU);g.fillStyle='#fff1b3';g.fill();
    }
    return T;
  }
  function chartAxes(g,w,h,xticks,yticks,xFn,yFn,xlabel,ylabel){
    g.font='11px system-ui';g.textAlign='right';g.textBaseline='middle';
    for(const [v,l] of yticks){const y=yFn(v);g.strokeStyle=GRID;g.lineWidth=1;g.beginPath();g.moveTo(44,y);g.lineTo(w-13,y);g.stroke();g.fillStyle=TEXT;g.fillText(l,39,y);}
    g.textAlign='center';g.textBaseline='top';
    for(const [v,l] of xticks){const x=xFn(v);g.fillStyle=TEXT;g.fillText(l,x,h-31);}
    g.fillStyle=MUTED;g.fillText(xlabel,(44+w-13)/2,h-15);g.save();g.translate(11,h/2);g.rotate(-Math.PI/2);g.textAlign='center';g.fillText(ylabel,0,0);g.restore();
  }
  function spectrum(canvas,c,k,maxK){
    const {ctx:g,w,h}=prepare(canvas),shown=c.filter(p=>Math.abs(p.k)<=maxK),max=Math.max(1,...shown.map(M.mag)),top=12,bottom=h-37;
    const X=v=>44+(v+maxK+.5)/(2*maxK+1)*(w-57),Y=v=>bottom-v/max*(bottom-top),bar=Math.max(1,(w-57)/(2*maxK+1)*.78);
    const ticks=[-maxK,0,maxK].map(v=>[v,String(v)]);
    chartAxes(g,w,h,ticks,[0,max/2,max].map(v=>[v,v.toFixed(v>=10?0:1)]),X,Y,'Signed frequency k','|Ck|');
    for(const p of shown){const value=M.mag(p);g.fillStyle=Math.abs(p.k)<=k?ACCENT:'#405368';g.fillRect(X(p.k)-bar/2,Y(value),bar,Math.max(0,bottom-Y(value)));}
  }
  function errors(canvas,c,k,maxK){
    const {ctx:g,w,h}=prepare(canvas),data=Array.from({length:maxK},(_,i)=>M.error(c,i+1));const max=Math.max(.00001,...data),top=12,bottom=h-37;
    const X=v=>44+(v-1)/Math.max(1,maxK-1)*(w-57),Y=v=>bottom-v/max*(bottom-top);
    chartAxes(g,w,h,[[1,'1'],[Math.round((maxK+1)/2),String(Math.round((maxK+1)/2))],[maxK,String(maxK)]],[0,max/2,max].map(v=>[v,v.toFixed(v>=10?0:2)]),X,Y,'Cutoff K','RMS error');
    g.beginPath();data.forEach((v,i)=>i?g.lineTo(X(i+1),Y(v)):g.moveTo(X(i+1),Y(v)));g.strokeStyle='#bba8f5';g.lineWidth=2.4;g.stroke();
    g.beginPath();g.arc(X(k),Y(data[k-1]),4,0,M.TAU);g.fillStyle='#f6cf83';g.fill();
  }
  function empty(canvas,message='Draw a closed outline to begin.'){
    const {ctx:g,w,h}=prepare(canvas),T=transform(w,h);grid(g,w,h,T,122,true);g.fillStyle=TEXT;g.font='14px system-ui';g.textAlign='center';g.fillText(message,w/2,h/2);
  }
  function raw(canvas,points){
    const {ctx:g,w,h}=prepare(canvas),T=transform(w,h);grid(g,w,h,T,122,true);
    if(points.length){trace(g,points,T,false);g.strokeStyle='#a6daf7';g.lineWidth=2;g.stroke();g.beginPath();g.arc(T.X(points[0][0]),T.Y(points[0][1]),3,0,M.TAU);g.fillStyle='#f4cc7f';g.fill();}
  }
  function eventPoint(canvas,event){const r=canvas.getBoundingClientRect(),T=transform(r.width,r.height);return [(event.clientX-r.left-r.width/2)/T.scale,(r.height/2-event.clientY+r.top)/T.scale];}

  function h0(canvas,deaths,epsilon){
    const {ctx:g,w,h}=prepare(canvas),longest=deaths.slice(-12).reverse(),max=Math.max(.01,deaths.at(-1)||0)*1.1,left=48,right=w-16,top=16,bottom=h-35;
    const X=v=>left+v/max*(right-left);g.font='11px system-ui';g.textAlign='center';g.textBaseline='top';
    for(let i=0;i<=4;i++){const v=i*max/4,x=X(v);g.strokeStyle=GRID;g.beginPath();g.moveTo(x,top);g.lineTo(x,bottom);g.stroke();g.fillStyle=TEXT;g.fillText(v.toFixed(max<2?2:1),x,bottom+5);}
    const step=(bottom-top)/(longest.length+1);g.strokeStyle='#f4ce81';g.lineWidth=2;g.beginPath();g.moveTo(left,top+step*.5);g.lineTo(right,top+step*.5);g.stroke();g.fillStyle=TEXT;g.textAlign='right';g.fillText('∞',left-8,top+step*.5-5);
    longest.forEach((v,i)=>{const y=top+step*(i+1.5);g.strokeStyle='#a6daf7';g.lineWidth=Math.max(1.2,Math.min(3,step*.4));g.beginPath();g.moveTo(left,y);g.lineTo(X(v),y);g.stroke();});
    g.strokeStyle='#eab9f6';g.lineWidth=1.6;g.setLineDash([4,3]);g.beginPath();g.moveTo(X(Math.min(epsilon,max)),top);g.lineTo(X(Math.min(epsilon,max)),bottom);g.stroke();g.setLineDash([]);
    g.fillStyle=MUTED;g.textAlign='center';g.fillText('Distance threshold ε',(left+right)/2,h-16);
  }
  function atlas(canvas,points,variance,selected){
    const {ctx:g,w,h}=prepare(canvas),padX=47,padY=30,minX=Math.min(0,...points.map(p=>p.x)),maxX=Math.max(0,...points.map(p=>p.x)),minY=Math.min(0,...points.map(p=>p.y)),maxY=Math.max(0,...points.map(p=>p.y));
    const dx=Math.max(.01,maxX-minX),dy=Math.max(.01,maxY-minY),X=x=>padX+(x-minX+.14*dx)/(1.28*dx)*(w-2*padX),Y=y=>h-padY-(y-minY+.14*dy)/(1.28*dy)*(h-2*padY);
    g.strokeStyle=GRID;g.lineWidth=1;for(let i=0;i<=4;i++){const x=padX+i*(w-2*padX)/4,y=padY+i*(h-2*padY)/4;g.beginPath();g.moveTo(x,padY);g.lineTo(x,h-padY);g.moveTo(padX,y);g.lineTo(w-padX,y);g.stroke();}
    g.strokeStyle='#40576d';g.beginPath();g.moveTo(X(0),padY);g.lineTo(X(0),h-padY);g.moveTo(padX,Y(0));g.lineTo(w-padX,Y(0));g.stroke();
    g.font='11px system-ui';g.textAlign='center';g.fillStyle=TEXT;g.fillText('PC1 · '+(variance[0]*100).toFixed(1)+'%',w/2,h-8);g.save();g.translate(13,h/2);g.rotate(-Math.PI/2);g.fillText('PC2 · '+(variance[1]*100).toFixed(1)+'%',0,0);g.restore();
    const hits=points.map(p=>({...p,px:X(p.x),py:Y(p.y)}));const used=[];
    for(const p of hits){g.beginPath();g.arc(p.px,p.py,p.key===selected?7:5,0,M.TAU);g.fillStyle=p.color;g.fill();if(p.key===selected){g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke();}
      const label=w<430?p.id.slice(-3):p.name,tw=label.length*6.2;
      const candidates=[[9,-10],[9,16],[-tw-9,-10],[-tw-9,16],[7,-24],[-tw-7,-24]];
      let chosen=candidates.find(([dx,dy])=>{const x=p.px+dx,y=p.py+dy;return x>26&&x+tw<w-3&&y>13&&y<h-24&&!used.some(r=>x<r.x+r.w&&x+tw>r.x&&y-10<r.y+12&&y>r.y);})||[9,-10];
      const lx=p.px+chosen[0],ly=p.py+chosen[1];used.push({x:lx,y:ly-10,w:tw});g.fillStyle='#d3e2ef';g.textAlign='left';g.fillText(label,lx,ly);
    }return hits;
  }
  root.FourierZooView={animal,spectrum,errors,empty,raw,eventPoint,h0,atlas};
})(globalThis);
