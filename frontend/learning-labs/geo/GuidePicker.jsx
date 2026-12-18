import React from 'react';
import thea from './guide-art/thea.avif';
import mateo from './guide-art/mateo.avif';
import everett from './guide-art/everett.avif';
import bonnie from './guide-art/bonnie.avif';
import rowdy from './guide-art/rowdy.avif';
import millie from './guide-art/millie.avif';
export const GUIDES=[
 ['thea','Thea','Fox',thea],
 ['mateo','Mateo','Quetzal',mateo],
 ['everett','Everett','Eagle',everett],
 ['bonnie','Bonnie','Bunny',bonnie],
 ['rowdy','Rowdy','Tennessee Walking Horse',rowdy],
 ['millie','Millie','Black Labrador',millie],
].map(([id,name,animal,src])=>({id,name,animal,src}));
export const DEFAULT_GUIDE='mateo';
export const GUIDE_MAP=Object.fromEntries(GUIDES.map(guide=>[guide.id,guide]));
export const guideFor=id=>GUIDE_MAP[id]||GUIDE_MAP[DEFAULT_GUIDE];
export function GuideToken({guideId,compact=false}){
 const guide=guideFor(guideId);
 return <span className="geo-guide-token" title={guide.name+' the '+guide.animal}>
  <img src={guide.src} alt={guide.name+' the '+guide.animal} width="42" height="42"/>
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
    <div><h2 id="geo-guide-title">Choose Your Guide</h2></div>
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
   <div className="geo-guide-grid" role="group" aria-label={'Guide choices for '+active.name}>
    {GUIDES.map(guide=><button type="button" key={guide.id} className={'geo-guide-card'+(guide.id===chosen.id?' is-selected':'')} aria-pressed={guide.id===chosen.id} aria-label={'Choose '+guide.name+' the '+guide.animal+' for '+active.name} onClick={()=>onChoose(active.id,guide.id)}>
      <span className="geo-guide-card-art"><img src={guide.src} alt="" loading="lazy" width="380" height="380"/></span>
      <span className="geo-guide-card-labels"><span className="geo-guide-card-name">{guide.name}</span><span className="geo-guide-card-animal">{guide.animal}</span></span>
      <span className="geo-guide-card-check" aria-hidden="true">{guide.id===chosen.id?'✓':'○'}</span>
     </button>)}
   </div>
  </div>}
  <div className="geo-guide-actions"><button type="button" onClick={onContinue}>Continue to the Expedition Map →</button></div>
 </section>;
}

/* Team identity is independent of learner profiles, including shared-device play. */
export const teamGuideKey=i=>'geo-team-guide-'+i;
export const teamGuideFor=(choices,i)=>guideFor(choices[teamGuideKey(i)]||['thea','mateo'][i]);
export const teamDisplayName=(names,i)=>names[i]?.trim()||['Explorers','Pathfinders'][i];
export function TeamSetup({names,choices,onName,onChoose,onContinue}){
 return <section className="geo-guide-picker geo-team-setup" aria-labelledby="geo-team-setup-title">
  <div className="geo-guide-heading"><div className="geo-guide-headline"><span className="geo-guide-compass" aria-hidden="true">✥</span><h2 id="geo-team-setup-title">Create Your Teams</h2></div></div>
  <p className="geo-team-intro">Give each team a name and choose an animal guide for its adventure.</p>
  <div className="geo-team-setup-grid">
   {[0,1].map(i=>{
    const guide=teamGuideFor(choices,i),name=teamDisplayName(names,i);
    return <section className={'geo-team-setup-card geo-team-color-'+i} key={i} aria-labelledby={'geo-team-title-'+i}>
     <div className="geo-team-setup-heading"><GuideToken guideId={guide.id} compact/><div><span className="geo-team-number">TEAM {i+1}</span><h3 id={'geo-team-title-'+i}>{name}</h3><span className="geo-team-current-guide">Your guide: {guide.name}</span></div></div>
     <label className="geo-team-name-field">Team {i+1} name<input maxLength={24} value={names[i]} placeholder={['Explorers','Pathfinders'][i]} onChange={e=>onName(i,e.target.value)}/></label>
     <div className="geo-team-avatar-grid" role="group" aria-label={'Choose an avatar for team '+(i+1)}>
      {GUIDES.map(g=><button type="button" key={g.id} className={'geo-team-avatar-option'+(g.id===guide.id?' is-selected':'')} aria-pressed={g.id===guide.id} aria-label={'Choose '+g.name+' for team '+(i+1)} onClick={()=>onChoose(teamGuideKey(i),g.id)}><img src={g.src} alt="" width="380" height="380"/><span>{g.name}</span></button>)}
     </div>
    </section>;
   })}
  </div>
  <div className="geo-guide-actions"><button type="button" onClick={onContinue}>Continue to the Expedition Map →</button></div>
 </section>;
}
