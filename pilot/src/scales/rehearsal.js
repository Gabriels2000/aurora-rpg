import {firstStations} from "./plans.js";
import {galleryHeight} from "./fundamental.js";
import {clearMagicLine,planLote8Magic} from "../lote8-magic-intent.js";
import {transfigurationPracticeAuthorized,transfigurationPracticeView} from "../transfiguration-practice.js";
export function scaleCast(area,actor,origin,spell,state,blocked){
 const p=firstStations.find(s=>s.id===actor?.id&&s.spell===spell);
 if(!area||!p||!state.registered||Math.hypot(origin.x-p.x,origin.z-area.z-p.z-1.62)>1.12||galleryHeight(area,origin.x,origin.z)>0)return null;
 const target={x:p.x,y:1.65,z:area.z+p.z+.35};
 if(!clearMagicLine(origin,target,blocked,{endpointAllowance:.86}))return null;
 // The existing review authorizer requires demonstrated mastery. This extra
 // rehearsal can only animate local props, never progress an official lesson.
 const review=planLote8Magic({spell,state,mode:"review"});
 return review.ok?{review,target}:null;
}
export function canReviewForm(state){
 return state.registered&&transfigurationPracticeAuthorized(state.lessonProgress,state.accessEvents)&&transfigurationPracticeView(state.lessonProgress).completed>0;
}
