import React from 'react';
import thea from './guide-art/thea.webp';
import mateo from './guide-art/mateo.webp';
import everett from './guide-art/everett.webp';
import bonnie from './guide-art/bonnie.webp';
import rowdy from './guide-art/rowdy.webp';
import millie from './guide-art/millie.webp';
export const GUIDES=[
 ['thea','Thea','Fox','Curious, creative & determined',thea],
 ['mateo','Mateo','Quetzal','Observant, insightful & knowledgeable',mateo],
 ['everett','Everett','Eagle','Bold, discerning & adventurous',everett],
 ['bonnie','Bonnie','Bunny','Cheerful, inquisitive & practical',bonnie],
 ['rowdy','Rowdy','Tennessee Walking Horse','Steadfast, diligent & resourceful',rowdy],
 ['millie','Millie','Black Labrador','Loyal, friendly & persevering',millie],
].map(([id,name,animal,traits,src])=>({id,name,animal,traits,src}));
export const DEFAULT_GUIDE='mateo';
export const GUIDE_MAP=Object.fromEntries(GUIDES.map(guide=>[guide.id,guide]));
export const guideFor=id=>GUIDE_MAP[id]||GUIDE_MAP[DEFAULT_GUIDE];
export function GuideToken({guideId,compact=false}){
 const guide=guideFor(guideId);
 return <span className="geo-guide-token" title={guide.name+' the '+guide.animal}>
  <img src={guide.src} alt={guide.name+' the '+guide.animal} width="46" height="32"/>
  {!compact&&<span>{guide.name}</span>}
 </span>;
}
export function GuidePicker({players,choices,focusId,onFocus,onChoose,collapsed,onToggle,onContinue}){
 const active=players.find(p=>p.id===focusId)||players[0];
 if(!active)return null;
 const chosen=guideFor(choices[active.id]);
 return <section className={'geo-guide-picker'+(collapsed?' is-collapsed':'')} aria-labelledby="geo-guide-title">
  <div className="geo-guide-heading">
   <div className="geo-guide-headline"><span className="geo-guide-compass" aria-hidden="true">✥</span>
    <div><p className="geo-guide-eyebrow">YOUR FAITHSPARKS COMPANIONS</p><h2 id="geo-guide-title">Choose Your Guide</h2>
    <p>Pick a FaithSparks friend to explore the world with you!</p></div>
   </div>
   <button type="button" className="geo-guide-toggle" aria-expanded={!collapsed} onClick={onToggle}>{collapsed?'Change guides':'Hide portraits'}</button>
  </div>
  <div className="geo-guide-summary" aria-live="polite">
   {players.map(player=><button type="button" key={player.id} onClick={()=>{onFocus(player.id);if(collapsed)onToggle()}} className={'geo-guide-player-chip'+(player.id===active.id?' is-current':'')}>
    <GuideToken guideId={choices[player.id]||DEFAULT_GUIDE}/><span>{player.name}</span>
   </button>)}
  </div>
  {!collapsed&&<div id="geo-guide-options">
   {players.length>1&&<div className="geo-guide-player-tabs" role="group" aria-label="Select an explorer to customize">
    {players.map(player=><button type="button" key={player.id} aria-pressed={player.id===active.id} onClick={()=>onFocus(player.id)}>{player.name}</button>)}
   </div>}
   <p className="geo-guide-instruction"><strong>{active.name}:</strong> Your current guide is {chosen.name}. Choose anyone below.</p>
   <div className="geo-guide-grid" role="group" aria-label={'Guide choices for '+active.name}>
    {GUIDES.map(guide=><button type="button" key={guide.id} className={'geo-guide-card'+(guide.id===chosen.id?' is-selected':'')} aria-pressed={guide.id===chosen.id} aria-label={'Choose '+guide.name+' the '+guide.animal+' for '+active.name} onClick={()=>onChoose(active.id,guide.id)}>
      <span className="geo-guide-card-art"><img src={guide.src} alt="" loading="lazy" width="200" height="138"/></span>
      <span className="geo-guide-card-name">{guide.name}</span>
      <span className="geo-guide-card-animal">THE {guide.animal.toUpperCase()}</span>
      <span className="geo-guide-card-traits">{guide.traits}</span>
      <span className="geo-guide-card-check" aria-hidden="true">{guide.id===chosen.id?'✓':'○'}</span>
     </button>)}
   </div>
   <div className="geo-guide-actions"><p>Every guide can explore every trail. Guide choices never change the difficulty or scores.</p>
    <button type="button" onClick={onContinue}>Continue to the Expedition Map →</button>
   </div>
  </div>}
 </section>;
}
