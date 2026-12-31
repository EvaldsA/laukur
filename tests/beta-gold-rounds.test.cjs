const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','laukur.js'),'utf8');
const range=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i);return src.slice(i,j)};
const host={innerHTML:'',scrollTop:0};
const ctx=vm.createContext({betaTestResults:{pass:'Viss izdevās',fail:'Neizdevās'},betaTestVersion:'test',betaTestGroups:{B:'GPS'},betaTestTasks:[{id:'B07',group_code:'B',title:'GPS',test_round:2,difficulty:1,participants_required:1},{id:'B08',group_code:'B',title:'Abpusēja GPS',test_round:1,difficulty:2,participants_required:2},{id:'B09',group_code:'B',title:'Pārvietojas',test_round:1,difficulty:3,participants_required:2}],betaTestDifficultyFilter:0,betaTestSoloOnly:false,betaTestLoaded:true,betaTestNotice:'',betaTestLatest:new Map(),betaTestGroupsOpen:new Set(),betaTestAchievement:{approved:99,pending:1,quality:92,gold:false},esc:String,$:()=>host,betaTestBadge:()=>'',betaTestQualityLabel:()=>''});
vm.runInContext(range('function betaTestPayload(','async function betaTestSubmit('),ctx);
vm.runInContext(range('const betaTestDifficultyLabels=','function betaTestQualityLabel('),ctx);
vm.runInContext(range('function betaTestCanHide(','function betaTestAdminOptions('),ctx);
assert.equal(ctx.betaTestPayload({id:'B07',test_round:2},'pass',null,' ',{},'id'),null);
assert.equal(ctx.betaTestPayload({id:'B07',test_round:2},'pass',null,'Works',{section:'route',device:'phone',browser:'Chrome'},'id').test_round,2);
assert.equal(ctx.betaTestPayload({id:'B07'},'pass',null,'Works',{},'id'),null);
ctx.betaTestList();assert.match(host.innerHTML,/99 \/ 100/);assert.match(host.innerHTML,/92%/);assert.doesNotMatch(host.innerHTML,/Iegūts!/);
ctx.betaTestAchievement={approved:100,pending:0,quality:90,gold:true};ctx.betaTestList();assert.match(host.innerHTML,/Iegūts!/);assert.match(host.innerHTML,/100 \/ 100/);
assert.equal(ctx.betaTestCanHide({active:true,id:'B07'},{approved_pass:4,approved_other:0,pending:0}),false);
assert.equal(ctx.betaTestCanHide({active:true,id:'B07'},{approved_pass:5,approved_other:1,pending:0}),false);
assert.equal(ctx.betaTestCanHide({active:true,id:'B07'},{approved_pass:5,approved_other:0,pending:1}),false);
assert.equal(ctx.betaTestCanHide({active:true,id:'B07'},{approved_pass:5,approved_other:0,pending:0}),true);
assert.equal(ctx.betaTestCanHide({active:false,id:'B07'},{approved_pass:5,approved_other:0,pending:0}),false);
console.log('PASS: explanation required, current round payload, lifetime 99/100 and earned state, hide threshold and blockers');

assert.match(ctx.betaTestRequirements({id:'B08',difficulty:2,participants_required:2},true),/fill="#e58a26".*<\/svg><\/span>Vidējs.*2 lietotāji.*Sadarbība bez pārvietošanās/);
assert.match(ctx.betaTestRequirements({id:'B09',difficulty:3,participants_required:3},true),/fill="#e14f43".*<\/svg><\/span>Grūts.*3 lietotāji.*Nepieciešama pārvietošanās/);
assert.equal(ctx.betaTestRequirements({id:'X01',difficulty:null,participants_required:null}), '');
ctx.betaTestSetDifficulty(3);assert.match(host.innerHTML,/B09 · Pārvietojas/);assert.doesNotMatch(host.innerHTML,/B07 · GPS/);
ctx.betaTestSetDifficulty(2);assert.match(host.innerHTML,/B08 · Abpusēja GPS/);assert.doesNotMatch(host.innerHTML,/B09 · Pārvietojas/);assert.doesNotMatch(host.innerHTML,/B07 · GPS/);
ctx.betaTestSetDifficulty(1);ctx.betaTestSetSolo(true);assert.match(host.innerHTML,/B07 · GPS/);assert.doesNotMatch(host.innerHTML,/B08 · Abpusēja GPS/);
console.log('PASS: independent movement and team labels, free-form exclusion, effort and solo filters');

assert.match(ctx.betaTestRequirements({id:'B07',difficulty:1,participants_required:1}),/fill="#41964e".*<\/svg><\/span>Viegls/);
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
assert.match(html, /id="betaTestHeader"[^>]*><svg[^>]*>[\s\S]*?fill:#ed6655/);
assert.match(ctx.betaTestDifficultyControls(),/3 · Grūts/);
console.log('PASS: pepper header and all three difficulty labels');

for(const level of [1,2,3])assert.equal((ctx.betaTestRequirements({id:'B08',difficulty:level,participants_required:1}).match(/class="beta-test-pepper"/g)||[]).length,level);
