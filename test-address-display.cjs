const vm=require('vm'),fs=require('fs'),assert=require('assert/strict');
const src=fs.readFileSync(__dirname+'/laukur.js','utf8');
const read=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)+start.length));
const sections=[
 ['// UI-only address labels.','async function routeNearestAddress('],
 ['function pickupSelected(','function pickupStatusText('],
 ['function sellPickupHTML(','function sellPickupHost('],
 ['function sellWizardSummary(','function sellWizardForm('],
 ['function rememberSellDraft(','function editRepeat('],
 ['function publish(e){','const LAUKUR_AUTH_URL'],
 ['function routeHistoryRows(','function routeHistoryToggle('],
 ['function pickupSelectCity(','function pickupCityKeys('],
 ['function pickupPrefillNearest(','function locatePickup('],
 ['function salePointChooseAddress(','async function salePointCreateSave('],
];
const no=()=>{},addr='Parauga iela 12, Jēkabpils, Jēkabpils novads, LV-5201',rural='“Paraugi”, Ozolu ciems, Ozolu pagasts, Parauga novads, LV-1234';
const point={id:'p',name:'Jēkabpils tirgus',area:addr};
const nodes={pn:{value:'Āboli'},pq:{value:'5'},pu:{value:'kg'},pp:{value:'2'},pl:{value:''},pd:{value:''},pc:{value:''},pointAddress:{},pointAddressResults:{}};
const ctx={console,Intl,Date,Map,Set,clearTimeout:no,pickupTimer:0,pickupRequest:0,pickupGeoPending:false,pickupSearchPending:false,cloudPublishing:false,productPhotoBusy:false,cloudUser:{id:'u'},productPhotoDraft:null,sellDraft:{},salePointsReady:true,salePointsError:false,salePointOrdered:()=>[point],salePointActive:()=>true,pickupCityInput:()=>'<address-input>',pickupForm:()=>'<help>',uiLocale:()=> 'lv-LV',uiText:k=>k,uiHTML:k=>k,esc:s=>String(s??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;'),precisePickup:p=>Number.isFinite(p.lat)&&Number.isFinite(p.lng),chosenProductIcon:()=> '🍎',productCategoryForIcon:()=> 'Augļi',automaticProductIcon:()=> '🍎',productIconSet:new Set(),sellDraftPersist:no,pickupPaintCities:no,updatePickupControls:no,sellPanel:'new',cloudPublishProduct:p=>{ctx.published=p},$:id=>nodes[id]||null,routeHistoryRead:()=>[{id:'r',from:addr,to:'Rīga',star:true}],routeStartGPS:{label:addr,point:[56,25]},from:addr,pickupRows:[{id:'a',address:addr,lat:56,lng:25}],salePointSearchRows:[{id:'a',address:addr,lat:56,lng:25}],salePointDialogStatus:no};
vm.createContext(ctx);
for(const [a,b] of sections){assert(src.includes(a)&&src.includes(b));vm.runInContext(read(a,b),ctx)}
const run=s=>vm.runInContext(s,ctx);
assert.equal(ctx.compactAddress(addr),'Parauga iela 12, Jēkabpils');
assert.equal(ctx.compactAddress(rural),'“Paraugi”, Parauga novads');
assert.equal(ctx.compactAddress('Parauga iela 1, Rīga LV-1000'),'Parauga iela 1, Rīga');
assert.equal(ctx.compactAddress('Rīga'),'Rīga');
assert.equal(ctx.compactAddress('Mana atrašanās vieta'),'Mana atrašanās vieta');
assert.equal(ctx.compactAddress('Parauga iela 1, Rīga, 1000, Latvija'),'Parauga iela 1, Rīga');
const choices=ctx.compactAddressChoices([{address:'Māja, A pagasts, X novads, LV-1234'},{address:'Māja, B pagasts, X novads, LV-1235'}]);
assert.notEqual(choices[0],choices[1]);assert(!choices.join('').includes('LV-'));
assert.equal(ctx.routeStartDisplay(),'Parauga iela 12, Jēkabpils');assert.equal(ctx.from,addr);assert.deepEqual(ctx.routeStartGPS.point,[56,25]);
assert(ctx.routeHistoryRows().includes('★'));assert(!ctx.routeHistoryRows().includes('LV-'));
const loc={id:'a',address:addr,lat:56,lng:25};
ctx.sellDraft={pointId:'p',pointName:point.name,place:addr,pickupLocation:loc,lat:56,lng:25,name:'Āboli',qty:'5',unit:'kg',price:'2'};
const html=ctx.sellPickupHTML(ctx.sellDraft);
assert(html.includes('Jēkabpils tirgus'));assert(html.includes('id="pl" type="hidden"'));assert(!html.includes('readonly'));assert(!html.includes('Aktīvs'));
assert(!ctx.sellWizardSummary(ctx.sellDraft).includes('LV-'));assert(ctx.sellWizardSummary(ctx.sellDraft).includes('Jēkabpils tirgus'));
nodes.pl.value=addr;ctx.publish({preventDefault:no});assert.equal(ctx.published.place,addr);assert(ctx.pickupSelected(ctx.published));
ctx.sellDraft={name:'Āboli'};ctx.pickupRows=[loc];ctx.pickupSelectCity(0);
assert.equal(nodes.pl.value,'Parauga iela 12, Jēkabpils');assert.equal(ctx.sellDraft.place,addr);assert(ctx.pickupSelected(ctx.sellDraft));
ctx.publish({preventDefault:no});assert.equal(ctx.published.place,addr);assert(ctx.pickupSelected(ctx.published));
ctx.sellDraft={};ctx.pickupPrefillNearest([loc]);assert.equal(nodes.pl.value,'Parauga iela 12, Jēkabpils');assert.equal(ctx.sellDraft.place,addr);assert.equal(ctx.sellDraft.pickupAutoCandidate.address,addr);
ctx.rememberSellDraft();assert.equal(ctx.sellDraft.place,addr);
ctx.salePointChooseAddress(0);assert.equal(nodes.pointAddress.value,'Parauga iela 12, Jēkabpils');assert.equal(ctx.salePointSearchChoice.address,addr);
console.log('PASS: compact city/rural labels, ambiguous-address disambiguation, route favorites and GPS, point-only picker, exact address/coordinates retained on publication and verification.');
