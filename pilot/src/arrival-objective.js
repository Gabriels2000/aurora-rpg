// Read-only bridge between the true arrival gate and the chapter journal.
// It never marks a lesson, mission, day, choice or permission complete.
import {arrivalComplete} from './school-day.js';
export function postArrivalObjective(state,view){
 if(!arrivalComplete(state))return null;
 if(!state.arrivalDayClosed)return {target:null,sector:null,title:'Encerre a chegada',detail:'Matrícula confirmada. Abra Hoje e toque em Encerrar o dia para começar a manhã acadêmica e liberar as aulas.',action:'end-arrival'};
 const focus=view?.campaign?.focus;if(!focus)return {target:null,sector:null,title:'Consulte suas Crônicas',detail:'Veja no Grimório as atividades disponíveis e os requisitos reais desta etapa.',action:'open-journal'};
 return {target:focus.next?.actor??null,sector:focus.next?.sector??null,title:focus.title,detail:focus.next?.label??focus.detail,action:'campaign',missionId:focus.id};
}
