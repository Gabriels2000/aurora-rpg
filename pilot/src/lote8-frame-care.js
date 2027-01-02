// Lote 8 review: raw frame cadence, idempotent UI writes and visual-only gait.
// No change to the render loop/RAF, collision, progression, or quality gates.
export function createFrameWindow(capacity=600){
 if(!Number.isInteger(capacity)||capacity<1)throw new RangeError("frame window capacity");
 const values=new Float64Array(capacity);let cursor=0,length=0,total=0;
 return {push(ms){if(!Number.isFinite(ms)||ms<=0)return false;values[cursor]=ms;cursor=(cursor+1)%capacity;length=Math.min(capacity,length+1);total++;return true;},
  snapshot(){const result=new Array(length);const start=(cursor-length+capacity)%capacity;for(let i=0;i<length;i++)result[i]=values[(start+i)%capacity];return result;},
  get length(){return length;},get total(){return total;}};
}
export function setUiText(element,value){if(!element||element.textContent===value)return false;element.textContent=value;return true;}
export function setUiDisplay(element,value){if(!element||element.style.display===value)return false;element.style.display=value;return true;}
export function setUiHidden(element,value){if(!element||element.hidden===value)return false;element.hidden=value;return true;}
export function setUiAttribute(element,name,value){if(!element||element.getAttribute(name)===value)return false;element.setAttribute(name,value);return true;}
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
// Ratio is relative to the existing full-speed clip, not a claim of exact
// foot-contact matching. Only existing authored joint animation is retimed.
export function gaitRate(previous,travel,dt,referenceSpeed=5.6){
 if(!Number.isFinite(dt)||dt<=0||!Number.isFinite(travel)||travel<0||!Number.isFinite(referenceSpeed)||referenceSpeed<=0)return 1;
 const target=clamp(travel/dt/referenceSpeed,.30,1.15);
 const start=Number.isFinite(previous)?clamp(previous,.30,1.15):target;
 return start+(target-start)*(1-Math.exp(-dt*16));
}

// Follow the shortest angular path smoothly, including settling after input
// release. The retained movement direction is visual only; no collision or
// input is changed. A bounded dt keeps low-render-rate turns predictable.
export function settleTravelYaw(current,target,dt){
 if(!Number.isFinite(current)||!Number.isFinite(target)||!Number.isFinite(dt)||dt<=0)return current;
 const delta=Math.atan2(Math.sin(target-current),Math.cos(target-current));
 if(Math.abs(delta)<.005)return current+delta;
 return current+delta*(1-Math.exp(-Math.min(.05,dt)*20));
}
