import assert from 'node:assert/strict';
import {secondaryHudTops,agendaHudBounds,mountSecondaryHudStack} from './src/ui/hud-stack.js';
assert.deepEqual(secondaryHudTops(255.90625,44),{controls:262,panel:312});
assert.deepEqual(secondaryHudTops(58+136,44),{controls:200,panel:250});
assert.deepEqual(secondaryHudTops(200.1,55.2),{controls:207,panel:269});
assert.equal(secondaryHudTops(NaN),null);
assert.deepEqual(agendaHudBounds(312,560,640),{panel:312,limit:242});
assert.deepEqual(agendaHudBounds(250,320,390),{panel:218,limit:96});
assert.deepEqual(agendaHudBounds(100,NaN,800),{panel:100,limit:688});
function fixture(legacy){
 let bottom=255.9,height=44,rafId=0,queue=new Map(),writes=[],observeCallback;
 const map={getBoundingClientRect:()=>({width:109,height:bottom-120,bottom})};const buttons={getBoundingClientRect:()=>({height})};
 const root={getElementById:id=>id==='miniMapPanel'?map:buttons,body:{style:{setProperty:(k,v)=>writes.push([k,v])}}};
 const listeners=new Map(),win={requestAnimationFrame:f=>(queue.set(++rafId,f),rafId),cancelAnimationFrame:k=>queue.delete(k),addEventListener:(k,v)=>listeners.set(k,v),removeEventListener:k=>listeners.delete(k)};
 const Obs=class{constructor(fn){observeCallback=fn}observe(){}disconnect(){}};
 if(legacy)win.MutationObserver=Obs;else win.ResizeObserver=Obs;
 const stack=mountSecondaryHudStack(root,win);assert.deepEqual(writes,[['--aurora-map-controls-top','262px'],['--aurora-today-panel-top','312px']]);
 observeCallback();observeCallback();assert.equal(queue.size,legacy?1:0,'modern ResizeObserver settles in its own layout pass; fallback coalesces mutations');let callbacks=[...queue.values()];queue.clear();callbacks.forEach(f=>f());assert.equal(writes.length,2,'no redundant style writes');
 bottom=300.6;height=48;listeners.get('resize')();assert.equal(queue.size,0,'rotated controls must settle before the next paint');assert.deepEqual(writes.slice(-2),[['--aurora-map-controls-top','307px'],['--aurora-today-panel-top','361px']]);listeners.get('resize')();assert.equal(writes.length,4,'resize without geometry change does not write again');
 stack.dispose();assert.equal(listeners.size,0);
}
fixture(false);fixture(true);console.log('HUD_STACK_DYNAMIC_MAP_SIZE_SAFE_GAP_ORIENTATION_NO_REDUNDANT_WRITES_AND_LEGACY_PASS');
