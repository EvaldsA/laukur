const vm=require('vm'),fs=require('fs'),assert=require('assert/strict');
const src=fs.readFileSync('laukur.js','utf8'),code=src.slice(src.indexOf('function cloudSellPage(){'),src.indexOf('function rigaExpiry(date)'));
const ctx={sellPanel:'',sellDraft:null,cloudProfile:null,sellHeading:()=>'',moderationHost:()=>'',sellMenu:()=>'<button>Pārdošanas punkti</button>',cloudPublishMessage:'',esc:String,salePointHTML:()=>'<article>POINT_LIST</article>',cloudScheduleToolbar:()=>'',cloudOrdersView:()=>'',sellerIncomeHTML:()=>'',sellDraftRestore:x=>x,sellNewDraft:()=>({}),sellWizardForm:()=>''};
vm.createContext(ctx);vm.runInContext(code,ctx);
for(const panel of ['', 'availability','requests','new','income','history']){
 ctx.sellPanel=panel;const html=vm.runInContext('cloudSellPage()',ctx);
 assert.ok(html.includes('Pārdošanas punkti'));
 assert.equal(html.includes('id="salePointPanel"'),panel==='history');
 assert.equal(html.includes('POINT_LIST'),panel==='history');
}
console.log('PASS: point list opens only under Pārdošanas punkti; other tabs remain uncluttered');
