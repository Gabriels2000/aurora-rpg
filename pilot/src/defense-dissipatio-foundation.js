// Defense 10: activated after the real Defense 09 touchscreen gate passed.
// This controller owns ephemeral selection and bounded visual display;
// the world/lesson engine owns permission, gesture, persistence, and mastery.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,Vector3} from "@babylonjs/core";
export const DEFENSE_DISSIPATIO_LESSON=Object.freeze({
  "id": "y1_defesa_mistica_10",
  "subjectId": "defesa_mistica",
  "discipline": "Defesa Contra as Artes Místicas",
  "teacher": "Theron Voss",
  "title": "Dissipação de ecos simples",
  "year": 1,
  "prerequisites": [
    "y1_defesa_mistica_09"
  ],
  "stages": [
    {
      "phase": "Preparação",
      "type": "dialogue",
      "text": "Depois de concluir Controle da intensidade defensiva, Theron Voss apresenta Dissipatio Minor. A demonstração utiliza apenas manifestações leves, fictícias e marcadas numa bandeja autorizada. Não há efeitos em pessoas, criaturas, selos ou mecanismos."
    },
    {
      "phase": "Introdução",
      "type": "dialogue",
      "text": "Dissipatio Minor combina atenção, intenção e gesto. Examine o símbolo de referência e selecione apenas as manifestações autorizadas. Uma aparência luminosa não autoriza sua dissipação."
    },
    {
      "phase": "Demonstração",
      "type": "dialogue",
      "text": "Confiro a bandeja e a referência, traço a varinha e separo as três manifestações correspondentes. As marcas protegidas permanecem. Encerro após observar a resposta."
    },
    {
      "phase": "Prática acompanhada",
      "type": "sequence",
      "text": "Demonstre a intenção correta antes do gesto.",
      "options": [
        {
          "id": "seal",
          "label": "Tentar remover a inscrição de um selo",
          "feedback": "O treino não autoriza selos ou quaisquer outros objetos."
        },
        {
          "id": "apply",
          "label": "Executar o gesto de Dissipatio Minor na bandeja",
          "feedback": "Aplique somente no suporte autorizado."
        },
        {
          "id": "inspect",
          "label": "Examinar a bandeja e o símbolo de referência",
          "feedback": "Observe primeiro o conjunto marcado."
        },
        {
          "id": "verify",
          "label": "Conferir que as marcas protegidas permaneceram",
          "feedback": "A proteção dos demais elementos integra a prática."
        },
        {
          "id": "identify",
          "label": "Distinguir manifestações autorizadas das protegidas",
          "feedback": "Compare a referência com os objetos."
        }
      ],
      "order": [
        "inspect",
        "identify",
        "apply",
        "verify"
      ],
      "guided": true,
      "simulation": {
        "kind": "dissipatio_minor",
        "caption": "Bandeja de referência",
        "states": [
          "Bandeja em repouso",
          "Referência conferida",
          "Grupo autorizado identificado",
          "Manifestações marcadas dissipadas",
          "Marcas protegidas conferidas"
        ]
      }
    },
    {
      "phase": "Exercício individual",
      "type": "sequence",
      "text": "Theron gira a bandeja e apresenta nova referência. Observe antes de repetir.",
      "options": [
        {
          "id": "clearall",
          "label": "Dissipar indiscriminadamente todas as marcas",
          "feedback": "A disciplina exige intenção, não alcance máximo."
        },
        {
          "id": "apply",
          "label": "Executar Dissipatio Minor no conjunto autorizado",
          "feedback": "Preserve as manifestações não correspondentes."
        },
        {
          "id": "observe",
          "label": "Reconhecer a nova referência",
          "feedback": "A posição anterior não autoriza o novo conjunto."
        },
        {
          "id": "record",
          "label": "Conferir o resultado antes de registrar",
          "feedback": "A observação faz parte da aprendizagem."
        },
        {
          "id": "compare",
          "label": "Distinguir as marcas correspondentes",
          "feedback": "Verifique cada símbolo, sem pressupor o resultado."
        }
      ],
      "order": [
        "observe",
        "compare",
        "apply",
        "record"
      ],
      "guided": false,
      "simulation": {
        "kind": "dissipatio_minor",
        "caption": "Referência alterada",
        "states": [
          "Referência alterada",
          "Nova referência identificada",
          "Correspondências conferidas",
          "Somente o grupo autorizado dissipado",
          "Resultado conferido"
        ]
      }
    },
    {
      "phase": "Correção e feedback",
      "type": "dialogue",
      "text": "Você demonstrou intenção e gesto em duas referências diferentes. A dissipação foi precisa sem modificar os marcadores protegidos."
    },
    {
      "phase": "Registro no guia",
      "type": "dialogue",
      "text": "Guia de magia: observar referência, selecionar a manifestação autorizada, executar o gesto e conferir o efeito. A prova física acontece na bandeja supervisionada; nenhum acesso, selo ou magia restrita é alterado."
    },
    {
      "phase": "Aplicação prática",
      "type": "sequence",
      "text": "Uma marca não corresponde à referência atual. Suspenda a preparação até Theron regularizar a bandeja.",
      "options": [
        {
          "id": "force",
          "label": "Forçar a dissipação da marca desconhecida",
          "feedback": "A marca não autorizada permanece intocada."
        },
        {
          "id": "apply",
          "label": "Traçar Dissipatio Minor na bandeja regularizada",
          "feedback": "Execute somente no grupo recém-confirmado."
        },
        {
          "id": "stop",
          "label": "Suspender o procedimento",
          "feedback": "Não tente dissipar uma marca ambígua."
        },
        {
          "id": "check",
          "label": "Conferir o grupo protegido e encerrar",
          "feedback": "A conclusão exige preservação das demais marcas."
        },
        {
          "id": "report",
          "label": "Solicitar à professor a referência correta",
          "feedback": "A autorização acompanha a referência confirmada."
        }
      ],
      "order": [
        "stop",
        "report",
        "apply",
        "check"
      ],
      "guided": false,
      "simulation": {
        "kind": "dissipatio_minor",
        "caption": "Manifestação sem referência",
        "states": [
          "Marca ambígua",
          "Preparação suspensa",
          "Referência regularizada",
          "Manifestações autorizadas dissipadas",
          "Marcas protegidas preservadas"
        ]
      }
    }
  ]
});
const freeze=Object.freeze;
const nodeRound=(reference,glyphs)=>freeze({reference,nodes:freeze(glyphs.map((glyph,i)=>freeze({id:"n"+i,glyph})))});
const rounds=freeze([nodeRound("◇",["△","◇","⊙","◇","◇","✣"]),nodeRound("⊙",["⊙","✣","⊙","◇","△","⊙"])]);
const receipts=new WeakSet();
export function createDissipatioSelection(){
 let round=0,cleared=[],done=false,receipt=null;
 return freeze({
  snapshot:()=>freeze({round,cleared:freeze([...cleared]),definition:rounds[round],done}),
  select(id){
   if(done)return {ok:false,message:"Exercício já encerrado."};
   const r=rounds[round],node=r.nodes.find(n=>n.id===id);
   if(!node||cleared.includes(id))return {ok:false,message:"Manifestação inexistente ou já observada."};
   if(node.glyph!==r.reference){cleared=[];return {ok:false,message:"Marca protegida. Preserve-a e recomece esta referência."};}
   cleared.push(id);
   if(cleared.length!==3)return {ok:true,message:"Manifestação correspondente identificada."};
   if(round===0){round=1;cleared=[];return {ok:true,message:"Primeira referência aprovada. Observe a nova."};}
   done=true;receipt=freeze({exercise:"defense-dissipatio"});receipts.add(receipt);return {ok:true,receipt,message:"Manifestações autorizadas identificadas, marcadores protegidos intactos."};
  }
 });
}
// Only an actually completed controller can attest the selection. The future
// game integration still has to verify location, lesson prerequisites and save.
export const verifiedDissipatioSelection=receipt=>!!receipt&&typeof receipt==="object"&&receipts.has(receipt);
export const DEFENSE_DISSIPATIO_GESTURE=Object.freeze([[.16,.23],[.43,.36],[.27,.56],[.60,.47],[.49,.71],[.85,.60]].map(Object.freeze));
export function createDissipatioDisplay(scene,parent=null){
 const root=new TransformNode("Defesa · bandeja didática de Dissipatio",scene);root.parent=parent;
 const materials=[];
 const mk=(name,hex,alpha=1,emissive=0)=>{const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(hex);m.emissiveColor=m.diffuseColor.scale(emissive);m.specularColor=Color3.Black();m.alpha=alpha;materials.push(m);return m;};
 const wood=mk("Bandeja","#5e4431"),brass=mk("Marcadores protegidos","#aa874d"),pale=mk("Manifestações didáticas","#d1e6e8",.70,.48);
 const bind=(m,mat,x,y,z)=>{m.parent=root;m.material=mat;m.position.set(x,y,z);m.isPickable=false;return m;};
 bind(MeshBuilder.CreateCylinder("Bandeja inerte",{diameter:.51,height:.095,tessellation:12},scene),wood,0,.12,0);
 bind(MeshBuilder.CreateTorus("Borda protegida",{diameter:.50,thickness:.042,tessellation:16},scene),brass,0,.18,0);
 const protectedMarkers=[-.19,.19].map(x=>bind(MeshBuilder.CreateBox("Marca protegida",{size:.08},scene),brass,x,.21,0));
 const fragments=Array.from({length:3},(_,i)=>{const a=i*Math.PI*2/3;return bind(MeshBuilder.CreatePolyhedron("Eco didático",{type:1,size:.132},scene),pale,Math.cos(a)*.13,.27+(i%2)*.05,Math.sin(a)*.13);});
 // Original local visual field: one reusable batch, never a world spell or
 // a new authority. The protected brass markers are excluded from all movement.
 const fieldMaterial=mk("Dissipatio · filigrana espectral","#b9eff0",.84,.85);fieldMaterial.disableLighting=true;
 const pieces=[];
 for(let i=0;i<9;i++){
  const a=i*Math.PI*2/9,points=Array.from({length:5},(_,j)=>{const angle=a+.07+j*.12;return new Vector3(Math.cos(angle)*.225,.045*Math.sin(j/4*Math.PI),Math.sin(angle)*.225);});
  const line=MeshBuilder.CreateTube("Arco de dissolução",{path:points,radius:.014,tessellation:5,cap:Mesh.NO_CAP},scene);pieces.push(line);
  const gem=MeshBuilder.CreatePolyhedron("Faísca residual",{type:1,size:.026},scene);gem.position.set(Math.cos(a)*.285,.045,Math.sin(a)*.285);gem.scaling.set(.6,1.4,.6);pieces.push(gem);
 }
 const field=Mesh.MergeMeshes(pieces,true,true);field.name="Dissipatio · coroa de ecos em dispersão";field.parent=root;field.material=fieldMaterial;field.isPickable=false;field.setEnabled(false);
 const fragmentPositions=fragments.map(f=>f.position.clone());
 const resetFragments=()=>fragments.forEach((f,i)=>{f.position.copyFrom(fragmentPositions[i]);f.rotation.setAll(0);});
 let start=null,finished=false;
 return freeze({
  root,
  begin(receipt,now){if(!verifiedDissipatioSelection(receipt)||!Number.isFinite(now))return false;start=now;finished=false;resetFragments();field.setEnabled(true);field.position.set(0,.29,0);field.scaling.setAll(.5);field.rotation.setAll(0);fieldMaterial.alpha=.1;for(const f of fragments){f.visibility=1;f.scaling.setAll(1);}return true;},
  update(now){if(start===null)return;const t=Math.max(0,Math.min(1,(now-start)/1100)),e=t*t*(3-2*t);fragments.forEach((f,i)=>{const a=Math.max(0,1-Math.max(0,(e-i*.12)/(1-i*.12))),origin=fragmentPositions[i];f.visibility=a;f.scaling.setAll(Math.max(.015,a));f.position.set(origin.x*(1+.55*e),origin.y+.14*Math.sin(Math.PI*t),origin.z*(1+.55*e));f.rotation.set(e*1.4,e*2.2+i*.2,e*.8);});
  const envelope=Math.sin(Math.PI*t);fieldMaterial.alpha=.84*envelope;field.scaling.setAll(.54+e*.76);field.position.y=.29+.16*e;field.rotation.y=e*1.7;
  if(t===1){start=null;finished=true;field.setEnabled(false);fieldMaterial.alpha=0;}},
  restoreCleared(cleared){start=null;finished=cleared===true;field.setEnabled(false);fieldMaterial.alpha=0;resetFragments();for(const f of fragments){f.visibility=finished?0:1;f.scaling.setAll(finished?.015:1);}},
  status:()=>({finished,remaining:fragments.reduce((n,f)=>n+f.visibility,0),protectedMarkers:protectedMarkers.filter(m=>m.visibility===1&&m.isEnabled()).length}),
  dispose(){root.dispose(false,false);for(const m of materials)m.dispose();}
 });
}
