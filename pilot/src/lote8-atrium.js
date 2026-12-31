import {atriumGroundNearView} from "./lote8-atrium-near.js";
// Original Aurora atrium: one vertical architectural shell around the legacy
// real stair landings. Only existing ground/stair paths are playable. Upper
// galleries are scenic until a height-aware navigation/save contract exists.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexBuffer,Vector3,VertexData} from '@babylonjs/core';
import {GRAND_STAIR,staircaseLandings,grandStairHeight} from './grand-staircase.js';
import {ATRIUM_ELEVATIONS,ATRIUM_UPPER_FLIGHTS,ATRIUM_SWITCHBACK,ATRIUM_BRIDGE} from './lote8-vertical-nav.js';
import {mountAtriumEnvelope,ATRIUM_ENVELOPE_LEVELS,atriumMasonryPixels} from './lote8-atrium-envelope.js';
import {mountLivingStairs} from './lote8-living-stairs.js';
import {mountMagicVeil} from './lote8-magic-veil.js';
import {mountStairwellGallery} from './lote8-stairwell-gallery.js';

const freeze=Object.freeze;
const tiers=ATRIUM_ELEVATIONS;
export const ATRIUM_LEVELS=freeze(tiers.map((height,n)=>freeze({
  number:n+1,height,walkable:n===0,physicalLanding:n===1,
  access:n===0?'hall':n===1?'existing academic-floor-2 permission + interaction':'physical spine only when sequential canonical permission; surrounding balconies scenic',
  gallery:n===0?null:n===1?freeze({segments:freeze([freeze([-13.66,-10.57]),freeze([-4.98,4.98]),freeze([10.57,13.66])]),minZ:-56.95,maxZ:-54.12}):freeze({minX:-13.72,maxX:13.72,minZ:-57.2,maxZ:-54.12})
})));
export const ATRIUM_BOUNDS=freeze({minX:-14.18,maxX:14.60,minZ:-57.27,maxZ:-48.20,minY:0,maxY:26.43});
export const ATRIUM_OVERVIEW=freeze({target:freeze([0,14.6,-50.7]),alpha:Math.PI/2-.17,beta:1.23,minHalfHeight:19,minHalfWidth:16.4});
export const ATRIUM_LOD=freeze({showFromZ:-37,detailsFromZ:-46,rearMargin:1.6,maxBatches:10,maxTriangles:16000});
export function atriumViewState(player,camera,{nearMode=false}={}){
  if(atriumGroundNearView(player,camera,nearMode))return "near";
  if(!player||!camera||![player.x,player.z,camera.z].every(Number.isFinite))return 'hidden';
  // Avoid masking the near player when rotating toward the backside. The
  // legacy facade remains in place; scenic vertical additions are cut away.
  if(player.z>ATRIUM_LOD.showFromZ||camera.z<player.z-ATRIUM_LOD.rearMargin||(Number.isFinite(camera.x)&&Math.abs(camera.x-player.x)>10&&camera.z-player.z<6)||Math.abs(player.x)>15)return 'hidden';
  return player.z<=ATRIUM_LOD.detailsFromZ?'near':'far';
}
export function atriumConnectionEvidence(){return staircaseLandings.map(a=>({id:a.id,x:a.x,z:a.z,height:grandStairHeight(a.x,a.z),destination:a.destination,requiresExistingGate:true}));}

const palette={stone:'#777d83',mortar:'#3e4e5a',limestone:'#aaa9a0',slate:'#314552',walnut:'#513b2e',iron:'#24343b',gold:'#b99555',teal:'#27586a',amber:'#f1b75c',glass:'#73c8c6',pale:'#f3da9d',shadow:'#24343f',green:'#72a18b',violet:'#9290c5',wine:'#713d59',rust:'#ad7950',blueGlass:'#75a9cc',paper:'#c9b483'};
// Geometry batches are vertex colored, avoiding a new atlas/material per
// architectural piece. No procedural light objects or external textures.
// The core used flat vertex colors while the return galleries already shared
// the original masonry. Use those same pixels, sampling the brightest texel
// for fittings, and world-space UVs on masonry (no new texture or draw).
const masonryKeys=new Set(['stone','mortar','limestone','slate','shadow']);
const neutralMasonryUV=(()=>{const {albedo,size}=atriumMasonryPixels();let best=0;for(let i=4;i<albedo.length;i+=4)if(albedo[i]>albedo[best])best=i;const pixel=best/4;return [(pixel%size+.5)/size,(Math.floor(pixel/size)+.5)/size,albedo[best]/255];})();
function builder(scene,mat,name){
  const parts=[];let serial=0;
  function color(mesh,key){
    const c=Color3.FromHexString(palette[key]);const rgba=new Float32Array(mesh.getTotalVertices()*4);
    for(let i=0;i<rgba.length;i+=4){rgba[i]=c.r;rgba[i+1]=c.g;rgba[i+2]=c.b;rgba[i+3]=1;}
    mesh.setVerticesData(VertexBuffer.ColorKind,rgba);mesh.material=mat;parts.push({mesh,key});return mesh;
  }
  function box(key,x,y,z,w,h,d,rz=0,ry=0){const m=MeshBuilder.CreateBox(`${name}-${serial++}`,{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.rotation.z=rz;m.rotation.y=ry;return color(m,key);}
  function cylinder(key,x,y,z,dt,db,h,n=8){const m=MeshBuilder.CreateCylinder(`${name}-${serial++}`,{diameterTop:dt,diameterBottom:db,height:h,tessellation:n},scene);m.position.set(x,y,z);return color(m,key);}
  function beam(key,a,b,w,d){
    const dx=b[0]-a[0],dy=b[1]-a[1];return box(key,(a[0]+b[0])/2,(a[1]+b[1])/2,a[2],w,Math.hypot(dx,dy)+w*.15,d,-Math.atan2(dx,dy));
  }
  // A shallow inlaid panel is flush to its own scenic door, rather than
  // an expensive detached volume. Front-facing only, no invisible back.
  function inlay(key,x,y,z,w,h,diamond=false){
    const m=new Mesh(`${name}-inlay-${serial++}`,scene),p=diamond?[-w/2,0,0,0,-h/2,0,w/2,0,0,0,h/2,0]:[-w/2,-h/2,0,w/2,-h/2,0,w/2,h/2,0,-w/2,h/2,0],idx=[0,2,1,0,3,2],norm=[];
    VertexData.ComputeNormals(p,idx,norm);m.setVerticesData(VertexBuffer.PositionKind,p);m.setVerticesData(VertexBuffer.NormalKind,norm);m.setVerticesData(VertexBuffer.UVKind,[0,0,1,0,1,1,0,1]);m.setIndices(idx);m.position.set(x,y,z);color(m,key);
    const rgba=m.getVerticesData(VertexBuffer.ColorKind);for(let i=0;i<4;i++){const f=[.84,.66,.96,1][i];for(let c=0;c<3;c++)rgba[i*4+c]*=f;}m.setVerticesData(VertexBuffer.ColorKind,rgba);return m;
  }
  function finish(root){
    if(!parts.length)return null;
    for(const {mesh,key} of parts){
      if(!mat.diffuseTexture)continue;
      mesh.computeWorldMatrix(true);const world=mesh.getWorldMatrix(),pos=mesh.getVerticesData(VertexBuffer.PositionKind),nor=mesh.getVerticesData(VertexBuffer.NormalKind),uv=mesh.getVerticesData(VertexBuffer.UVKind),rgba=mesh.getVerticesData(VertexBuffer.ColorKind);
      const stone=masonryKeys.has(key);for(let i=0,j=0,k=0;i<pos.length;i+=3,j+=2,k+=4){
        const w=Vector3.TransformCoordinates(Vector3.FromArray(pos,i),world),n=Vector3.TransformNormal(Vector3.FromArray(nor,i),world).normalize(),ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
        if(stone){if(ay>=ax&&ay>=az){uv[j]=w.x*.47;uv[j+1]=w.z*.47;}else if(ax>=az){uv[j]=w.z*.47;uv[j+1]=w.y*.47;}else{uv[j]=w.x*.47;uv[j+1]=w.y*.47;}}
        else {uv[j]=neutralMasonryUV[0];uv[j+1]=neutralMasonryUV[1];}
        // Match the neighboring architectural envelope's soft directional
        // shading; compensate neutral fittings for the reused stone texel.
        const shade=stone?(key==='limestone'?1.02:1.14):1/neutralMasonryUV[2];
        for(let c=0;c<3;c++)rgba[k+c]=Math.min(1,rgba[k+c]*shade);
      }
      mesh.setVerticesData(VertexBuffer.UVKind,uv);mesh.setVerticesData(VertexBuffer.ColorKind,rgba);
    }
    const mesh=Mesh.MergeMeshes(parts.map(p=>p.mesh),true,true);mesh.name=name;mesh.parent=root;mesh.material=mat;mesh.useVertexColors=true;mesh.hasVertexAlpha=false;mesh.isPickable=false;mesh.checkCollisions=false;mesh.freezeWorldMatrix();return mesh;
  }
  return {box,cylinder,beam,inlay,finish};
}
function rail(b,x0,x1,y,z,detail,finish='gold'){
  const mid=(x0+x1)/2,w=x1-x0;
  b.box('slate',mid,y+.08,z,w,.16,.24);
  b.box('walnut',mid,y+.96,z,w,.14,.17);
  b.box(finish,mid,y+1.035,z,w,.055,.19);
  const segments=Math.max(1,Math.ceil(w/(detail?1.82:2.70)));
  for(let i=0;i<=segments;i++){
    const x=x0+w*i/segments;
    b.box('iron',x,y+.51,z,.095,.9,.10);
    if(detail&&i%2===0)b.box(finish,x,y+1.095,z,.14,.14,.14,Math.PI/4);
    if(i<segments&&(detail||i%2===0)){const xx=x0+w*(i+.5)/segments;
      b.beam('iron',[x+.05,y+.18,z],[x0+w*(i+1)/segments-.05,y+.88,z],.05,.07);
      if(detail&&i%2===0){b.beam('iron',[x+.05,y+.88,z],[x0+w*(i+1)/segments-.05,y+.18,z],.05,.07);b.box(finish,xx,y+.53,z,.19,.19,.066,Math.PI/4);}
    }
  }
}
function arch(b,x,y,z,width,height,detail,round=false){
  const spring=y+height*.48,half=width/2;
  for(const side of [-1,1]){
    b.box('stone',x+side*half,y+(spring-y)/2,z,.32,spring-y,.46);
    b.box('limestone',x+side*half,spring-.05,z,.48,.13,.53);
    let last=[x+side*half,spring,z];
    const n=detail?4:3;
    // Pointed rib. Each segment lies on its previous neighbor (no detached keystone).
    for(let j=1;j<=n;j++){
      const t=j/n,next=[x+side*half*(round?Math.cos(t*Math.PI/2):1-t*t),spring+(y+height-spring)*(round?Math.sin(t*Math.PI/2):t),z];
      b.beam(j%2&&detail?'limestone':'stone',last,next,detail?.24:.28,.43);last=next;
    }
  }
  if(detail)b.box('gold',x,y+height-.025,z+.23,.16,.22,.07,Math.PI/4);
}
function stainedGlass(b,g,x,y,z,w,h,detail,theme){
  // Tall lancet in a deep reveal: panes themselves are colored, modestly
  // emissive, never transparent planes or dynamic lights. Lead bars are solid.
  b.box('shadow',x,y+h*.41,z,w,h*.82,.29);
  const tint=theme.glass==='blue'?'blueGlass':theme.glass;g.box(tint,x,y+h*.41,z+.18,w-.19,h*.82-.17,.033);
  arch(b,x,y,z+.25,w,h,detail,theme.arch==='round');
  b.box('iron',x,y+h*.39,z+.28,.07,h*.78,.085);
  for(const f of detail?[.20,.43,.63]:[.35,.61]){
    b.box('iron',x,y+h*f,z+.28,w-.15,.075,.085);
    g.box(f>.5?'pale':'amber',x,y+h*(f+.09),z+.29,theme.name==='Observatório'?.55:.42,theme.name==='Observatório'?.55:.42,.025,Math.PI/4);
  }
}
// Face-level contrast baked into the existing stair vertex colours. Teaches
// the physical direction via a readable lit tread / darker riser, not new geometry.
export function paintAtriumTread(mesh){
 const n=mesh.getVerticesData(VertexBuffer.NormalKind),rgba=mesh.getVerticesData(VertexBuffer.ColorKind);
 for(let i=0,j=0;i<n.length;i+=3,j+=4){
   const k=n[i+1]>.5?1:n[i+1]<-.5?.76:.86;
   for(let c=0;c<3;c++)rgba[j+c]*=k;
 }
 mesh.setVerticesData(VertexBuffer.ColorKind,rgba);return mesh;
}
function upperFlightGeometry(b,flight,detail){
  const {x,z0,z1,fromY,toY,width,steps,run,rise}=flight,sign=Math.sign(z1-z0);
  const length=Math.hypot(z1-z0,toY-fromY);
  // Treads have exact shared center heights; lower half tread joins the floor.
  b.box('stone',x,fromY-.13,z0+sign*.12,width,.26,.24);
  for(let i=1;i<=steps;i++){
    const y=fromY+i*rise,z=z0+sign*i*run;
    paintAtriumTread(b.box(detail&&i%2===0?'limestone':'stone',x,y-(rise+.07)/2,z,width,rise+.07,run+.015));
  }
  // Solid continuous stringer supports each tread; independent rail posts
  // follow the precise slope, not the floor plane. Angle convention verified
  // by mapping the stair longitudinal direction in y/z.
  const slope=-Math.atan((toY-fromY)/(z1-z0));
  b.box('slate',x,(fromY+toY)/2-.24,(z0+z1)/2,width-.18,.30,length+.25).rotation.x=slope;
  for(const side of [-1,1]){
    const xx=x+side*(width/2-.045);
    b.box('walnut',xx,(fromY+toY)/2+.94,(z0+z1)/2,.10,.14,length+.22).rotation.x=slope;
    for(const i of detail?[0,3,7]:[0,7]){
      const y=fromY+i*rise,z=z0+sign*i*run;
      b.box('iron',xx,y+.44,z,.075,.88,.075);
    }
  }
}
function upperSwitchbacks(b,detail){
  for(const f of ATRIUM_UPPER_FLIGHTS){
    const {lower,upper,landing}=f,bb=landing.bounds,y=landing.height,rich=detail&&f.level<=3;
    upperFlightGeometry(b,lower,rich);upperFlightGeometry(b,upper,rich);
    const x=(bb.minX+bb.maxX)/2,z=(bb.minZ+bb.maxZ)/2,w=bb.maxX-bb.minX,d=bb.maxZ-bb.minZ;
    b.box('stone',x,y-.17,z,w,.34,d);
    b.box('limestone',x,y-.03,bb.maxZ,w+.07,.11,.15);
    rail(b,bb.minX+.08,bb.maxX-.08,y+.03,bb.maxZ-.04,false);
    for(const xx of [bb.minX+.08,bb.maxX-.08]){
      b.box('walnut',xx,y+.96,z,.13,.13,d);
      b.box('iron',xx,y+.48,bb.maxZ-.12,.08,.90,.08);
    }
    // Cantilever a landing into the continuous outer pier, grounded within
    // the existing solid hall side-wall footprint (not its open portal).
    b.box('stone',13.42,y-.43,-49.63,2.35,.23,1.10);
    b.box('slate',14.03,y-.55,-49.05,.38,.44,1.28).rotation.x=.28;
  }
  const top=ATRIUM_ELEVATIONS.at(-1);
  b.box('stone',14.35,top/2,-48.48,.40,top,.40);
  b.box('limestone',14.35,top+.07,-48.48,.45,.14,.47);
}
function populate(b,g,detail){
  // Lower gallery segments flank the two authentic physical landings. They
  // do not overlap either flight, and closed end-rails prevent suggesting a
  // playable continuation. Their undersides are above the ground avatar.
  const firstY=tiers[1];
  for(const [a,c] of ATRIUM_LEVELS[1].gallery.segments){
    const x=(a+c)/2,w=c-a;
    b.box('stone',x,firstY-.16,-55.56,w,.32,2.78);
    b.box('limestone',x,firstY+.025,-54.19,w+.06,.11,.26);
    b.box('mortar',x,firstY-.34,-54.30,w,.16,.44);
    if(a>10){rail(b,12.03,c-.10,firstY+.09,-54.12,detail);b.box('stone',x,firstY-.12,-54.10,w,.24,.24);}
    else rail(b,a+.10,c-.10,firstY+.09,-54.12,detail);
    for(const xx of [a+.10,c-.10]){
      if(a>10&&xx<11){
        // The new physical bridge opens this side only, leaving the two
        // short end guards intact. A separate permission mesh closes it.
        for(const [zz,len] of [[-54.42,.50],[-56.38,.79]]){b.box('walnut',xx,firstY+1.03,zz,.18,.14,len);b.box('iron',xx,firstY+.52,zz,.10,.94,.10);}
      }else{b.box('walnut',xx,firstY+1.03,-55.45,.18,.14,2.62);b.box('slate',xx,firstY+.13,-55.45,.20,.19,2.62);for(const zz of [-54.22,-55.00,-55.80,-56.60])b.box('iron',xx,firstY+.54,zz,.10,.86,.10);}
    }
    // Cantilever corbels transfer visibly into the existing stone end wall.
    // Stay behind ground walkable boundary for the lowest support points.
    const supports=Math.ceil(w/2.30);
    for(let k=0;k<supports;k++){
      const xx=a+w*(k+.5)/supports;
      b.box('stone',xx,firstY-.55,-56.48,.58,.83,.80);
      b.box('limestone',xx,firstY-.38,-55.98,.67,.16,1.61);
      const corbel=b.box('stone',xx,firstY-.46,-56.45,.38,.42,.70);
      corbel.rotation.x=-.39;
    }
  }
  // Bridge slab joins the existing east landing and the proposed spine.
  b.box('stone',10.30,firstY-.15,-55.33,1.16,.30,1.25);
  b.box('slate',10.30,firstY-.25,-55.33,1.18,.13,.78);
  for(const zz of [-55.94,-54.72])rail(b,9.86,10.70,firstY+.04,zz,false);
  // Every higher slab joins the back shell. These six galleries have no
  // actors or collision; the real stair landings remain at 2.86 m.
  for(let i=2;i<ATRIUM_LEVELS.length;i++){
    const y=tiers[i],ceil=i===7?26.1:tiers[i+1],h=ceil-y,rich=detail&&i<=3,theme=ATRIUM_ENVELOPE_LEVELS[i];
    // Full back shell supports the upper arcade. Each slab joins this shell;
    // capacity is explicit, never an isolated wall or floating balcony.
    b.box(i===5?'walnut':i===4?'mortar':'stone',0,y+h/2,-57.08,27.4,h,.34);
    b.box('stone',0,y-.18,-55.64,27.42,.36,3.24);
    b.box('limestone',0,y+.025,-54.22,27.5,.12,.25);
    b.box('mortar',0,y-.37,-54.28,27.45,.14,.36);
    b.box(['stone','stone','slate','teal','rust','walnut','mortar','limestone'][i],0,y-.52,-55.28,27.35,.17,.85);
    // Gallery side returns with end piers and rail. Distinct central bays.
    for(const side of [-1,1]){
      const x=side*13.24;
      if(side<0){
        b.box('stone',x,y-.18,-52.90,1.0,.36,3.04);
        b.box('slate',x,y+h/2,-53.0,.54,h,3.16);
        b.box('limestone',x,y-.1,-51.50,1.19,.18,.26);
        b.box('stone',side*12.7,y+h/2,-54.37,.70,h,.70);
      } // east return hosts the supported stair flights; no wall cuts through its lanes
    }
    for(const x of [-12.7,-8.65,-4.25,4.25,8.65,12.7]){
      b.box('stone',x,y+h/2,-56.30,.54,h,.73);
      b.box('limestone',x,y+.14,-56.24,.78,.25,.94);
      b.box('limestone',x,ceil-.19,-56.24,.87,.24,.94);
      // Vertical heraldic inlay on the pilaster face; color is unique to
      // each academic level, rather than repeating plain gray posts.
      if(detail)b.inlay(['gold','gold','blueGlass','violet','green','paper','teal','pale'][i],x,y+h*.55,-55.925,.15,.53,true);
      if(rich)b.box('gold',x,ceil-.34,-55.82,.65,.075,.11);
    }
    const bays=[-10.68,-6.45,0,6.45,10.68];
    for(const x of bays){
      if(i>=3&&x===10.68)continue; // actual framed sector door replaces this decorative bay
      if(x===0){const width=[0,0,3.12,3.82,3.15,4.12,3.50,4.18][i];stainedGlass(b,g,x,y+.15,-56.82,width,h-.33,rich,theme);}
      else{
        // Recessed lantern-toned gallery bay. Original canon doors remain in
        // their own sectors; these upper panels are scenic, with no actors.
        b.box('shadow',x,y+(h-.22)*.43,-56.84,2.20,(h-.22)*.86,.12);
        b.box(i===4?'rust':i===6?'wine':'walnut',x,y+.80,-56.70,1.65,1.6,.13);
        g.box(theme.glass==='blue'?'blueGlass':theme.glass,x,y+1.65,-56.58,1.43,.48,.038);
        arch(b,x,y+.1,-56.50,i===2?2.25:i===5?2.80:2.53,h-.38,rich,theme.arch==='round');
        if(rich){b.box('gold',x,y+.80,-56.56,.06,1.50,.055);b.box('gold',x+.27,y+.84,-56.50,.11,.19,.07);}
        // Upper and lower field of the door's visible face: original
        // geometric heraldry, never a new door/lock or accessible route.
        const herald=['gold','gold','blueGlass','teal','green','paper','violet','pale'][i];
        if(detail)b.inlay(herald,x,y+.55,-56.632,.89,.59,true);
        if(detail)b.inlay('gold',x,y+1.15,-56.632,.47,.41,true);
      }
    }
    // Two protected lane apertures on levels 3–7; only arrival on level8.
    // Actual closed gate meshes remain conditional, and no ninth flight exists.
    rail(b,-13.37,i<7?10.54:12.13,y+.10,-54.04,rich,['gold','gold','limestone','gold','rust','gold','limestone','gold'][i]);
    if(i<7)b.box('iron',12.10,y+.58,-54.04,.14,.94,.14);
    if(i>=2){
      b.box('walnut',12.12,y+1.12,-56.60,1.42,2.24,.17);
      for(const sign of [-1,1])b.box('stone',12.12+sign*.77,y+1.16,-56.43,.19,2.32,.22);
      b.box('limestone',12.12,y+2.32,-56.43,1.69,.18,.24);
      b.box('gold',12.35,y+1.09,-56.36,.12,.13,.07);
    }
    if(rich){
      for(const x of [-8.65,8.65]){
        b.box('iron',x,y+2.0,-55.68,.075,.55,.075);
        b.box('iron',x,y+1.64,-55.68,.32,.10,.29);
        g.box('amber',x,y+1.83,-55.68,.24,.34,.22);
        b.cylinder('iron',x,y+2.08,-55.68,.07,.38,.17,6);
      }
    }
  }
  upperSwitchbacks(b,detail);
  // Ground-supported facade piers continue from the existing wall foundation
  // to the upper cornice. Their X/Z is outside playable footprints.
  for(const x of [-13.65,13.65]){
    b.box('stone',x,13.12,-56.90,.66,26.24,.60);
    b.box('limestone',x,25.89,-56.84,1.05,.42,.84);
  }
  b.box('slate',0,26.22,-55.73,27.83,.36,3.04);
  b.box('limestone',0,26.39,-54.17,27.88,.08,.25);
  // Original First Light hanging banners on exterior gallery face, no texture.
  for(const [x,i,tint] of [[-10.65,3,'wine'],[8.65,4,'teal'],[-8.65,6,'green'],[5.8,7,'violet']]){
    const y=tiers[i]-.68;
    b.box(tint,x,y,-53.85,1.20,2.12,.075);
    b.box('gold',x,y+1.05,-53.79,1.36,.085,.10);
    for(const s of [-1,1])b.box('gold',x+s*.53,y,-53.79,.055,2.01,.07);
    b.box('gold',x,y-.05,-53.76,.47,.47,.056,Math.PI/4);
    if(detail){b.box('gold',x,y-.05,-53.73,.075,1.04,.065);b.box('gold',x,y-.05,-53.73,.87,.075,.065);}
  }
}
export function mountLote8Atrium(scene,parent){
  const root=new TransformNode('Lote8 • Grande Átrio vertical',scene);root.parent=parent;
  const makeMat=(name,glow=false)=>{const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.White();m.specularColor=Color3.Black();if(glow){m.emissiveColor=new Color3(.34,.28,.18);m.ambientColor=new Color3(.28,.24,.15);}else m.emissiveColor=new Color3(.14,.105,.075);return m;};
  const envelope=mountAtriumEnvelope(scene,root);
  const opaque=makeMat('Átrio • cantaria e guarda-corpo vertex'),glass=makeMat('Átrio • vitral âmbar e teal vertex',true);opaque.diffuseTexture=envelope.masonryAlbedo;
  const variants={};
  for(const key of ['near','far']){
    const node=new TransformNode(`Átrio ${key}`,scene);node.parent=root;
    const b=builder(scene,opaque,`Átrio ${key} • estrutura`),g=builder(scene,glass,`Átrio ${key} • vitrais`);
    populate(b,g,key==='near');const meshes=[b.finish(node),g.finish(node)].filter(Boolean);node.setEnabled(false);variants[key]={node,meshes};
  }
  // Six shared permission batches: bridge/first flight and the five next
  // switches. Each remains closed until its exact contiguous gate permits.
  // Reuse the two existing finish materials; no additional lights/textures.
  const gateMeshes=[];
  for(const level of [3,4,5,6,7,8]){
    const gates=builder(scene,opaque,`Átrio • portões selados percurso ${level}`);
    const gate=(x,y,z,w,depth,alongZ=false)=>{
      const box=(k,dx,dy,ww,hh,dd)=>gates.box(k,alongZ?x:x+dx,y+dy,alongZ?z+dx:z,alongZ?dd:ww,hh,alongZ?ww:dd);
      box('walnut',0,1.03,w,.13,depth);box('slate',0,.12,w,.15,depth);
      for(let i=0;i<=5;i++)box(i===0||i===5?'gold':'iron',-w/2+w*i/5,.54,.085,.94,.095);
    };
    if(level===3)gate(10.67,tiers[1],-55.33,1.20,.15,true);
    gate(ATRIUM_SWITCHBACK.laneA,tiers[level-2],ATRIUM_SWITCHBACK.backZ,1.36,.15,false);
    gate(ATRIUM_SWITCHBACK.laneB,tiers[level-1],ATRIUM_SWITCHBACK.backZ,1.36,.15,false);
    const mesh=gates.finish(root);mesh.setEnabled(false);gateMeshes.push({level,mesh});
  }
  const living=mountLivingStairs(scene,root,opaque);
  const veil=mountMagicVeil(scene,root);
  const gallery=mountStairwellGallery(scene,root);
  let state='hidden',disposed=false,maxPhysicalLevel=2,routeOpen=false;
  function syncGate(){for(const g of gateMeshes)g.mesh.setEnabled(state!=='hidden'&&maxPhysicalLevel<g.level);const show=state!=='hidden';living.setEnabled(show);veil.setEnabled(show);gallery.setEnabled(show);}
  function setVerticalAccessLevel(level){const next=Number.isInteger(level)?Math.max(2,Math.min(8,level)):2;if(next===maxPhysicalLevel)return;maxPhysicalLevel=next;routeOpen=next>=3;syncGate();}
  // Backward-compatible visual control for older tests/callers.
  function setVerticalAccess(open){setVerticalAccessLevel(open===true?3:2);}
  function updateView(player,camera,{nearMode=false}={}){if(disposed)return;const occupied=routeOpen&&player.y>=2.85&&player.x>=8.78&&player.x<=13.70&&player.z>=-56.5&&player.z<=-49.1;const next=occupied?'near':atriumViewState(player,camera,{nearMode});envelope.updateView(player,camera,{active:occupied});if(next!==state){for(const [key,v] of Object.entries(variants))v.node.setEnabled(key===next);state=next;syncGate();}const now=performance.now()*.001;living.update(now);veil.update(now);gallery.update(now);if(state!=='hidden'){const breath=.62+Math.sin(now*.7)*.2;glass.emissiveColor.set(.34*breath,.28*breath,.16*breath);}}
  function snapshot(){const env=envelope.snapshot(),coreActive=state==='hidden'?0:variants[state].meshes.length+gateMeshes.filter(g=>g.mesh.isEnabled()).length,coreBatches=Object.values(variants).reduce((n,v)=>n+v.meshes.length,0)+gateMeshes.length;return {state,levels:ATRIUM_LEVELS.length,physicalLandings:atriumConnectionEvidence(),scenicUpperLevels:8-maxPhysicalLevel,upperFlights:ATRIUM_UPPER_FLIGHTS.length*2,activeBatches:coreActive+env.activeBatches,totalBatches:coreBatches+env.batches,coreActiveBatches:coreActive,coreBatches,triangles:Object.fromEntries(Object.entries(variants).map(([k,v])=>[k,v.meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0)])),lights:0,textureCount:env.textureCount,walkableUpperGaleries:maxPhysicalLevel-2,walkableUpperSpines:maxPhysicalLevel-2,firstRouteOpen:routeOpen,maxPhysicalLevel,gateTriangles:gateMeshes.reduce((n,g)=>n+g.mesh.getTotalIndices()/3,0),activeGateTriangles:gateMeshes.filter(g=>g.mesh.isEnabled()).reduce((n,g)=>n+g.mesh.getTotalIndices()/3,0),gates:gateMeshes.map(g=>({level:g.level,closed:maxPhysicalLevel<g.level,visible:g.mesh.isEnabled()})),envelope:env};}
  return {root,nearReady:()=>!disposed&&root.isEnabled(),updateView,setVerticalAccess,setVerticalAccessLevel,snapshot,dispose(){if(disposed)return;disposed=true;opaque.diffuseTexture=null;envelope.dispose();root.dispose(false,false);veil.dispose();gallery.dispose();opaque.dispose();glass.dispose();}};
}
