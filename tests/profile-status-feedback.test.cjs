const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const js=fs.readFileSync(require('node:path').join(__dirname,'../laukur.js'),'utf8');
function fn(name,next){return js.slice(js.indexOf('async function '+name+'('),js.indexOf(next,js.indexOf('async function '+name+'(')))}
const save=fn('cloudSaveSchedule','function syncCloudScheduleClock');
const online=fn('cloudStartOnlinePresence','async function cloudPresenceHeartbeat');
let fail=false,feedback=[];
const ctx=vm.createContext({cloudUser:{id:'seller'},cloudOwnScheduleReady:true,cloudScheduleBusy:false,cloudScheduleLoading:false,cloudScheduleEpoch:0,cloudScheduleEditorOpen:false,cloudScheduleMessage:'',cloudOwnSchedule:{mode:'inactive',days:[1]},cloudScheduleDraft:{mode:'active',days:[1]},cloudClient:{from:()=>({upsert:body=>({select:()=>({single:async()=>fail?{error:Error('test')}:{data:body}})})}),rpc:async()=>fail?{error:Error('test')}:{data:{mode:'online',online_session:'session',days:[1]}}},CLOUD_OWN_SCHEDULE_COLS:'*',crypto:{randomUUID:()=>'session'},cloudPaintSchedule:()=>feedback.push(ctx.cloudScheduleMessage),cloudPresenceRemember:()=>{},cloudApplyOwnSchedule:data=>{ctx.cloudOwnSchedule=data},salePointAutoLast:1,db:{products:[]},cloudMarketEpoch:0,cloudMarketLoading:false,cloudLoadMarket:()=>{},cloudScheduleStatus:text=>{ctx.cloudScheduleMessage=text}});
vm.runInContext(save+'\n'+online,ctx);
(async()=>{
 for(const mode of ['active','inactive','timed','schedule']){
  feedback=[];ctx.cloudScheduleDraft={mode,days:[1],hours:2,start:'09:00',end:'17:00'};
  await ctx.cloudSaveSchedule();assert.deepEqual(feedback,['Saglabājam…','']);assert.equal(ctx.cloudOwnSchedule.mode,mode);
 }
 feedback=[];await ctx.cloudStartOnlinePresence();assert.deepEqual(feedback,['Saglabājam…','']);
 fail=true;await ctx.cloudSaveSchedule();assert.match(ctx.cloudScheduleMessage,/Neizdevās saglabāt/);
 await ctx.cloudStartOnlinePresence();assert.match(ctx.cloudScheduleMessage,/Neizdevās ieslēgt/);
 fail=false;ctx.cloudScheduleDraft={mode:'timed',hours:0};await ctx.cloudSaveSchedule();assert.match(ctx.cloudScheduleMessage,/Ievadi ilgumu/);
 console.log('PASS: no duplicate successful-save message for all modes; progress, server errors and validation retained');
})().catch(err=>{console.error(err);process.exitCode=1});
