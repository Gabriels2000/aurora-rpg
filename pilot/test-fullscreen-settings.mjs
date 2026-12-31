import assert from "node:assert/strict";
import {fullscreenCapability,mountFullscreenSettings} from "./src/ui/fullscreen-settings.js";
const safari={navigator:{userAgent:"iPhone Safari",platform:"iPhone"}};
const unsupported={documentElement:{},defaultView:safari};
assert.equal(fullscreenCapability(unsupported).request,null);assert.equal(fullscreenCapability(unsupported).ios,true);
assert.equal(fullscreenCapability({...unsupported,defaultView:{navigator:{platform:"MacIntel",maxTouchPoints:5,standalone:true}}}).standalone,true);
const f=()=>{},prefixed={documentElement:{webkitRequestFullScreen:f},webkitExitFullscreen:f,defaultView:{navigator:{}}};
assert.equal(fullscreenCapability(prefixed).request,f);assert.equal(fullscreenCapability(prefixed).exit,f);
assert.equal(fullscreenCapability({...prefixed,webkitFullscreenEnabled:false}).request,null);
assert.equal(fullscreenCapability({...prefixed,webkitFullscreenElement:{}}).active,true);
class Node {constructor(){this.children=[];this.events={};this.attributes={};this.disabled=false}append(...n){this.children.push(...n)}setAttribute(k,v){this.attributes[k]=v}addEventListener(k,f){this.events[k]=f}}
const doc=new Node();doc.defaultView={navigator:{userAgent:"Chrome"}};doc.createElement=()=>new Node();doc.documentElement={async requestFullscreen(){assert.equal(this,doc.documentElement);doc.fullscreenElement=this;doc.events.fullscreenchange()}};doc.exitFullscreen=async function(){assert.equal(this,doc);doc.fullscreenElement=null;this.events.fullscreenchange()};const host=new Node();
mountFullscreenSettings(doc,host);const [button,status]=host.children[0].children;assert.equal(button.textContent,"Tela cheia");await button.events.click();assert.equal(button.textContent,"Sair da tela cheia");assert.match(status.textContent,/nativa ativa/);await button.events.click();assert.equal(button.textContent,"Tela cheia");
doc.documentElement.requestFullscreen=async()=>{throw Error("Denied")};await button.events.click();assert.match(status.textContent,/não autorizou/);assert.equal(button.attributes["aria-pressed"],"false");
console.log("FULLSCREEN_NATIVE_ENTER_EXIT_FAILURE_PREFIX_WEB_APP_DETECTION_PASS");
