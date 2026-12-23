/* OpenAI narration only. Durable shared clips plus bounded on-device Cache Storage. */
const CACHE='faithsparks-learning-voice-v1', pending=new Map(), memory=new Map();
let session=null, audio=null, generation=0;
let releaseControl=null;
export function stopVoice(){
 generation++;
 if(audio){
  audio.onended=audio.onerror=null;
  audio.pause();
  URL.revokeObjectURL(audio.src);
  audio=null;
 }
 const reset=releaseControl;
 releaseControl=null;
 reset?.();
}
export function voiceLabel(phase, initial){
 return ({preparing:'Cancel',playing:'Stop',replay:'Replay',failed:'Try again'})[phase] || initial;
}
async function credentials(){
 if(!session)session=fetch('/labs/voice/session',{credentials:'same-origin',cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('Voice is unavailable.');return r.json()}).catch(e=>{session=null;throw e});
 return session;
}
function normalized(text){return String(text||'').replace(/\s+/g,' ').trim()}
async function clip(text,game){
 const raw=normalized(text);if(!raw||raw.length>1800)throw Error('This passage is too long to read at once.');
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
 // Only the last profile identifier is stored locally, never the session token.
 let profile;
 try{
  profile=(await credentials()).profile||'v1';
  try{localStorage.setItem(CACHE,profile)}catch{}
 }catch{
  try{profile=localStorage.getItem(CACHE)}catch{}
 }
 const key='/labs/voice/cache/'+(profile||'v1')+'/'+Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
 if(memory.has(key)){const blob=memory.get(key);memory.delete(key);memory.set(key,blob);return {blob,saved:true}}
 if(pending.has(key))return pending.get(key);
 const job=(async()=>{
  let cache;try{cache=await caches.open(CACHE);const hit=await cache.match(key);if(hit){const blob=await hit.blob();if(blob.size)return {blob,saved:true}}}catch{}
  const config=await credentials(),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),35000);
  let response;
  try{response=await fetch('/labs/voice/tts',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':config.csrf},body:JSON.stringify({game,text:raw}),signal:controller.signal})}finally{clearTimeout(timer)}
  if(response.status===403)session=null;
  if(!response.ok)throw Error(response.status===429?'Voice is resting. Try again shortly; you can keep playing.':response.status===409?'This voice clip is being prepared. Try again shortly.':'Voice is unavailable right now. You can keep playing.');
  if(!response.headers.get('Content-Type')?.startsWith('audio/'))throw Error('Voice is unavailable.');
  const blob=await response.blob();if(!blob.size||blob.size>2000000)throw Error('Voice is unavailable.');
  memory.set(key,blob);if(memory.size>40)memory.delete(memory.keys().next().value);
  try{if(cache){await cache.put(key,new Response(blob,{headers:{'Content-Type':'audio/mpeg'}}));const keys=await cache.keys();for(const old of keys.slice(0,Math.max(0,keys.length-150)))await cache.delete(old)}}catch{}
  return {blob,saved:response.headers.get('X-TTS-Cache')==='HIT'};
 })();pending.set(key,job);try{return await job}finally{pending.delete(key)}
}
// The active control owns the playback state. A canceled clip may still be
// cached, but its late response cannot start audio or update another prompt.
export async function readVoice(text,game,onStatus=()=>{},done=()=>{},failed=()=>{},onPhase=()=>{}){
 stopVoice();
 const token=generation;
 releaseControl=()=>{onStatus('');onPhase('idle')};
 onPhase('preparing');
 onStatus('Preparing OpenAI voice…');
 let url=null,player=null;
 function finish(ok,message){
  if(token!==generation || (player && audio!==player))return;
  if(player)player.onended=player.onerror=null;
  if(url)URL.revokeObjectURL(url);
  audio=null;
  releaseControl=null;
  onStatus(message);
  onPhase(ok?'replay':'failed');
  if(ok)done();else failed();
 }
 try{
  const result=await clip(text,game);
  if(token!==generation)return;
  url=URL.createObjectURL(result.blob);
  player=audio=new Audio(url);
  player.onended=()=>finish(true,'OpenAI voice · saved for replay');
  player.onerror=()=>finish(false,'Audio could not play. Tap to retry.');
  await player.play();
  if(token!==generation||audio!==player)return;
  onPhase('playing');
  onStatus(result.saved?'OpenAI voice · playing saved audio':'OpenAI voice · playing');
 }catch(e){
  finish(false,e.name==='AbortError'?'Voice took too long. Tap to try again.':e.message);
 }
}
export function attachVoice(button,game,text){
 if(!button)return;
 const status=document.createElement('span');
 status.className='labs-voice-status';
 status.setAttribute('role','status');
 button.after(status);
 const initial=button.textContent, label=button.getAttribute('aria-label');
 let phase='idle';
 function update(next){
  phase=next;
  button.dataset.voice=phase;
  button.textContent=voiceLabel(phase,initial);
  if(label)button.setAttribute('aria-label',voiceLabel(phase,label));
 }
 button.addEventListener('click',()=>{
  if(phase==='playing'||phase==='preparing'){stopVoice();return}
  readVoice(typeof text==='function'?text():text,game,value=>status.textContent=value,undefined,undefined,update);
 });
 return ()=>{if(phase==='playing'||phase==='preparing')stopVoice();update('idle');status.textContent=''};
}
window.addEventListener('pagehide',stopVoice);
