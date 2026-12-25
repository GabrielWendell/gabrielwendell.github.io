(function(){
'use strict';
const M=window.FourierZooMath,V=window.FourierZooView,data=window.FourierZooData;
if(!M||!V||!data)return;
const $=id=>document.getElementById(id), models=new Map(data.map(x=>[x.key,M.model(x)])), list=[...models.values()];
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const cleanNumber=n=>Math.abs(n)<1e-9?'0.000':n.toFixed(3);
const text=(id,value)=>{$(id).textContent=value;};
const out=(id,value)=>{$(id).value=String(value);};
const listen=(id,event,fn)=>$(id).addEventListener(event,fn);
const safeFile=s=>s.toLowerCase().replace(/[^a-z0-9_-]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'creature';
function download(filename,content,type){
  const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportData(name,coeff,k,extra={}){
  return {format:'fourier-zoo-v1',name,parameterization:'z(t) = sum C_k exp(i k t), t in [0, 2*pi); x = Re(z), y = Im(z)',sampleCount:M.N,cutoff:k,coefficients:M.retained(coeff,k),...extra};
}
function exportJSON(name,coeff,k,extra){download(safeFile(name)+'.json',JSON.stringify(exportData(name,coeff,k,extra),null,2),'application/json');}
function exportPython(name,coeff,k,options={}){
  const c=M.retained(coeff,k),key=options.key||'custom',region=options.region||'right',amplitude=options.amplitude??1,speed=options.speed??1;
  const header='# Fourier Zoo: '+name.replace(/[\r\n]/g,' ')+'\n# Install numpy and matplotlib. Use --animate to run the deformation.\nimport sys\nimport numpy as np\nimport matplotlib.pyplot as plt\nfrom matplotlib.animation import FuncAnimation\n\nk = np.array('+JSON.stringify(c.map(x=>x.k))+')\nC = np.array('+JSON.stringify(c.map(x=>x.re))+') + 1j*np.array('+JSON.stringify(c.map(x=>x.im))+')\nt = np.linspace(0, 2*np.pi, 1000, endpoint=True)\nz = np.exp(1j*t[:,None]*k[None,:]) @ C\nx, y = z.real, z.imag\nKEY = '+JSON.stringify(key)+'\nREGION = '+JSON.stringify(region)+'\nAMPLITUDE = '+amplitude+'\nOMEGA = '+(2.6*speed)+'\n';
  const body=`
def smooth(u):
    u = np.clip(u, 0, 1)
    return u*u*(3-2*u)

def deform(x, y, phase):
    if KEY == "elephant":
        return x, y+phase*25*smooth((x-35)/50)
    if KEY == "owl":
        return x, y+phase*28*smooth((np.abs(x)-45)/45)*smooth((45-y)/30)
    if KEY == "fox":
        return x, y+phase*22*smooth((-x-35)/65)
    if KEY == "whale":
        return x, y+phase*18*smooth((x-45)/55)
    if KEY == "butterfly":
        return x+phase*16*np.sign(x)*smooth((np.abs(x)-10)/75), y
    if KEY == "jellyfish":
        return x*(1+phase*.12*smooth((y+8)/60)), y+phase*(12*smooth((y+8)/60)+10*smooth((-y-10)/55)*np.cos(x/30))
    if KEY == "octopus":
        return x+phase*12*np.sin(y/23)*smooth((30-y)/85), y+phase*12*np.sin(x/32)*smooth((30-y)/85)
    if KEY == "seahorse":
        return x+phase*16*smooth((-y-8)/65), y+phase*7*np.cos(x/18)*smooth((-y-8)/65)
    u = {"left": -x, "right": x, "top": y, "bottom": -y}[REGION]
    w = phase*22*smooth((u-10)/65)
    return (x, y+w) if REGION in ("left", "right") else (x+w, y)

fig, ax = plt.subplots()
line, = ax.plot(x, y, lw=2)
extent = max(1, np.max(np.abs(z))) + 35
ax.set(xlim=(-extent, extent), ylim=(-extent, extent))
ax.set_aspect("equal")
ax.set_title(`+JSON.stringify(name)+`)
if "--animate" in sys.argv:
    def update(frame):
        dx, dy = deform(x, y, AMPLITUDE*np.sin(OMEGA*frame/30))
        line.set_data(dx, dy)
        return line,
    ani = FuncAnimation(fig, update, interval=1000/30, blit=True,
                        cache_frame_data=False)
plt.show()
`;
  download(safeFile(name)+'.py',header+body,'text/x-python');
}
let mode='collection', selected='elephant', profileBase=[], profileK=5, profilePhase=0, profilePlaying=false, traceTime=0;
let profileDeaths=[],atlasData=null,atlasHits=[];
let profileLast=0,profileFrame=0,builderFrame=0,builderPlaying=false,builderPhase=0,builderLast=0;
let cards=new Map(), similar=[],aligned=null,morphA=[],morphB=[],morphMix=[],morphCurve=[];
const similarityCache=new Map();
let drawing=false,drawPointer=null,drawPoints=[],builderModel=null,builderBase=[],hovered=null,hoverFrame=0;
const isMobile=()=>window.matchMedia('(max-width: 720px)').matches;
const profileCanvas=$('profile-canvas');
function observe(el,fn){if(window.ResizeObserver)new ResizeObserver(()=>{if(el.getBoundingClientRect().width>0)fn();}).observe(el);else window.addEventListener('resize',fn);}
function sectionVisible(name){return mode===name;}
function route(fragment,replace=false){
  const hash='#'+fragment;if(location.hash===hash){applyRoute();return;}
  if(replace){history.replaceState(null,'',hash);applyRoute();}else location.hash=hash;
}
function applyRoute(){
  const hash=location.hash.slice(1);let dest='collection',key=selected;
  if(hash==='morph')dest='morph';
  else if(hash==='builder')dest='builder';
  else if(hash.startsWith('animal=')){const candidate=hash.slice(7);if(models.has(candidate))key=candidate;}
  showMode(dest);
  if(dest==='collection'&&(selected!==key||!profileBase.length))selectProfile(key);
}
function showMode(next){
  if(next!==mode){stopProfile();stopBuilder();stopHover();}
  mode=next;
  $('collection-panel').hidden=mode!=='collection';$('morph-panel').hidden=mode!=='morph';$('builder-panel').hidden=mode!=='builder';
  for(const tab of document.querySelectorAll('.zoo-tabs [data-mode]')){const active=tab.dataset.mode===mode;tab.classList.toggle('active',active);if(active)tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');}
  if(mode==='collection'&&profileBase.length){renderProfile();renderDiagnostics();renderCards();}
  if(mode==='morph'){if(!aligned)updateAlignment();else renderMorph();}
  if(mode==='builder'){renderBuilder();renderDrawing();}
}
function cardDraw(m,canvas,phase=0){V.animal(canvas,m,m.thumbnail,{k:m.defaultK,details:true,small:true,grid:false,extent:110,phase});}
function stopHover(){cancelAnimationFrame(hoverFrame);if(hovered&&cards.has(hovered)){const m=models.get(hovered),c=cards.get(hovered).canvas;if(c.getBoundingClientRect().width>0)cardDraw(m,c);}hovered=null;}
function startHover(key){if(reduced.matches||mode!=='collection')return;stopHover();hovered=key;const start=performance.now(),m=models.get(key),c=cards.get(key).canvas;function tick(now){if(hovered!==key||mode!=='collection'||cards.get(key).button.hidden){stopHover();return;}cardDraw(m,c,Math.sin(2.6*(now-start)/1000)*.8);hoverFrame=requestAnimationFrame(tick);}hoverFrame=requestAnimationFrame(tick);}
function initializeCatalog(){
  for(const m of list){
    m.thumbnail=m.curve(m.defaultK);
    const button=document.createElement('button');button.className='animal-button';button.type='button';button.dataset.key=m.key;button.setAttribute('aria-pressed','false');button.setAttribute('aria-label',m.id+' '+m.name+', '+m.group);
    const canvas=document.createElement('canvas');canvas.width=170;canvas.height=118;canvas.setAttribute('aria-hidden','true');
    const info=document.createElement('span');info.className='animal-info';const id=document.createElement('small');id.textContent=m.id;const title=document.createElement('strong');title.textContent=m.name;info.append(id,title);button.append(canvas,info);$('animal-list').append(button);
    cards.set(m.key,{button,canvas});
    button.addEventListener('click',()=>{route('animal='+m.key);if(isMobile())$('profile').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});});
    button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')startHover(m.key);});button.addEventListener('pointerleave',()=>{if(hovered===m.key)stopHover();});
    observe(canvas,()=>cardDraw(m,canvas));
  }
  renderCards();
}
function renderCards(){
  const query=$('animal-search').value.trim().toLowerCase(),category=$('animal-category').value;let count=0;
  for(const m of list){const {button,canvas}=cards.get(m.key);const show=(category==='all'||m.group===category)&&[m.name,m.id,m.type,m.group,m.motion,m.description].some(s=>s.toLowerCase().includes(query));button.hidden=!show;button.setAttribute('aria-pressed',String(m.key===selected));if(show){count++;if(canvas.getBoundingClientRect().width>0)cardDraw(m,canvas);}}
  text('collection-count',count+' of '+list.length+' creatures');$('empty-catalog').hidden=count!==0;
}
function alignPair(a,b){
  const key=a.key+'>'+b.key;if(!similarityCache.has(key))similarityCache.set(key,M.align(a.reference,b.reference));return similarityCache.get(key);
}
function nearest(m){return list.filter(x=>x.key!==m.key).map(x=>({key:x.key,name:x.name,distance:alignPair(m,x).distance})).sort((a,b)=>a.distance-b.distance).slice(0,3);}
function selectProfile(key){
  const m=models.get(key);if(!m)return;stopProfile();selected=key;profilePhase=0;traceTime=0;
  text('profile-id',m.id);text('profile-type',m.type+' · '+m.group);text('profile-name',m.name);
  text('profile-feature',m.feature);text('profile-description',m.description);text('profile-motion-label',m.motion);
  text('profile-tip',m.tip);text('profile-detail',m.detail);
  text('profile-equations',m.equations||'z(t) = Σ Cₖ exp(i k t), |k| ≤ K\nCₖ = (1/N) Σ zⱼ exp(−2πi k j/N), N = '+M.N);
  text('profile-motion-formula',m.motionFormula);text('profile-entropy',M.entropy(m.coefficients).toFixed(2));
  $('profile-k').max=m.maxK;$('profile-k').value=m.defaultK;$('profile-amp').value=100;$('profile-speed').value=1;
  $('profile-reference').checked=false;$('profile-details').checked=true;$('profile-epicycles').checked=false;$('profile-amp').disabled=false;$('profile-details').disabled=false;
  $('trace-phase').value=0;$('epicycle-options').hidden=true;profileCanvas.setAttribute('aria-label',m.name+' Fourier contour; controls change its resting shape and illustrative motion');
  text('profile-status','');
  similar=nearest(m);$('similar-list').replaceChildren();
  for(const s of similar){const button=document.createElement('button');button.className='pg-button small';button.type='button';const name=document.createElement('span');name.textContent=s.name;const d=document.createElement('small');d.textContent=s.distance.toFixed(3);button.append(name,d);button.addEventListener('click',()=>route('animal='+s.key));$('similar-list').append(button);}
  updateProfile();renderCards();
}
function updateProfile(){
  const m=models.get(selected);profileK=+$('profile-k').value;profileBase=m.curve(profileK);
  out('profile-k-value',profileK);text('terms-label',selected==='elephant'?'Nonzero real terms':'Real scalar slots');
  text('profile-terms',selected==='elephant'?[0,3,5,7,7,8][profileK]:4*profileK+2);
  text('profile-rms',cleanNumber(M.rms(profileBase,m.reference)));
  text('profile-energy',M.energy(m.coefficients,profileK).toFixed(1)+'%');
  text('profile-crossings',M.properCrossings(profileBase));
  profileDeaths=M.h0Deaths(profileBase);const max=Math.max(.01,profileDeaths.at(-1)||0)*1.1;$('h0-threshold').max=max;$('h0-threshold').step=max/100;$('h0-threshold').value=0;renderH0();
  text('coefficient-note',selected==='elephant'?'Four complex parameters encode eight selected real terms at K = 5. The spectrum shows the equivalent signed complex DFT coefficients.':'The generic signed complex Fourier basis has 2K + 1 coefficient slots (4K + 2 real components), including translation; this is not a count of fitted free parameters.');
  renderProfile();renderDiagnostics();
}
function renderH0(){if(!sectionVisible('collection')||!profileDeaths.length)return;const epsilon=+$('h0-threshold').value;out('h0-value',epsilon.toFixed(2));text('h0-count',1+profileDeaths.filter(v=>v>epsilon+1e-9).length);if($('h0-canvas').getBoundingClientRect().width>0)V.h0($('h0-canvas'),profileDeaths,epsilon);}
function renderDiagnostics(){
  if(!sectionVisible('collection')||!profileBase.length)return;const m=models.get(selected);
  V.spectrum($('spectrum-canvas'),m.coefficients,profileK,m.maxK);V.errors($('error-canvas'),m.coefficients,profileK,m.maxK);
}
function renderProfile(){
  if(!sectionVisible('collection')||!profileBase.length)return;
  const m=models.get(selected),ep=$('profile-epicycles').checked;out('profile-amp-value',$('profile-amp').value+'%');out('profile-speed-value',(+$('profile-speed').value).toFixed(2).replace(/0$/,'')+'×');
  out('trace-value',Math.round(M.clamp(traceTime/M.TAU,0,1)*100)+'%');
  V.animal(profileCanvas,m,profileBase,{k:profileK,phase:ep?0:+$('profile-amp').value/100*Math.sin(profilePhase),reference:$('profile-reference').checked,details:$('profile-details').checked&&!ep,epicycles:ep,traceTime});
}
function setProfilePlay(on){
  profilePlaying=on;cancelAnimationFrame(profileFrame);$('profile-play').setAttribute('aria-pressed',String(on));
  text('profile-play',on?'Ⅱ Pause animation':'▶ Play animation');
  if(on){profileLast=performance.now();profileFrame=requestAnimationFrame(profileTick);}
}
function stopProfile(){setProfilePlay(false);}
function profileTick(now){
  if(!profilePlaying||!sectionVisible('collection'))return;
  const dt=Math.min(.05,Math.max(0,(now-profileLast)/1000))*+$('profile-speed').value;profileLast=now;
  const ep=$('profile-epicycles').checked;
  if(ep){traceTime=(traceTime+1.6*dt)%M.TAU;$('trace-phase').value=100*traceTime/M.TAU;}else profilePhase+=2.6*dt;
  renderProfile();profileFrame=requestAnimationFrame(profileTick);
}
function epicycleChange(){const ep=$('profile-epicycles').checked;$('epicycle-options').hidden=!ep;$('profile-amp').disabled=ep;$('profile-details').disabled=ep;renderProfile();}
async function share(){
  const u=new URL(location.href);u.hash='animal='+selected;try{await navigator.clipboard.writeText(u.href);text('profile-status','Profile link copied.');}
  catch(_){const e=document.createElement('textarea');e.value=u.href;document.body.append(e);e.select();let ok=false;try{ok=document.execCommand('copy');}catch(_){}e.remove();if(!ok){text('profile-status','Copy the address from your browser: '+u.href);}else text('profile-status','Profile link copied.');}
}
function updateAlignment(){
  const a=models.get($('morph-from').value),b=models.get($('morph-to').value);aligned=alignPair(a,b);morphA=M.dft(aligned.a);morphB=M.dft(aligned.b);renderMorph();
}
function scaled(points){return points.map(([x,y])=>[x*58,y*58]);}
function renderMorph(){
  if(!sectionVisible('morph')||!aligned)return;
  const a=models.get($('morph-from').value),b=models.get($('morph-to').value),k=+$('morph-k').value,t=+$('morph-lambda').value;
  out('morph-lambda-value',t.toFixed(2));out('morph-k-value',k);morphMix=M.mixCoefficients(morphA,morphB,t);morphCurve=M.reconstruct(M.retained(morphMix,k));
  const aa=M.reconstruct(M.retained(morphA,k)),bb=M.reconstruct(M.retained(morphB,k));
  const shape=(canvas,p,color)=>V.animal(canvas,{key:'morph',color,reference:[]},scaled(p),{grid:true,extent:120});
  shape($('morph-source-canvas'),aa,a.color);shape($('morph-target-canvas'),bb,b.color);shape($('morph-canvas'),morphCurve,'#b49fee');
  text('morph-source-name',a.name);text('morph-target-name',b.name);text('morph-distance',aligned.distance.toFixed(3));text('morph-crossings',M.properCrossings(morphCurve));text('morph-slots',4*k+2);renderAtlas();
}
function renderAtlas(){if(!sectionVisible('morph'))return;if(!atlasData){const anchor=models.get('elephant');const rows=list.map(m=>M.retained(M.dft(alignPair(anchor,m).b),16).flatMap(c=>[c.re,c.im]));const result=M.pca2(rows);atlasData={variance:result.variance,points:list.map((m,i)=>({key:m.key,id:m.id,name:m.name,color:m.color,x:result.scores[i][0],y:result.scores[i][1]}))};}atlasHits=V.atlas($('atlas-canvas'),atlasData.points,atlasData.variance,$('morph-to').value);text('atlas-caption','PC1 + PC2 explain '+(100*atlasData.variance.reduce((a,b)=>a+b,0)).toFixed(1)+'% of variance in this small collection. This is an illustrative projection, not a biological taxonomy.');}
function initMorph(){
  for(const id of ['morph-from','morph-to'])for(const m of list){const opt=document.createElement('option');opt.value=m.key;opt.textContent=m.name;$(id).append(opt);}
  $('morph-from').value='elephant';$('morph-to').value='fox';
  for(const id of ['morph-from','morph-to'])listen(id,'change',updateAlignment);
  for(const id of ['morph-k','morph-lambda'])listen(id,'input',renderMorph);
  listen('morph-swap','click',()=>{const a=$('morph-from').value;$('morph-from').value=$('morph-to').value;$('morph-to').value=a; $('morph-lambda').value=1-(+$('morph-lambda').value);updateAlignment();});
  listen('morph-reset','click',()=>{$('morph-from').value='elephant';$('morph-to').value='fox';$('morph-lambda').value=.5;$('morph-k').value=20;updateAlignment();});
  listen('atlas-canvas','click',e=>{const r=$('atlas-canvas').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const nearest=atlasHits.map(p=>({key:p.key,d:Math.hypot(p.px-x,p.py-y)})).sort((a,b)=>a.d-b.d)[0];if(nearest&&nearest.d<18){$('morph-to').value=nearest.key;updateAlignment();}});
  listen('morph-export','click',()=>{if(!aligned)return;exportJSON('morph-'+$('morph-from').value+'-'+$('morph-to').value,morphMix,+$('morph-k').value,{lambda:+$('morph-lambda').value,alignedDistance:aligned.distance,normalized:true});});
}
function builderName(){return $('builder-name').value.trim()||'My creature';}
function renderDrawing(){
  if(!sectionVisible('builder'))return;const canvas=$('draw-canvas');
  if(drawPoints.length)V.raw(canvas,drawPoints);else V.empty(canvas,'Draw your creature here');
}
function setBuilderPlay(on){
  builderPlaying=on;cancelAnimationFrame(builderFrame);$('builder-play').setAttribute('aria-pressed',String(on));
  text('builder-play',on?'Ⅱ Pause animation':'▶ Play animation');if(on){builderLast=performance.now();builderFrame=requestAnimationFrame(builderTick);}
}
function stopBuilder(){setBuilderPlay(false);}
function builderTick(now){if(!builderPlaying||!sectionVisible('builder'))return;builderPhase+=2.6*Math.min(.05,Math.max(0,(now-builderLast)/1000));builderLast=now;renderBuilder();builderFrame=requestAnimationFrame(builderTick);}
function setBuilderEnabled(enabled){for(const id of ['builder-play','builder-json','builder-python'])$(id).disabled=!enabled;}
function updateBuilder(){
  out('builder-k-value',$('builder-k').value);
  if(!builderModel)return;const k=+$('builder-k').value;builderBase=M.reconstruct(M.retained(builderModel.coefficients,k));const e=M.rms(builderBase,builderModel.reference);
  text('builder-info','K = '+k+' · RMS '+e.toFixed(3)+' · '+M.energy(builderModel.coefficients,k).toFixed(1)+'% energy · '+M.properCrossings(builderBase)+' proper crossings');renderBuilder();
}
function renderBuilder(){
  if(!sectionVisible('builder'))return;out('builder-k-value',$('builder-k').value);out('builder-amp-value',$('builder-amp').value+'%');
  if(!builderModel){V.empty($('builder-canvas'),'Fourier reconstruction');return;}
  V.animal($('builder-canvas'),builderModel,builderBase,{points:M.customDeform(builderBase,$('builder-region').value,+$('builder-amp').value/100*Math.sin(builderPhase)),reference:$('builder-reference').checked,k:+$('builder-k').value});
}
function loadBuilder(points){
  stopBuilder();builderPhase=0;
  try{
    // Fixed RMS scaling for the display, bounded again if a point would be outside the stage.
    let ref=M.normalize(M.resample(points),66);const max=Math.max(...ref.map(p=>Math.hypot(...p)));if(max>100)ref=ref.map(([x,y])=>[x*100/max,y*100/max]);
    builderModel={key:'custom',color:'#7cdae3',reference:ref,coefficients:M.dft(ref)};
    drawPoints=ref.map(p=>p.slice());drawPoints.push(ref[0].slice());setBuilderEnabled(true);renderDrawing();updateBuilder();
  }catch(e){builderModel=null;builderBase=[];setBuilderEnabled(false);text('builder-info',e.message);renderBuilder();}
}
function clearBuilder(){stopBuilder();builderModel=null;builderBase=[];drawPoints=[];drawing=false;drawPointer=null;builderPhase=0;setBuilderEnabled(false);text('builder-info','Draw an outline or load the sample to begin.');renderDrawing();renderBuilder();}
function initBuilder(){
  const c=$('draw-canvas');
  c.addEventListener('pointerdown',e=>{if(drawing||e.button!==0)return;e.preventDefault();clearBuilder();drawing=true;drawPointer=e.pointerId;c.setPointerCapture(e.pointerId);drawPoints=[V.eventPoint(c,e)];renderDrawing();});
  c.addEventListener('pointermove',e=>{if(!drawing||e.pointerId!==drawPointer)return;e.preventDefault();const p=V.eventPoint(c,e),q=drawPoints.at(-1);if(drawPoints.length<1500&&Math.hypot(p[0]-q[0],p[1]-q[1])>.8){drawPoints.push(p);renderDrawing();}});
  function end(e){if(!drawing||e.pointerId!==drawPointer)return;drawing=false;drawPointer=null;if(c.hasPointerCapture(e.pointerId))c.releasePointerCapture(e.pointerId);loadBuilder(drawPoints);}
  c.addEventListener('pointerup',end);c.addEventListener('pointercancel',()=>{if(drawing)clearBuilder();});
  listen('draw-clear','click',clearBuilder);listen('draw-example','click',()=>{$('builder-name').value='My geometric owl';loadBuilder(models.get('owl').reference);});
  listen('builder-k','input',updateBuilder);for(const id of ['builder-region','builder-amp','builder-reference'])listen(id,'input',renderBuilder);
  listen('builder-play','click',()=>{if(builderModel)setBuilderPlay(!builderPlaying);});
  listen('builder-json','click',()=>{if(builderModel)exportJSON(builderName(),builderModel.coefficients,+$('builder-k').value,{reference:builderModel.reference,animation:{region:$('builder-region').value,amplitude:+$('builder-amp').value/100,frequency:2.6}});});
  listen('builder-python','click',()=>{if(builderModel)exportPython(builderName(),builderModel.coefficients,+$('builder-k').value,{key:'custom',region:$('builder-region').value,amplitude:+$('builder-amp').value/100});});
  listen('builder-load','click',()=>{try{const raw=$('builder-coordinates').value.trim().split(/\r?\n/).filter(s=>s.trim());if(raw.length>1500)throw new Error('Use no more than 1500 coordinate pairs.');const pairs=raw.map(line=>{const p=line.split(',').map(s=>s.trim());if(p.length!==2||p.some(s=>s===''||!Number.isFinite(Number(s))||Math.abs(Number(s))>1e8))throw new Error('Use finite x, y pairs, one pair per line.');return p.map(Number);});loadBuilder(pairs);}catch(e){text('builder-info',e.message);}});
}
// Catalog controls and profile events.
initializeCatalog();initMorph();initBuilder();
listen('animal-search','input',renderCards);listen('animal-category','change',renderCards);
listen('surprise-animal','click',()=>{const options=list.filter(x=>x.key!==selected);$('animal-category').value='all';$('animal-search').value='';route('animal='+options[Math.floor(Math.random()*options.length)].key);});
listen('h0-threshold','input',renderH0);listen('profile-k','input',updateProfile);for(const id of ['profile-amp','profile-speed','profile-reference','profile-details'])listen(id,'input',renderProfile);
listen('profile-epicycles','change',epicycleChange);listen('trace-phase','input',()=>{traceTime=+$('trace-phase').value/100*M.TAU;renderProfile();});
listen('profile-play','click',()=>setProfilePlay(!profilePlaying));listen('profile-reset','click',()=>{selectProfile(selected);epicycleChange();});
listen('share-profile','click',share);
listen('profile-json','click',()=>{const m=models.get(selected);exportJSON(m.name,m.coefficients,profileK,{reference:m.reference,animal:m.key,motion:m.motionFormula,animation:{amplitude:+$('profile-amp').value/100,angularFrequency:2.6*+$('profile-speed').value}});});
listen('profile-python','click',()=>{const m=models.get(selected);exportPython(m.name,m.coefficients,profileK,{key:m.key,amplitude:+$('profile-amp').value/100,speed:+$('profile-speed').value});});
listen('profile-morph','click',()=>{$('morph-from').value=selected;$('morph-to').value=similar[0]?.key||'fox';aligned=null;route('morph');});
for(const tab of document.querySelectorAll('.zoo-tabs [data-mode]'))tab.addEventListener('click',e=>{if(tab.dataset.mode==='collection'){e.preventDefault();route('animal='+selected);}});
observe(profileCanvas,renderProfile);observe($('spectrum-canvas'),renderDiagnostics);observe($('error-canvas'),renderDiagnostics);observe($('h0-canvas'),renderH0);observe($('atlas-canvas'),renderAtlas);
for(const id of ['morph-source-canvas','morph-canvas','morph-target-canvas'])observe($(id),renderMorph);
observe($('draw-canvas'),renderDrawing);observe($('builder-canvas'),renderBuilder);
window.addEventListener('hashchange',applyRoute);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopProfile();stopBuilder();stopHover();}});
if(reduced.addEventListener)reduced.addEventListener('change',e=>{if(e.matches){stopProfile();stopBuilder();stopHover();}});
applyRoute(); // Motion is opt-in, including users who prefer reduced motion.
})();
