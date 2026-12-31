import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {STYLE_CARDS,styleCardFor,styleColorsFor} from './src/aurora-style-cards.js';
import {academicSectors} from './src/academic-sectors.js';
import {houseResidences} from './src/house-residence.js';
import {outdoorDistricts} from './src/outdoor-districts.js';
import {CEREMONY_ID} from './src/ceremony-state.js';
import {CORUJAL_ID} from './src/corujal.js';
import {CLOISTER_ID} from './src/cloister-court.js';
import {SANCTUARY_ID} from './src/sanctuary-plan.js';
import {AERIAL_BRIDGES,isPhysicalAerialBridge} from './src/aerial-bridge.js';
import {annexes} from './src/wildlife-containment-annex.js';
const sectors=new Set(['court','hall','garden',CEREMONY_ID,CORUJAL_ID,CLOISTER_ID,SANCTUARY_ID,...academicSectors.map(x=>x.id),...houseResidences.map(x=>x.sector),...outdoorDistricts.map(x=>x.id),...AERIAL_BRIDGES.filter(b=>isPhysicalAerialBridge(b.id)).map(b=>b.id),...annexes.map(a=>a.id)]);
for(const id of sectors)assert.ok(styleCardFor(id),id);
assert.equal(Object.keys(STYLE_CARDS).length,sectors.size+1);
for(const [id,c] of Object.entries(STYLE_CARDS)){
 assert.equal(c.colors.length,4,id);assert.equal(new Set(c.colors).size,4,id);
 for(const v of c.colors)assert.match(v,/^#[a-f0-9]{6}$/i);
 assert.equal(c.principles.length,3,id);assert.ok(c.avoid.length>=2,id);assert.ok(Object.isFrozen(c.colors));
}
for(const a of academicSectors)for(const r of a.rooms)assert.ok(styleCardFor(a.id,r.id));
assert.equal(styleCardFor('academic-floor-6','biblioteca_proibida'),STYLE_CARDS.biblioteca_proibida);
assert.equal(styleCardFor('fake-room'),null);
for(const house of houseResidences)assert.deepEqual(styleColorsFor(house.sector),[house.stone,house.primary,house.wood,house.accent]);
const manifest=JSON.parse(readFileSync('../docs/assets-manifest.json','utf8'));
const assets=manifest.assets.filter(x=>x.id.startsWith('polyhaven:'));
assert.equal(assets.length,4);
for(const a of assets){
 assert.equal(a.license,'CC0-1.0');assert.match(a.sourceUrl,/^https:\/\/polyhaven\.com\/a\//);
 const b=readFileSync('../'+a.file);assert.equal(b.length,a.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256);
}
console.log('STYLE_CARD_31_ALL_REGISTERED_SECTORS_4_COLORS_3_PRINCIPLES_4_CC0_HASHES_PASS',JSON.stringify({cards:Object.keys(STYLE_CARDS).length,sectors:sectors.size,academicRooms:academicSectors.flatMap(a=>a.rooms).length,assets:assets.map(a=>({id:a.id,bytes:a.bytes}))}));
