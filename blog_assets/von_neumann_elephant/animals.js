(() => {
'use strict';
const TAU=2*Math.PI,N=256;
const landmarks={"owl":[[0,56],[20,59],[39,75],[41,48],[52,33],[56,17],[75,4],[91,-26],[76,-19],[80,-38],[60,-27],[65,-48],[42,-39],[30,-62],[13,-68],[6,-61],[0,-72],[-6,-61],[-13,-68],[-30,-62],[-42,-39],[-65,-48],[-60,-27],[-80,-38],[-76,-19],[-91,-26],[-75,4],[-56,17],[-52,33],[-41,48],[-39,75],[-20,59]],"fox":[[-26,10],[-51,25],[-72,55],[-91,60],[-105,48],[-104,25],[-91,5],[-69,-5],[-49,-10],[-29,-14],[-29,-39],[-13,-40],[-9,-16],[24,-13],[37,-13],[41,-40],[55,-40],[54,-6],[69,5],[76,21],[96,25],[105,35],[87,42],[75,52],[64,76],[53,54],[38,69],[37,42],[23,25],[1,18]],"whale":[[-88,10],[-84,30],[-66,47],[-40,54],[-10,50],[20,40],[45,26],[67,14],[75,32],[101,49],[95,25],[81,8],[99,-9],[107,-25],[88,-25],[69,-14],[54,-3],[29,-13],[6,-24],[2,-47],[-12,-57],[-18,-46],[-18,-27],[-42,-30],[-66,-25],[-85,-12],[-91,0]]};
const colors={elephant:['#688bb3','#b5d6f5'],owl:['#a78bfa','#ead8ff'],fox:['#df813d','#ffcb8a'],whale:['#159fa9','#8dece8']};
function resample(points,n=N){
  const segments=points.map((p,i)=>{const q=points[(i+1)%points.length];return {p,q,len:Math.hypot(q[0]-p[0],q[1]-p[1])};});
  const total=segments.reduce((s,a)=>s+a.len,0);let i=0,start=0;
  return Array.from({length:n},(_,j)=>{const s=j*total/n;while(i<segments.length-1&&s>=start+segments[i].len){start+=segments[i++].len;}const {p,q,len}=segments[i];const u=(s-start)/len;return[p[0]+u*(q[0]-p[0]),p[1]+u*(q[1]-p[1])];});
}
function coeffs(points,max=24){
  return Array.from({length:2*max+1},(_,index)=>{
    const k=index-max;let re=0,im=0;
    for(let j=0;j<points.length;j++){const [x,y]=points[j],a=TAU*k*j/points.length;re+=x*Math.cos(a)+y*Math.sin(a);im+=y*Math.cos(a)-x*Math.sin(a);}
    return {k,re:re/points.length,im:im/points.length};
  });
}
function elephant(t,k=5){
  let x=-60*Math.cos(t)+30*Math.sin(t),y=50*Math.sin(t);
  if(k>=2){x-=8*Math.sin(2*t);y+=18*Math.sin(2*t);}
  if(k>=3){x+=10*Math.sin(3*t);y-=12*Math.cos(3*t);}
  if(k>=5)y+=14*Math.cos(5*t);
  return[x,y];
}
const references={elephant:Array.from({length:N},(_,j)=>elephant(TAU*j/N))};
const spectrum={};
for(const name of Object.keys(landmarks)){references[name]=resample(landmarks[name]);spectrum[name]=coeffs(references[name]);}
function reconstruct(name,k,n=N){
  if(name==='elephant')return Array.from({length:n},(_,j)=>elephant(TAU*j/n,k));
  const c=spectrum[name].filter(a=>Math.abs(a.k)<=k);
  return Array.from({length:n},(_,j)=>{
    let x=0,y=0,t=TAU*j/n;
    for(const {k,re,im} of c){const a=k*t;x+=re*Math.cos(a)-im*Math.sin(a);y+=re*Math.sin(a)+im*Math.cos(a);}
    return[x,y];
  });
}
function smooth(u){u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);}
function weight(name,x,y){
  if(name==='elephant')return 25*smooth((x-35)/50);
  if(name==='owl')return 28*smooth((Math.abs(x)-45)/45)*smooth((45-y)/30);
  if(name==='fox')return 22*smooth((-x-35)/65);
  return 18*smooth((x-45)/55);
}
function deform(name,points,motion){return points.map(([x,y])=>[x,y+motion*weight(name,x,y)]);}
function rms(a,b){let s=0;for(let j=0;j<a.length;j++)s+=(a[j][0]-b[j][0])**2+(a[j][1]-b[j][1])**2;return Math.sqrt(s/a.length);}
function prepare(canvas){
 const r=canvas.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height),dpr=Math.min(2,window.devicePixelRatio||1);
 const bw=Math.round(w*dpr),bh=Math.round(h*dpr);if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh;}
 const g=canvas.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);g.fillStyle='#0a1422';g.fillRect(0,0,w,h);return {g,w,h};
}
function drawAnimal(canvas,name,base,motion,showRef,details,k){
  const {g,w,h}=prepare(canvas),scale=Math.min(w/254,h/205),X=x=>w/2+scale*x,Y=y=>h/2-scale*y;
  function path(points,closed=true){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));if(closed)g.closePath();}
  function disc(x,y,r,fill){g.beginPath();g.arc(X(x),Y(y),r*scale,0,TAU);g.fillStyle=fill;g.fill();}
  function stroke(points,color,width){path(points,false);g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.stroke();}
  g.strokeStyle='#1d3045';g.lineWidth=.6;for(let x=-100;x<=100;x+=25){g.beginPath();g.moveTo(X(x),Y(-90));g.lineTo(X(x),Y(90));g.stroke();}for(let y=-75;y<=75;y+=25){g.beginPath();g.moveTo(X(-120),Y(y));g.lineTo(X(120),Y(y));g.stroke();}
  const points=deform(name,base,motion),[fill,edge]=colors[name];path(points);g.globalAlpha=.88;g.fillStyle=fill;g.fill();g.globalAlpha=1;g.strokeStyle=edge;g.lineWidth=2;g.lineJoin='round';g.stroke();
  if(showRef){path(references[name]);g.setLineDash([5,4]);g.strokeStyle='#e2e8f0';g.globalAlpha=.62;g.lineWidth=1.1;g.stroke();g.setLineDash([]);g.globalAlpha=1;}
  // Features are independent decorations, hidden at low cutoff to avoid misleading detached marks.
  if(!details||k<(name==='elephant'?3:6))return;
  if(name==='elephant'){disc(20,28,4,'#142536');}
  if(name==='owl'){for(const x of [-25,25]){disc(x,30,17,'#f3eaff');disc(x,30,7,'#22183b');disc(x+2,32,2.1,'#fff');}path([[-8,11],[8,11],[0,-5]]);g.fillStyle='#f7b85a';g.fill();}
  if(name==='fox'){disc(75,35,4.1,'#301f20');disc(101,35,3.6,'#301f20');}
  if(name==='whale'){disc(-64,15,3.8,'#072d37');stroke([[-87,-3],[-66,-10],[-51,-7]],'#073a46',1.6);}
}
const hero=document.getElementById('hero-elephant');
if(hero){
  let playing=false,start=0,frame=0,phase=0;const btn=document.getElementById('hero-toggle'),base=references.elephant;
  const render=()=>drawAnimal(hero,'elephant',base,phase,false,true,5);
  const tick=time=>{if(!playing)return;phase=Math.sin(2.6*(time-start)/1000);render();frame=requestAnimationFrame(tick);};
  btn.addEventListener('click',()=>{playing=!playing;btn.textContent=playing?'Pause trunk':'Animate trunk';btn.setAttribute('aria-pressed',String(playing));if(playing){start=performance.now()-Math.asin(Math.max(-1,Math.min(1,phase)))*1000/2.6;frame=requestAnimationFrame(tick);}else cancelAnimationFrame(frame);});
  new ResizeObserver(render).observe(hero);render();
}
const zoo=document.querySelector('.zoo-panel');
if(zoo){
 const cards=[...zoo.querySelectorAll('.animal-card')].map(el=>{
   const name=el.dataset.animal,input=el.querySelector('input'),canvas=el.querySelector('canvas'),out=el.querySelector('output'),metric=el.querySelector('.animal-metric');
   const card={name,input,canvas,out,metric,k:+input.value,base:null};
   function update(){card.k=+input.value;card.base=reconstruct(name,card.k);out.value=card.k;const error=rms(card.base,references[name]);const terms=name==='elephant'?[0,3,5,7,7,8][card.k]:4*card.k+2;metric.textContent=(name==='elephant'?terms+' nonzero real terms':terms+' real components (max.)')+' · RMS '+(error<.005?'0.00':error.toFixed(2));}
   card.update=update;update();return card;
 });
 const amp=document.getElementById('amplitude'),ampOut=document.getElementById('amplitude-value'),ref=document.getElementById('show-reference'),details=document.getElementById('show-details'),play=document.getElementById('zoo-play');
 let playing=false,frame=0,elapsed=0,last=0;
 function render(){const motion=+amp.value/100*Math.sin(2.6*elapsed/1000);ampOut.value=amp.value+'%';for(const c of cards)drawAnimal(c.canvas,c.name,c.base,motion,ref.checked,details.checked,c.k);}
 function tick(now){if(!playing)return;elapsed+=Math.min(50,now-last);last=now;render();frame=requestAnimationFrame(tick);}
 function setPlaying(on){playing=on;cancelAnimationFrame(frame);play.textContent=on?'Pause animals':'Play animals';play.setAttribute('aria-pressed',String(on));if(on){last=performance.now();frame=requestAnimationFrame(tick);}}
 for(const c of cards){c.input.addEventListener('input',()=>{c.update();render();});new ResizeObserver(()=>drawAnimal(c.canvas,c.name,c.base,+amp.value/100*Math.sin(2.6*elapsed/1000),ref.checked,details.checked,c.k)).observe(c.canvas);}
 for(const control of [amp,ref,details])control.addEventListener('input',render);
 play.addEventListener('click',()=>setPlaying(!playing));
 document.getElementById('zoo-reset').addEventListener('click',()=>{setPlaying(false);elapsed=0;amp.value='100';ref.checked=true;details.checked=true;for(const c of cards){c.input.value=c.input.defaultValue;c.update();}render();});
 render(); // motion requires a deliberate click, including for reduced-motion users
}
})();


