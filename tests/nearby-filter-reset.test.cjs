const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(process.env.KLAUKUR_SOURCE||require('node:path').join(__dirname,'..','laukur.js'),'utf8');
const names=['nearbyResetFilters','nearbyStartCityAuto','nearbyHasFilter','nearbyApplyDefaultScope','marketNearbyAction','drawNearbyRadius','nearbyItems','marketScope'];
function extract(name){
 const lines=source.split('\n'),start=lines.findIndex(l=>l.startsWith('function '+name+'('));
 assert.ok(start>=0,name);
 if(lines[start].endsWith('}'))return lines[start];
 const end=lines.findIndex((l,i)=>i>start&&l==='}');
 assert.ok(end>start,name);
 return lines.slice(start,end+1).join('\n');
}
function scenario(overrides={}){
 const c={page:0,detail:-1,publicSeller:null,nearbyFlowActive:true,nearbyPanel:'filters',
 nearbyFlowPanels:['filters','offers','review','trip'],nearbyScope:'near',nearbyScopeChosen:true,
 nearbyRadius:50,nearbyCity:'',nearbyCityQuery:'',nearbyCityOpen:true,nearbyCityActive:0,
 nearbyCityAuto:false,nearbyCityAutoPhase:'done',nearbyCityAutoRevision:3,nearbyCityStartRadius:25,nearbyCityRadius:30,
 nearbyOpenCategory:'fruit',nearbyProduct:'Zemenes',query:'Zemenes',routeCategorySet:new Set(['fruit']),
 routeCategoryProductFilters:new Map([['fruit',{key:'zemenes'}]]),mapInitialViewportChanged:false,
 mapUserPoint:[56,25],activeMap:{},activeMapMode:0,nearbyRadiusLayer:{remove(){c.removed++}},
 nearbyCityBaseline:()=>25,nearbyCityCenter:()=>[56,25],mapZonePalette:()=>({}),mapSearchZonePane:()=>{},
 mapWorldSummaryMode:()=>false,marketBoundsOf:()=>[[1,2,3,4]],marketViewport:()=>[[4,5,6,7]],
 marketCurrent:null,marketTruncated:false,testOffersEnabled:false,marketContains:()=>true,
 nearbyBaseItems:()=>[{name:'Zemenes',group:'fruit',km:5},{name:'Olas',group:'eggs',km:90}],
 routeCategoryMatches:p=>!c.routeCategorySet.size||c.routeCategorySet.has(p.group),
 nearbyDistance:p=>p.km,nearbyCityMatchProduct:()=>true,marketPointIn:()=>true,
 cloudTrip:new Map([['existing',2]]),routeData:{line:[[56,25]]},radius:5,
 routePicking:()=>false,removed:0,rendered:0,focused:0,render(){c.rendered++;c.drawNearbyRadius()},
 focusMapAround(){c.focused++},go(n){c.page=n;c.render()},
 L:{circle(){return {addTo(){return {remove(){c.removed++},setStyle(){},setLatLng(){},setRadius(){}}}}}},
 ...overrides};
 vm.createContext(c);vm.runInContext(names.map(extract).join('\n'),c);return c;
}
test('second top-level click clears active filters, circle, status and radius query',()=>{
 const c=scenario();assert.equal(c.marketScope().kind,'radius');assert.equal(c.nearbyItems(undefined,true).length,1);
 c.marketNearbyAction();
 assert.equal(c.nearbyFlowActive,false);assert.equal(c.nearbyPanel,'');assert.equal(c.nearbyScope,'all');
 assert.equal(c.nearbyScopeChosen,false);assert.equal(c.nearbyHasFilter(),false);
 assert.equal(c.query,'');assert.equal(c.nearbyProduct,'');assert.equal(c.routeCategorySet.size,0);assert.equal(c.routeCategoryProductFilters.size,0);
 assert.equal(c.nearbyRadiusLayer,null);assert.equal(c.removed,1);assert.equal(c.marketScope().kind,'viewport');
 assert.equal(c.nearbyItems(undefined,true).length,2);assert.equal(c.mapInitialViewportChanged,true);
 assert.equal(c.focused,0);assert.equal(c.nearbyRadius,50);assert.equal(c.cloudTrip.size,1);assert.equal(c.routeData.line.length,1);assert.equal(c.radius,5);
});
test('city mode reset clears city and cancels previous adaptive revision',()=>{
 const c=scenario({nearbyScope:'city',nearbyCity:'Rīga',nearbyCityQuery:'Rīg',nearbyCityAutoRevision:9});
 c.marketNearbyAction();assert.equal(c.nearbyCity,'');assert.equal(c.nearbyCityQuery,'');assert.equal(c.nearbyCityOpen,false);assert.equal(c.nearbyCityActive,-1);assert.equal(c.nearbyCityAutoPhase,'idle');assert.equal(c.nearbyCityAutoRevision,10);assert.equal(c.nearbyRadiusLayer,null);
});
test('minimized filter drawer can still be deactivated',()=>{
 const c=scenario({nearbyPanel:''});c.marketNearbyAction();assert.equal(c.nearbyHasFilter(),false);assert.equal(c.nearbyFlowActive,false);
});
test('closing without GPS does not silently reapply filters when location arrives',()=>{
 const c=scenario({mapUserPoint:null,nearbyRadiusLayer:null});c.marketNearbyAction();c.mapUserPoint=[56,25];assert.equal(c.nearbyApplyDefaultScope(),false);assert.equal(c.nearbyScope,'all');
});
test('reopen starts a fresh nearby search with the preserved radius preference',()=>{
 const c=scenario();c.marketNearbyAction();c.marketNearbyAction();assert.equal(c.nearbyFlowActive,true);assert.equal(c.nearbyPanel,'filters');assert.equal(c.nearbyScope,'near');assert.equal(c.nearbyRadius,50);assert.equal(c.focused,1);assert.ok(c.nearbyRadiusLayer);assert.equal(c.query,'');assert.equal(c.routeCategorySet.size,0);
});
test('explicit reset still restores default radius',()=>{const c=scenario();c.nearbyResetFilters();assert.equal(c.nearbyRadius,20)});
