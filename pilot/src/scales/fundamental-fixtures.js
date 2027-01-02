// Canonical local footprints of the furnished study perimeter. The same
// descriptors drive collision in appendFundamental and art in buildScale.
// Long counter sides are rotated in the lower hall, upper counters face
// the gallery. All positions avoid entrance, central circle and stair flight.
export const fundamentalFixtures=Object.freeze([
 {id:"west-herbal-workbench",x:-14.55,z:3.5,y:0,w:2.62,d:1.06,yaw:Math.PI/2,kind:"botanical"},
 {id:"west-enchantment-workbench",x:-14.55,z:8.9,y:0,w:2.62,d:1.06,yaw:Math.PI/2,kind:"rune"},
 {id:"east-constellation-workbench",x:14.55,z:-8.7,y:0,w:2.62,d:1.06,yaw:-Math.PI/2,kind:"celestial"},
 {id:"east-alchemy-workbench",x:14.55,z:-1.2,y:0,w:2.62,d:1.06,yaw:-Math.PI/2,kind:"alchemy"},
 {id:"east-crystal-workbench",x:14.55,z:7.8,y:0,w:2.62,d:1.06,yaw:-Math.PI/2,kind:"crystal"},
 {id:"front-west-archive",x:-10.4,z:15.58,y:0,w:2.20,d:.82,yaw:Math.PI,kind:"archive"},
 {id:"front-east-map",x:10.4,z:15.58,y:0,w:2.20,d:.82,yaw:Math.PI,kind:"map"},
 {id:"gallery-west-collection",x:-9.7,z:-14.48,y:6,w:2.74,d:1.12,yaw:0,kind:"collection"},
 {id:"gallery-east-writing",x:9.7,z:-14.48,y:6,w:2.74,d:1.12,yaw:0,kind:"calligraphy"},
 {id:"gallery-east-focus",x:13.75,z:-14.48,y:6,w:2.74,d:1.12,yaw:0,kind:"lens"},
 // Deeper teaching zones flank the quiet central practice path.
 {id:"north-west-mechanics",x:-9.75,z:-9.7,y:0,w:2.56,d:1.16,yaw:0,kind:"mechanical"},
 {id:"north-west-seals",x:-4.9,z:-10.0,y:0,w:2.48,d:1.10,yaw:0,kind:"seals"},
 {id:"north-east-optics",x:4.9,z:-10.0,y:0,w:2.48,d:1.10,yaw:0,kind:"optics"},
 {id:"north-east-minerals",x:9.75,z:-9.7,y:0,w:2.56,d:1.16,yaw:0,kind:"minerals"},
 {id:"west-middling-ink",x:-9.65,z:3.25,y:0,w:2.40,d:1.06,yaw:Math.PI/2,kind:"pigment"},
 {id:"east-middling-sigils",x:9.65,z:3.25,y:0,w:2.40,d:1.06,yaw:-Math.PI/2,kind:"sigils"},
 {id:"west-front-lectern",x:-5.65,z:8.35,y:0,w:2.42,d:1.06,yaw:0,kind:"lectern"},
 {id:"east-front-measuring",x:5.65,z:8.35,y:0,w:2.42,d:1.06,yaw:0,kind:"measuring"},
 {id:"front-west-museum",x:-6.05,z:15.55,y:0,w:2.18,d:.83,yaw:Math.PI,kind:"relic"},
 {id:"front-east-restoration",x:6.05,z:15.55,y:0,w:2.18,d:.83,yaw:Math.PI,kind:"restore"}
].map(Object.freeze));
export function fundamentalFixtureFootprint(f){
 const c=Math.abs(Math.cos(f.yaw)),s=Math.abs(Math.sin(f.yaw));
 return {w:f.w*c+f.d*s,d:f.w*s+f.d*c};
}
