import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('./src/main.js',import.meta.url),'utf8');
const between=(a,b)=>{let i=source.indexOf(a);assert(i>=0);let j=source.indexOf(b,i+1);assert(j>i);return source.slice(i,j)};
const snippets=[
 between('function canEnter()','function canVisitGarden()'),
 between('function finishCeremony(house)','let nearbyActor = null;'),
 between('function continuePostCeremonyArrival()','let residencePoseRig=null;'),
 between('function movementBlockedByUI()','function canCastSpell()'),
 between('function saveProgress()','window.__auroraDeviceProfile')
].join('\n');
function fixture({pending=false,chosen=false,prepared=false,room="ceremony",failWallet=false,failStory=false}={}){
 const records=new Map(),events=[],state={modal:false,technical:false,journal:false};
 if(prepared)records.set("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:4,inventory:[],cutsceneCompleted:true}));
 const ctx={console,Date,performance:{now:()=>0},localStorage:{getItem:k=>records.get(k)??null,removeItem:k=>records.delete(k),setItem:(k,v)=>{if((failWallet&&k.includes('economy'))||(failStory&&k.includes('rpg-save')))throw Error('quota');records.set(k,v)}},
 document:{body:{classList:{add(){},contains:()=>state.journal}},getElementById:()=>({open:state.technical}),querySelector:()=>state.modal?{}:null},
 window:{},playerVitals:{hp:100,maxHp:100},healthRecoveryPhase:"idle",hybridCamera:null,pauseMovement:false,dialogOpen:!chosen,restoring:false,transitionBusy:false,progressRestoreComplete:true,
 selectedHouse:chosen?'Aurora':null,questStep:chosen?6:5,registration:0,spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],prepared,postCeremonyArrivalPending:pending,ceremonyActive:room==='ceremony',inside:room==='hall',ceremonyProgress:{answers:['explore','experiment','knowledge']},ceremonyPlan:{courtReturn:{x:0,z:-9}},nearbyActor:{id:'ceremony-basin'},ceremony:{announce:()=>events.push('announcement')},
 dialog:{style:{}},canChooseCeremonyHouse:()=>!ctx.selectedHouse,ceremonyState:()=>({}),clearCeremonyChoices(){},clearDirectionalInput(){},completeSchoolEventObjective:()=>events.push('choice'),updateCornerHud(){},advanceScheduleBlock(){},updateStoryUI(){},
 speak:()=>{ctx.dialogOpen=true;events.push('dialogue')},cornerHud:{setVisible(){}},setStatus(){},afterCourtyardCutsceneStarted:false,hasLocalSector:()=>ctx.inside||ctx.ceremonyActive,
 runSceneTransition:fn=>fn(),placeAtEntrance:()=>{ctx.player.position={x:0,z:-12.1}},showRoom:enabled=>{ctx.inside=enabled;ctx.ceremonyActive=false;events.push('hall')},
 activeRoom:()=>ctx.inside?'hall':ctx.ceremonyActive?'ceremony':'court',atriumSurfaceId:null,atriumReturn:false,aerialBridgeId:null,residenceHouse:null,residencePortalReturn:null,player:{position:{x:0,z:0}},
 storySnapshot:()=>({questStep:ctx.questStep,registration:ctx.registration,selectedHouse:ctx.selectedHouse,...(ctx.postCeremonyArrivalPending?{postCeremonyArrivalPending:true}:{})}),
 saveStory:()=>{try{ctx.localStorage.setItem('aurora-rpg-save-v1',JSON.stringify(ctx.storySnapshot()));return ctx.saveProgress()}catch{return false}},
 mountAfterCourtyardCutscene:options=>ctx.prep=options
 };
 vm.createContext(ctx);vm.runInContext(snippets,ctx);
 return {ctx,records,events,state};
}
const house={id:'Aurora',name:'Casa Aurora',head:'Professor',values:'Curiosidade'};
{
 const {ctx,records,events}=fixture();
 ctx.finishCeremony(house);
 assert.equal(ctx.ceremonyActive,true);assert.equal(ctx.questStep,6);assert.equal(ctx.postCeremonyArrivalPending,true);
 assert.equal(JSON.parse(records.get('aurora-pilot-v1')).room,'court');assert.equal(ctx.canEnter(),false);assert.equal(ctx.continuePostCeremonyArrival(),false);
 ctx.dialogOpen=false;ctx.startAfterCourtyardCutscene();assert.equal(ctx.prep.completionLabel,'Seguir ao térreo da Academia');
 ctx.prep.onComplete({items:[],spent:0,remaining:12});
 assert.equal(ctx.inside,true);assert.equal(ctx.registration,0);assert.equal(ctx.postCeremonyArrivalPending,false);
 assert.equal(JSON.parse(records.get('aurora-pilot-v1')).room,'hall');assert.equal(JSON.parse(records.get('aurora-rpg-save-v1')).postCeremonyArrivalPending,undefined);
 assert.equal(events.filter(x=>x==='choice').length,1);assert.equal(events.filter(x=>x==='hall').length,1);
 console.log('PASS fresh ceremony -> preparation -> hall; preserved admission gate and registration');
}
{
 const {ctx,records}=fixture({chosen:true,pending:true,prepared:true,room:'court'});
 ctx.startAfterCourtyardCutscene();assert.equal(ctx.inside,true);assert.equal(JSON.parse(records.get('aurora-pilot-v1')).room,'hall');assert.equal(ctx.prep,undefined);
 console.log('PASS pending arrival recovery with completed preparation (no repeated cutscene)');
}
{
 const {ctx}=fixture({chosen:true,pending:false,prepared:true,room:'court'});
 ctx.startAfterCourtyardCutscene();assert.equal(ctx.inside,false);
 console.log('PASS legacy courtyard save not teleported');
}
{
 const {ctx,records}=fixture({chosen:true,pending:true,failWallet:true});
 ctx.startAfterCourtyardCutscene();ctx.prep.onComplete({items:[],spent:0,remaining:12});
 assert.equal(ctx.inside,false);assert.equal(ctx.prepared,false);assert.equal(ctx.postCeremonyArrivalPending,true);assert.equal(ctx.dialogOpen,true);assert.equal(records.has('aurora-rpg-economy-v1'),false);
 console.log('PASS failed wallet write leaves preparation pending');
}
{
 const {ctx}=fixture({chosen:true,pending:true});
 ctx.startAfterCourtyardCutscene();ctx.prep.onCancel();
 assert.equal(ctx.inside,false);assert.equal(ctx.dialogOpen,true);assert.equal(ctx.afterCourtyardCutsceneStarted,false);
 console.log('PASS cancellation permits retry without unauthorized entry');
}
{
 const {ctx}=fixture({failStory:true});ctx.finishCeremony(house);
 assert.equal(ctx.questStep,5);assert.equal(ctx.selectedHouse,null);assert.equal(ctx.postCeremonyArrivalPending,false);
 console.log('PASS failed ceremony write preserves original story');
}
{
 const {ctx,state}=fixture({chosen:true,room:'court'});state.journal=true;
 assert.equal(ctx.movementBlockedByUI(),false);
 for(const key of ['pauseMovement','dialogOpen','restoring','transitionBusy']){ctx[key]=true;assert.equal(ctx.movementBlockedByUI(),true,key);ctx[key]=false}
 ctx.playerVitals.recovery={version:1,source:"legacy"};assert.equal(ctx.movementBlockedByUI(),true);delete ctx.playerVitals.recovery;ctx.healthRecoveryPhase="explanation";assert.equal(ctx.movementBlockedByUI(),true);ctx.healthRecoveryPhase="idle";assert.equal(ctx.movementBlockedByUI(),false);
 state.technical=true;assert.equal(ctx.movementBlockedByUI(),true);state.technical=false;
 state.modal=true;assert.equal(ctx.movementBlockedByUI(),true);
 console.log('PASS journal is nonmodal for movement; genuine modals still block');
}
