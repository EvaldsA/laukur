const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const script=fs.readFileSync(path.join(__dirname,'..','security-turnstile.js'),'utf8');
(async()=>{
 let external=0;
 const disabled={window:{},document:{get head(){external++;throw Error('network')}}};
 vm.createContext(disabled);vm.runInContext(script,disabled);
 assert.equal(await disabled.window.klaukurTurnstileToken('signup'),undefined);assert.equal(external,0);
 let options,removed=0;
 const element=()=>({append(){},setAttribute(){},addEventListener(){},showModal(){},close(){},remove(){}});
 const enabled={window:{turnstile:{render(_el,cfg){options=cfg;return 'widget'},remove(){removed++}}},document:{createElement:element,body:{append(){}}},setTimeout:()=>1,clearTimeout(){},Error};
 vm.createContext(enabled);vm.runInContext(script.replace('const SITE_KEY = "";','const SITE_KEY = "synthetic-unit-test-only";'),enabled);
 const pending=enabled.window.klaukurTurnstileToken('signup');await new Promise(setImmediate);assert.equal(options.action,'signup');options.callback('mock-token');assert.equal(await pending,'mock-token');assert.equal(removed,1);
 const rejected=enabled.window.klaukurTurnstileToken('reset');await new Promise(setImmediate);assert.equal(options.action,'password_reset');options['error-callback']();await assert.rejects(rejected,e=>e.code==='captcha_failed');assert.equal(removed,2);
 console.log('PASS: disabled configuration makes no network calls; synthetic success and failure; widget cleanup');
})().catch(err=>{console.error(err);process.exitCode=1});
