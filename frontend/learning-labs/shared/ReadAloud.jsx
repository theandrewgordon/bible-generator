import React,{useEffect,useState} from 'react';
import {readVoice,stopVoice,voiceLabel} from './voice.js';

export function ReadAloud({text,game,label='Read it to me',resetKey}){
 const [status,setStatus]=useState('');
 const [phase,setPhase]=useState('idle');
 useEffect(()=>{
  setStatus('');
  setPhase('idle');
  return ()=>stopVoice();
 },[resetKey,text]);
 const active=phase==='preparing'||phase==='playing';
 function press(){
  if(active)stopVoice();
  else readVoice(text,game,setStatus,undefined,undefined,setPhase);
 }
 return <div className="labs-read-aloud">
  <button type="button" className="subtle labs-voice-button" data-voice={phase} onClick={press}>
   <span aria-hidden="true">{active?'■ ':phase==='replay'?'↻ ':'♫ '}</span>{voiceLabel(phase,label)}
  </button>
  <span className="labs-voice-status" role="status">{status}</span>
 </div>;
}
