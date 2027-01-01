const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),css=fs.readFileSync(path.join(root,'laukur.css'),'utf8');
function button(id){const m=html.match(new RegExp('<button[^>]*id="'+id+'"[^>]*>[\\s\\S]*?<\\/button>'));assert(m,id);assert.equal(html.split('id="'+id+'"').length,2);return m[0]}
const icon=button('brandPulseButton'),word=button('brandReloadButton');assert.match(icon,/class="brand-apple"/);assert.doesNotMatch(icon,/<text /);assert.match(word,/<text /);assert.doesNotMatch(word,/brand-apple|data-new-fact|brandPulseOpen/);
assert.match(icon,/aria-haspopup="dialog"/);assert.match(word,/aria-label="KlauKur — pārlādēt lapu"/);let insights=0,reloads=0;
const ctx=vm.createContext({brandPulseOpen:()=>insights++,location:{reload:()=>reloads++}});
vm.runInContext(icon.match(/onclick="([^"]+)"/)[1],ctx);assert.deepEqual([insights,reloads],[1,0]);
vm.runInContext(word.match(/onclick="([^"]+)"/)[1],ctx);assert.deepEqual([insights,reloads],[1,1]);
assert.match(css,/\.brand-identity\s*\{[^}]*display:flex/);assert.match(css,/\.brand-icon-button\{flex:0 0 max\(20%,44px\)/);assert.match(css,/\.brand-button\[data-new-fact="true"\] \.brand-apple/);assert.match(html,/laukur\.css\?v=20270101-brand-actions/);
console.log('PASS: independent accessible icon and reload controls, distinct actions, pulse confined to icon, stylesheet version');
