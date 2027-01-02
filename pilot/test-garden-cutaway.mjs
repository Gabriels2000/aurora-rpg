import assert from 'node:assert/strict';
import {NullEngine,Scene,ArcRotateCamera,Vector3} from '@babylonjs/core';
import {makeGreenhouseGarden} from './src/greenhouse-garden.js';
const e=new NullEngine(),s=new Scene(e),c=new ArcRotateCamera('test',1.41,.94,22,new Vector3(0,1.05,5.25),s);s.activeCamera=c;
const n=s.onBeforeRenderObservable.observers.length,g=makeGreenhouseGarden(s),mesh=g.root.getChildMeshes().find(m=>m.name.includes('recortável'));
assert(mesh&&mesh.isVisible);for(const x of [-15,0,15]){
 c.target.set(x,1.05,-1.5);s.onBeforeRenderObservable.notifyObservers(s);assert(!mesh.isVisible);
 for(let i=0;i<4;i++){c.alpha+=Math.PI/2;s.onBeforeRenderObservable.notifyObservers(s);assert(!mesh.isVisible,"camera rotation must not expose roof");}
 c.target.set(x,1.05,5.25);s.onBeforeRenderObservable.notifyObservers(s);assert(mesh.isVisible);
 for(let i=0;i<4;i++){c.alpha+=Math.PI/2;s.onBeforeRenderObservable.notifyObservers(s);assert(mesh.isVisible,"camera rotation must not hide roof outside");}
}
g.dispose();assert.equal(s.onBeforeRenderObservable.observers.filter(o=>!o._willBeUnregistered).length,n);s.dispose();e.dispose();
console.log('GARDEN_ROOF_CUTAWAY_3_INTERIORS_OUTSIDE_AND_OBSERVER_DISPOSAL_PASS');
