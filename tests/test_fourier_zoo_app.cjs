/* Mock DOM/Canvas smoke tests: node tests/test_fourier_zoo_app.cjs
   Tests event/state wiring against actual HTML IDs. Not a visual-browser test. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'..','playground');
const html=fs.readFileSync(path.join(dir,'fourier-zoo.html'),'utf8');
let now=1000,frameId=0,frames=new Map(),downloads=[],blobs=[],clipboard='';
class Node{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.attrs={};this.children=[];this.dataset={};this.handlers={};this.className='';this.textContent='';this.value='';this.disabled=false;this.checked=false;this.hidden=false;this.width=400;this.height=300;this.draws=[];this.captured=new Set();this.classList={toggle:(k,on)=>{const a=this.className.split(' ').filter(x=>x&&x!==k);if(on)a.push(k);this.className=a.join(' ');}};}
 setAttribute(k,v){this.attrs[k]=String(v);}
 removeAttribute(k){delete this.attrs[k];}
 append(...a){this.children.push(...a);}
 replaceChildren(...a){this.children=a;}
 addEventListener(k,fn){(this.handlers[k]??=[]).push(fn);}
 fire(k,extra={}){for(const fn of this.handlers[k]||[])fn({pointerType:'mouse',button:0,pointerId:1,preventDefault(){},...extra});}
 click(){if(this.tagName==='A'&&this.download)downloads.push(this.download);this.fire('click');}
 remove(){}
 select(){}
 scrollIntoView(){}
 getBoundingClientRect(){return {left:0,top:0,width:this.tagName==='CANVAS'?400:200,height:this.tagName==='CANVAS'?300:100};}
 getContext(){if(!this.g){this.g=new Proxy({},{
   get:(o,k)=>k in o?o[k]:(...args)=>{if(k==='clearRect')this.draws=[];if(['lineTo','arc','fillRect','moveTo','fillText'].includes(k))this.draws.push([k,...args]);},
   set:(o,k,v)=>{o[k]=v;return true;}
 });}return this.g;}
 setPointerCapture(id){this.captured.add(id);}
 hasPointerCapture(id){return this.captured.has(id);}
 releasePointerCapture(id){this.captured.delete(id);}
}
const ids=new Map();for(const match of html.matchAll(/<([a-z][\w-]*)\b([^<>]*\bid="([^"]+)"[^<>]*)>/gi)){
 const [,tag,attr,id]=match;const node=new Node(tag);
 for(const a of attr.matchAll(/([\w-]+)="([^"]*)"/g)){node.attrs[a[1]]=a[2];if(['value','max','min','width','height'].includes(a[1]))node[a[1]]=a[2];}
 for(const b of ['hidden','disabled','checked'])node[b]=new RegExp('(?:^|\\s)'+b+'(?:\\s|$)').test(attr);
 ids.set(id,node);
}
ids.get('animal-category').value='all';ids.get('builder-region').value='right';
const tabs=['collection','morph','builder'].map(v=>{const n=new Node('a');n.dataset.mode=v;return n;});
const document=new Node('document');document.body=new Node('body');document.hidden=false;document.getElementById=id=>{assert.ok(ids.has(id),'Missing HTML ID: '+id);return ids.get(id);};document.createElement=t=>new Node(t);document.querySelectorAll=q=>q==='.zoo-tabs [data-mode]'?tabs:[];document.execCommand=()=>true;
const media=new Node('media');media.matches=false;
const window=new Node('window');window.devicePixelRatio=1;window.matchMedia=q=>q.includes('max-width')?{matches:false}:media;
let hash='';const location={href:'https://example.test/playground/fourier-zoo.html',get hash(){return hash;},set hash(v){hash=v;this.href=this.href.split('#')[0]+v;window.fire('hashchange');}};
class MockURL extends URL{static createObjectURL(blob){blobs.push(blob);return 'blob:test-'+blobs.length;}static revokeObjectURL(){}}
const ctx={window,document,location,history:{replaceState(a,b,v){location.hash=v;}},navigator:{clipboard:{writeText(v){clipboard=v;return Promise.resolve();}}},URL:MockURL,Blob,ResizeObserver:class{observe(){}},performance:{now:()=>now},requestAnimationFrame:f=>(frames.set(++frameId,f),frameId),cancelAnimationFrame:i=>frames.delete(i),setTimeout:f=>0,console,Math};
window.window=window;vm.createContext(ctx);
for(const f of ['zoo-data.js','fourier-core.js','zoo-view.js']){vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8'),ctx);for(const n of ['FourierZooData','FourierZooMath','FourierZooView'])if(ctx[n])window[n]=ctx[n];}
// The browser global object and window are identical; the mock exposes the UMD modules on both.
vm.runInContext(fs.readFileSync(path.join(dir,'zoo-app.js'),'utf8'),ctx);
const $=id=>ids.get(id),step=()=>{now+=65;const c=[...frames.values()];frames.clear();c.forEach(f=>f(now));},set=(id,v,event='input')=>{$(id).value=v;$(id).fire(event);},signature=id=>JSON.stringify($(id).draws);
assert.equal($('profile-name').textContent,'Elephant');
assert.equal($('animal-list').children.length,8);
assert.match($('collection-count').textContent,/8 of 8/);
set('animal-category','Ocean','change');assert.match($('collection-count').textContent,/4 of 8/);
set('animal-search','seahorse');assert.match($('collection-count').textContent,/1 of 8/);
const seahorse=$('animal-list').children.find(n=>n.dataset.key==='seahorse');seahorse.click();
assert.equal($('profile-name').textContent,'Seahorse');
set('h0-threshold',$('h0-threshold').max);assert.equal($('h0-count').textContent,1);
assert.equal($('profile-k').value,26);
set('profile-k','1');assert.equal($('profile-terms').textContent,6);assert.ok(Number($('profile-rms').textContent)>1);
set('profile-k','26');
let before=signature('profile-canvas');$('profile-play').click();step();assert.notEqual(signature('profile-canvas'),before);$('profile-play').click();assert.equal(frames.size,0);
$('profile-epicycles').checked=true;$('profile-epicycles').fire('change');assert.equal($('profile-amp').disabled,true);assert.equal($('epicycle-options').hidden,false);
set('trace-phase','100');assert.equal($('trace-value').value,'100%');
$('profile-reset').click();assert.equal($('profile-amp').disabled,false);assert.equal($('epicycle-options').hidden,true);
$('profile-json').click();assert.match(downloads.at(-1),/seahorse\.json/);
$('profile-python').click();assert.match(downloads.at(-1),/seahorse\.py/);
$('profile-morph').click();assert.equal(location.hash,'#morph');assert.equal($('morph-panel').hidden,false);assert.equal($('collection-panel').hidden,true);
assert.equal($('morph-from').value,'seahorse');assert.match($('atlas-caption').textContent,/PC1 \+ PC2 explain/);before=signature('morph-canvas');set('morph-lambda','0');assert.notEqual(signature('morph-canvas'),before);
let from=$('morph-from').value,to=$('morph-to').value;$('morph-swap').click();assert.equal($('morph-from').value,to);assert.equal($('morph-to').value,from);
$('morph-export').click();assert.match(downloads.at(-1),/^morph-/);
location.hash='#builder';assert.equal($('builder-panel').hidden,false);
$('draw-example').click();assert.equal($('builder-play').disabled,false);assert.match($('builder-info').textContent,/RMS/);
before=signature('builder-canvas');$('builder-play').click();step();assert.notEqual(signature('builder-canvas'),before);$('builder-play').click();assert.equal(frames.size,0);
$('builder-json').click();assert.match(downloads.at(-1),/\.json$/);$('builder-python').click();assert.match(downloads.at(-1),/\.py$/);
$('draw-clear').click();assert.equal($('builder-play').disabled,true);
const canvas=$('draw-canvas');canvas.fire('pointerdown',{clientX:180,clientY:60});for(const [x,y] of [[300,150],[180,240],[80,150],[180,60]])canvas.fire('pointermove',{clientX:x,clientY:y});canvas.fire('pointerup',{clientX:180,clientY:60});assert.equal($('builder-play').disabled,false);
$('draw-clear').click();$('builder-coordinates').value='0,80\n80,0\n0,-80\n-80,0';$('builder-load').click();assert.equal($('builder-json').disabled,false);
$('builder-play').click();assert.ok(frames.size);location.hash='#animal=owl';assert.equal(frames.size,0);assert.equal($('profile-name').textContent,'Owl');
set('animal-search','');set('animal-category','all','change');
const owl=$('animal-list').children.find(n=>n.dataset.key==='owl');owl.fire('pointerenter');assert.ok(frames.size);step();owl.fire('pointerleave');assert.equal(frames.size,0);
media.matches=true;media.fire('change');owl.fire('pointerenter');assert.equal(frames.size,0);
$('share-profile').click();assert.match(clipboard,/#animal=owl/);
(async()=>{const json=JSON.parse(await blobs[0].text());assert.equal(json.sampleCount,256);assert.equal(json.cutoff,26);assert.ok(json.coefficients.length===53);
 const py=await blobs[1].text();assert.match(py,/np\.exp/);assert.match(py,/FuncAnimation/);if(process.env.FOURIER_ZOO_TEST_EXPORT)fs.writeFileSync(process.env.FOURIER_ZOO_TEST_EXPORT,py);
 console.log('Zoo app smoke tests passed: IDs, catalogue filtering/selection, animation and epicycles, reset, exports, morph controls, drawing/coordinate builder, navigation, reduced motion, share link.');})().catch(e=>{console.error(e);process.exitCode=1;});
