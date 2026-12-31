const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','fullscreen.js'),'utf8');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
function fixture(mode='standard'){
 const event={},attributes={},alerts=[];
 const button={style:{},setAttribute:(k,v)=>attributes[k]=v,addEventListener:(k,v)=>event[k]=v};
 const path={setAttribute:(k,v)=>attributes[k]=v};
 const doc={documentElement:{},getElementById:id=>id==='fullscreenHeader'?button:path,addEventListener:(k,v)=>event[k]=v};
 const win={addEventListener:(k,v)=>event[k]=v,alert:m=>alerts.push(m),laukurAlert:m=>alerts.push(m)};
 if(mode==='standard'||mode==='reject'){
  doc.fullscreenEnabled=true;
  doc.documentElement.requestFullscreen=function(){assert.equal(this,doc.documentElement);if(mode==='reject')return Promise.reject(Error('denied'));doc.fullscreenElement=this;event.fullscreenchange();return Promise.resolve()};
  doc.exitFullscreen=function(){assert.equal(this,doc);doc.fullscreenElement=null;event.fullscreenchange();return Promise.resolve()};
 }else if(mode==='webkit'){
  doc.webkitFullscreenEnabled=true;
  doc.documentElement.webkitRequestFullscreen=function(){doc.webkitFullscreenElement=this;event.webkitfullscreenchange()};
  doc.webkitExitFullscreen=function(){doc.webkitFullscreenElement=null;event.webkitfullscreenchange()};
 }else if(mode==='blocked'){
  doc.fullscreenEnabled=false;doc.documentElement.requestFullscreen=()=>{throw Error('must not call')};doc.exitFullscreen=()=>{};
 }
 vm.runInNewContext(source,{document:doc,window:win});
 return {doc,button,event,attributes,alerts};
}
test('button immediately follows notifications and script is included',()=>{assert.match(html,/id="noticeBadge" hidden><\/span><\/button><button[^>]+id="fullscreenHeader"/);assert.match(html,/src="\.\/fullscreen\.js\?v=/)});
test('standard browser enters and exits root fullscreen; icon changes',async()=>{const f=fixture();assert.equal(f.button.hidden,false);assert.equal(f.attributes['aria-pressed'],'false');const initial=f.attributes.d;await f.event.click();assert.equal(f.doc.fullscreenElement,f.doc.documentElement);assert.equal(f.attributes['aria-pressed'],'true');assert.notEqual(f.attributes.d,initial);await f.event.click();assert.equal(f.attributes['aria-pressed'],'false');assert.equal(f.attributes.d,initial)});
test('external Escape exit updates state',async()=>{const f=fixture();await f.event.click();f.doc.fullscreenElement=null;f.event.fullscreenchange();assert.equal(f.attributes['aria-pressed'],'false');assert.equal(f.button.title,'Ieslēgt pilnekrāna režīmu')});
test('unsupported and blocked APIs hide the button',()=>{for(const m of ['unsupported','blocked']){const f=fixture(m);assert.equal(f.button.hidden,true);assert.equal(f.button.style.display,'none')}});
test('prefixed browser enters and exits fullscreen',async()=>{const f=fixture('webkit');await f.event.click();assert.equal(f.attributes['aria-pressed'],'true');await f.event.click();assert.equal(f.attributes['aria-pressed'],'false')});
test('denied fullscreen request reports failure without changing state',async()=>{const f=fixture('reject');await f.event.click();assert.equal(f.attributes['aria-pressed'],'false');assert.equal(f.button.disabled,false);assert.equal(f.alerts.length,1)});
