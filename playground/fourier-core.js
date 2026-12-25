/* Pure, dependency-free Fourier geometry. Shared by the zoo and its laboratories.
   All coordinates use mathematical y-up convention. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.FourierZooMath=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const TAU=2*Math.PI,N=256,MAX_K=32;
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
  function sanitize(input){
    const points=[];
    for(const p of input){
      if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))throw new Error('Each point must be a finite x, y pair.');
      const q=points[points.length-1];
      if(!q||Math.hypot(p[0]-q[0],p[1]-q[1])>1e-8)points.push(p.slice());
    }
    if(points.length>1&&Math.hypot(points[0][0]-points.at(-1)[0],points[0][1]-points.at(-1)[1])<1e-8)points.pop();
    if(points.length<3)throw new Error('Add at least three distinct contour points.');
    return points;
  }
  function resample(input,n=N){
    const p=sanitize(input);const seg=p.map((a,j)=>{const b=p[(j+1)%p.length];return {a,b,len:Math.hypot(b[0]-a[0],b[1]-a[1])};});
    const total=seg.reduce((s,e)=>s+e.len,0);if(!Number.isFinite(total)||total<1e-6)throw new Error('The outline is too small.');
    let i=0,start=0;
    return Array.from({length:n},(_,j)=>{let d=j*total/n;while(i<seg.length-1&&d>=start+seg[i].len){start+=seg[i++].len;}const {a,b,len}=seg[i];const u=(d-start)/len;return [a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])];});
  }
  function elephant(t,k=5){
    let x=-60*Math.cos(t)+30*Math.sin(t),y=50*Math.sin(t);
    if(k>=2){x-=8*Math.sin(2*t);y+=18*Math.sin(2*t);}
    if(k>=3){x+=10*Math.sin(3*t);y-=12*Math.cos(3*t);}
    if(k>=5)y+=14*Math.cos(5*t);return [x,y];
  }
  function dft(points,max=Math.floor(points.length/2)){
    const n=points.length,lo=-Math.min(max,Math.floor(n/2)),hi=Math.min(max,Math.floor((n-1)/2));
    return Array.from({length:hi-lo+1},(_,i)=>{
      const k=i+lo;let re=0,im=0;
      for(let j=0;j<n;j++){const [x,y]=points[j],a=TAU*k*j/n,c=Math.cos(a),s=Math.sin(a);re+=x*c+y*s;im+=y*c-x*s;}
      re/=n;im/=n;
      return {k,re:Math.abs(re)<1e-10?0:re,im:Math.abs(im)<1e-10?0:im};
    });
  }
  const retained=(c,k)=>c.filter(p=>Math.abs(p.k)<=k);
  const mag=c=>Math.hypot(c.re,c.im);
  function pointAt(c,t){
    let x=0,y=0;for(const {k,re,im} of c){const a=k*t,s=Math.sin(a),co=Math.cos(a);x+=re*co-im*s;y+=re*s+im*co;}return [x,y];
  }
  function reconstruct(c,n=N){return Array.from({length:n},(_,j)=>pointAt(c,TAU*j/n));}
  function rms(a,b){if(a.length!==b.length)throw new Error('Point counts must match');return Math.sqrt(a.reduce((s,p,i)=>s+(p[0]-b[i][0])**2+(p[1]-b[i][1])**2,0)/a.length);}
  function error(c,k){return Math.sqrt(c.reduce((s,p)=>Math.abs(p.k)>k?s+p.re*p.re+p.im*p.im:s,0));}
  function energy(c,k){const a=c.filter(p=>p.k!==0),total=a.reduce((s,p)=>s+mag(p)**2,0);return total?100*a.reduce((s,p)=>Math.abs(p.k)<=k?s+mag(p)**2:s,0)/total:100;}
  function entropy(c){const e=c.filter(p=>p.k!==0).map(p=>mag(p)**2);const total=e.reduce((a,b)=>a+b,0);return total?e.reduce((s,p)=>p>0?s-p/total*Math.log2(p/total):s,0):0;}
  function signedArea(p){return p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0];},0)/2;}
  function perimeter(p){return p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+Math.hypot(a[0]-b[0],a[1]-b[1]);},0);}
  function normalize(p,scale=1){
    let x=0,y=0;for(const q of p){x+=q[0];y+=q[1];}x/=p.length;y/=p.length;
    const centered=p.map(q=>[q[0]-x,q[1]-y]);const s=Math.sqrt(centered.reduce((a,q)=>a+q[0]**2+q[1]**2,0)/p.length);
    if(s<1e-8)throw new Error('The contour has no extent.');return centered.map(q=>[q[0]*scale/s,q[1]*scale/s]);
  }
  function properCrossings(p){
    const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);const eps=1e-8;let count=0;
    const opposite=(a,b)=>(a>eps&&b< -eps)||(b>eps&&a< -eps);
    for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];for(let j=i+2;j<p.length;j++){
      if(i===0&&j===p.length-1)continue;const c=p[j],d=p[(j+1)%p.length];
      if(Math.max(a[0],b[0])<Math.min(c[0],d[0])||Math.max(c[0],d[0])<Math.min(a[0],b[0])||Math.max(a[1],b[1])<Math.min(c[1],d[1])||Math.max(c[1],d[1])<Math.min(a[1],b[1]))continue;
      if(opposite(orient(a,b,c),orient(a,b,d))&&opposite(orient(c,d,a),orient(c,d,b)))count++;
    }}return count;
  }
  // Proper rotations only. For each cyclic shift maximize Re(sum A conj(B) e^{-i theta}).
  // Reverse traversal when signed areas have opposite signs; then normalize centroid and RMS radius.
  function align(rawA,rawB){
    let a=normalize(resample(rawA)),b=normalize(resample(rawB));
    let reversed=signedArea(a)*signedArea(b)<0;if(reversed)b=b.slice().reverse();
    let best={score:-Infinity,shift:0,angle:0};
    for(let shift=0;shift<a.length;shift++){
      let re=0,im=0;for(let j=0;j<a.length;j++){const [x,y]=a[j],[u,v]=b[(j+shift)%a.length];re+=x*u+y*v;im+=y*u-x*v;}
      const score=Math.hypot(re,im);
      if(score>best.score){best={score,shift,angle:Math.atan2(im,re)};}
    }
    const cs=Math.cos(best.angle),sn=Math.sin(best.angle);
    b=a.map((_,i)=>{const [x,y]=b[(i+best.shift)%b.length];return [x*cs-y*sn,x*sn+y*cs];});
    return {a,b,shift:best.shift,angle:best.angle,reversed,distance:rms(a,b)};
  }
  function mixCoefficients(a,b,t){if(a.length!==b.length||a.some((p,i)=>p.k!==b[i].k))throw new Error('Coefficient frequencies must match.');return a.map((p,i)=>({k:p.k,re:(1-t)*p.re+t*b[i].re,im:(1-t)*p.im+t*b[i].im}));}
  function displaced(name,x,y,t){
    switch(name){
      case 'elephant':return [x,y+t*25*smooth((x-35)/50)];
      case 'owl':return [x,y+t*28*smooth((Math.abs(x)-45)/45)*smooth((45-y)/30)];
      case 'fox':return [x,y+t*22*smooth((-x-35)/65)];
      case 'whale':return [x,y+t*18*smooth((x-45)/55)];
      case 'butterfly':return [x+t*16*Math.sign(x)*smooth((Math.abs(x)-10)/75),y];
      case 'jellyfish':return [x+t*.12*x*smooth((y+8)/60),y+t*(12*smooth((y+8)/60)+10*smooth((-y-10)/55)*Math.cos(x/30))];
      case 'octopus':return [x+t*12*Math.sin(y/23)*smooth((30-y)/85),y+t*12*Math.sin(x/32)*smooth((30-y)/85)];
      case 'seahorse':return [x+t*16*smooth((-y-8)/65),y+t*7*Math.cos(x/18)*smooth((-y-8)/65)];
      default:return [x,y];
    }
  }
  function deform(name,p,t){return p.map(([x,y])=>displaced(name,x,y,t));}
  function customDeform(p,region,t){return p.map(([x,y])=>{const ux=region==='left'?-x:region==='right'?x:region==='top'?y:-y;const w=22*smooth((ux-10)/65);return (region==='left'||region==='right')?[x,y+w*t]:[x+w*t,y];});}
  function model(entry){
    const reference=entry.key==='elephant'?Array.from({length:N},(_,j)=>elephant(TAU*j/N)):resample(entry.landmarks);
    const coefficients=dft(reference);
    return {...entry,reference,coefficients,curve:k=>entry.key==='elephant'?Array.from({length:N},(_,j)=>elephant(TAU*j/N,k)):reconstruct(retained(coefficients,k))};
  }

  // H0 Vietoris–Rips persistence for the Euclidean sampled point cloud:
  // finite merge thresholds are the edge lengths of a minimum spanning tree.
  function h0Deaths(points){
    const n=points.length;if(!n)return [];
    const best=new Float64Array(n);best.fill(Infinity);best[0]=0;
    const used=new Uint8Array(n),deaths=[];
    for(let j=0;j<n;j++){
      let i=-1;for(let q=0;q<n;q++)if(!used[q]&&(i<0||best[q]<best[i]))i=q;
      used[i]=1;if(j>0)deaths.push(Math.sqrt(best[i]));
      for(let q=0;q<n;q++)if(!used[q]){const a=points[i],b=points[q],d=(a[0]-b[0])**2+(a[1]-b[1])**2;if(d<best[q])best[q]=d;}
    }
    return deaths.sort((a,b)=>a-b);
  }
  // Dual PCA via the symmetric Gram matrix, diagonalized by Jacobi rotations.
  // Rows are samples; columns are real-valued descriptors.
  function pca2(rows){
    const n=rows.length,p=rows[0].length,mu=Array.from({length:p},(_,j)=>rows.reduce((s,r)=>s+r[j],0)/n);
    const x=rows.map(r=>r.map((v,j)=>v-mu[j]));
    const A=x.map(a=>x.map(b=>a.reduce((s,v,j)=>s+v*b[j],0)/Math.max(1,n-1)));
    const V=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)));
    for(let iter=0;iter<100*n*n;iter++){
      let p=0,q=1,max=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.abs(A[i][j])>max){max=Math.abs(A[i][j]);p=i;q=j;}
      if(max<1e-12)break;
      const theta=.5*Math.atan2(2*A[p][q],A[q][q]-A[p][p]),c=Math.cos(theta),s=Math.sin(theta),app=A[p][p],aqq=A[q][q],apq=A[p][q];
      for(let k=0;k<n;k++)if(k!==p&&k!==q){const u=A[k][p],v=A[k][q];A[k][p]=A[p][k]=c*u-s*v;A[k][q]=A[q][k]=s*u+c*v;}
      A[p][p]=c*c*app-2*s*c*apq+s*s*aqq;A[q][q]=s*s*app+2*s*c*apq+c*c*aqq;A[p][q]=A[q][p]=0;
      for(let k=0;k<n;k++){const u=V[k][p],v=V[k][q];V[k][p]=c*u-s*v;V[k][q]=s*u+c*v;}
    }
    const ordered=Array.from({length:n},(_,i)=>({i,value:Math.max(0,A[i][i])})).sort((a,b)=>b.value-a.value);
    const total=ordered.reduce((s,a)=>s+a.value,0);
    const scores=rows.map((_,i)=>ordered.slice(0,2).map(a=>V[i][a.i]*Math.sqrt(a.value*Math.max(1,n-1))));
    return {scores,variance:ordered.slice(0,2).map(a=>total?a.value/total:0)};
  }
  return {h0Deaths,pca2,TAU,N,MAX_K,clamp,smooth,sanitize,resample,elephant,dft,retained,mag,pointAt,reconstruct,rms,error,energy,entropy,signedArea,perimeter,normalize,properCrossings,align,mixCoefficients,displaced,deform,customDeform,model};
});
