import {labsStorage} from '../../../static/js/labs-storage.js';
import React,{useReducer,useEffect,useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {Family} from '../shared/Family.jsx';
import {QuickStart,LearningSummary,PracticeOptions} from '../shared/widgets.jsx';
import {outcomeCounts} from '../shared/practice.js';
import data from './data.json';
import alegreyaLicense from './fonts/Alegreya-OFL.txt?url';
import usAtlasLicense from './licenses/us-atlas-LICENSE.txt?url';
import {placeBranches,placeQuestions} from './places.js';
import europeMap from './region-maps/europe.webp';
import unitedStatesMap from './region-maps/united-states.webp';
import {ReadAloud} from '../shared/ReadAloud.jsx';
import {stopVoice} from '../shared/voice.js';
import {matchesTerm} from './answers.js';
import {initial,reducer,restore,shuffled,reviewIds,activeLearner,playingLearners,selectPracticeIds} from './logic.js';
import {LocationMap} from './LocationMap.jsx';
import {wisdomForQuestion} from './wisdom.js';
import {CapitalMap} from './CapitalMap.jsx';
import {ExpeditionMap,TrailMap} from './ExpeditionMap.jsx';
import './art.css';import './style.css';import './adventure.css';import './board.css';
import {gamePlayerId, mountPlayers, profiles, selectedPlayers} from '../../../static/js/labs-players.js';
import '../../../static/js/labs-players.css';
import './identity.css';
import {GUIDE_MAP,guideFor,GuidePicker,GuideToken,TeamSetup,teamGuideFor,teamGuideKey,teamDisplayName} from './GuidePicker.jsx';
import './guides.css';
import './art-replacements.css';
const DEFAULT_SESSION_LENGTH=20;
const all=[...data.quest,...data.compare,...placeQuestions],byId=new Map(all.map(q=>[q.id,q])),termTopics=new Map(data.quest.map(q=>[q.answer.toLowerCase(),q.topic]));
const placeArtwork=import.meta.glob('./place-art/*.webp',{eager:true,query:'?url',import:'default'});
const regionalMaps={
 europe:{src:europeMap,alt:'Watercolor map of Europe showing its coastlines, islands, and mountain ranges.'},
 usa:{src:unitedStatesMap,alt:'Watercolor map of the United States with terrain and insets for Alaska and Hawaii.'},
};
function Picture({art,src,label,capitalMap}){
 if(capitalMap)return <CapitalMap map={capitalMap}/>;
 return <div className={art?'landscape '+art:'landscape place-landscape'} style={src?{backgroundImage:`url(${src})`}:undefined} role="img" aria-label={'Illustrated setting for '+label}/>;
}
function playerSettings(state, selected, roster) {
 const ids=selected.map(player=>gamePlayerId(player,'geo'));
 const names=Object.fromEntries(roster.map(player=>[gamePlayerId(player,'geo'),player.name]));
 return {type:'player-selection',ids,names,teams:state.playMode==='teams'};
}
function currentPlayerSettings(state){
 const roster=profiles();
 const preferred=(state.roundPlayers||playingLearners(state)).flatMap(id=>roster.find(player=>gamePlayerId(player,'geo')===id)?.id||[]);
 return playerSettings(state,selectedPlayers('geo',4,preferred),roster);
}
function restoreGame(){
 let saved=initial;
 try{saved=restore(labsStorage.getItem('faithsparks.geo.v2'))}catch{}
 const action=currentPlayerSettings(saved);
 // A paused expedition retains its own players until it is resumed or replaced.
 return saved.session ? {...saved,learnerNames:{...saved.learnerNames,...action.names}} : reducer(saved,action);
}
function ExpeditionPlayers({state,dispatch}){
 const root=useRef(null);
 const current=useRef(state);
 current.current=state;
 useEffect(()=>{
  const roster=profiles();
  const preferred=(current.current.roundPlayers||playingLearners(current.current)).flatMap(id=>roster.find(player=>gamePlayerId(player,'geo')===id)?.id||[]);
  return mountPlayers(root.current,{game:'geo',limit:4,preferred,roleName:'explorer',legend:'Today’s Explorers',onChange:(selected,players)=>{
   dispatch(playerSettings(current.current,selected,players));
  }});
 },[dispatch]);
 return <div ref={root}/>;
}
function App(){
 const [s,dispatch]=useReducer(reducer,initial,restoreGame);
 const lens=useRef(null),lensTrigger=useRef(null),regionPanel=useRef(null);
 const [inputNotice,setInputNotice]=useState('');
 const [reveal,setReveal]=useState(false),[storage,setStorage]=useState(true),[length,setLength]=useState(DEFAULT_SESSION_LENGTH);
 const [worldOpen,setWorldOpen]=useState(false);
 // Guide selection and the expedition map are separate, bookmarkable steps of setup.
 // Keep this outside the saved expedition reducer so no scores or trail choices are reset.
 const [setupStage,setSetupStage]=useState(()=>window.location.hash==='#expedition-map'?'map':'guides');
 const showSetupStage=stage=>{
  const hash=stage==='map'?'#expedition-map':'#choose-your-guide';
  if(window.location.hash!==hash)window.history.pushState({geoSetupStage:stage},'',window.location.pathname+window.location.search+hash);
  setSetupStage(stage);
  if(stage==='guides')setGuidesCollapsed(false);
  window.scrollTo({top:0,behavior:'instant'});
 };
 useEffect(()=>{
  const syncStage=()=>{
   const stage=window.location.hash==='#expedition-map'?'map':'guides';
   setSetupStage(stage);
   if(stage==='guides')setGuidesCollapsed(false);
  };
  window.addEventListener('popstate',syncStage);
  window.addEventListener('hashchange',syncStage);
  return ()=>{window.removeEventListener('popstate',syncStage);window.removeEventListener('hashchange',syncStage)};
 },[]);
 const [guideChoices,setGuideChoices]=useState(()=>{
  try{
   const values=JSON.parse(labsStorage.getItem('faithsparks.geo.guides.v1')||'{}');
   return values&&typeof values==='object'&&!Array.isArray(values)?Object.fromEntries(Object.entries(values).filter(([id,guide])=>typeof id==='string'&&GUIDE_MAP[guide])):{};
  }catch{return {}}
 });
 const [guideFocus,setGuideFocus]=useState(null);
 const [guidesCollapsed,setGuidesCollapsed]=useState(false);
 const [instructionsOpen,setInstructionsOpen]=useState(false);
 const [celebration,setCelebration]=useState(null);
 const chooseGuide=(id,guide)=>{if(!GUIDE_MAP[guide])return;setGuideChoices(current=>({...current,[id]:guide}))};
 const chosenGuide=id=>guideFor(guideChoices[id]);

 const branch=placeBranches[s.branch];
 const chooseTopic=value=>{
  setWorldOpen(false);
  dispatch({type:'branch',branch:'vocabulary'});
  dispatch({type:'filter',key:'topic',value});
 };
 const place=s.place||'all';
 const placeDeck=branch?placeQuestions.filter(q=>q.branch===s.branch&&(place==='all'||q.place===place)):[];
 const eligible=branch?placeDeck:data[s.mode].filter(q=>(s.level==='all'||q.level===s.level)&&(s.topic==='all'||!s.topic||(s.mode==='compare'?q.terms.some(term=>termTopics.get(term.toLowerCase())===s.topic):q.topic===s.topic)));
 const deck=(s.session?.ids||eligible.map(q=>q.id)).map(id=>byId.get(id)).filter(Boolean);
 const index=deck.length?s.index%deck.length:0,q=deck[index]||data[s.mode][0],isQuest=Array.isArray(q.clues),result=s.answers[q.id];
 const mapQuestion=!!q.locations, typedResponse=!mapQuestion&&s.response==='type';
 const explanation=q.explanation??q.clues?.[2];
 const placeImage=placeArtwork[`./place-art/${q.id}.webp`];
 const typed=s.answerDrafts?.[q.id]||'',setTyped=value=>dispatch({type:'draft',id:q.id,value});
 const person=activeLearner(s),label=id=>s.learnerNames[id]||'Learner';
 const multiplayer=s.playMode!=='solo',teamMode=s.playMode==='teams';
 const roster=playingLearners(s), names=teamMode?s.names.map((_,i)=>teamDisplayName(s.names,i)):roster.map(label);
 const scoringGuide=i=>teamMode?teamGuideFor(guideChoices,i):chosenGuide(roster[i]||person);
 const activeGuide=scoringGuide(s.team);
 const highScore=Math.max(...s.scores), leaders=names.filter((_,i)=>s.scores[i]===highScore);
 const {verse:wisdomVerse,reference:wisdomReference,connection:wisdomConnection}=wisdomForQuestion(q);
 const foxGuide=<aside className="fox-guide" aria-label={activeGuide.name+" accompanies your journey"}><div className="guide-portrait"><img src={activeGuide.src} alt={activeGuide.name+" the "+activeGuide.animal}/></div><div className="guide-speech" aria-live="polite"><small>WISDOM FOR THE JOURNEY · {activeGuide.name.toUpperCase()}</small><p>{wisdomVerse} <span>— {wisdomReference} (KJV)</span> {wisdomConnection}</p></div></aside>;
 const answerChoices=<div className={'answer-choices'+(mapQuestion?' location-choices':'')} aria-label="Answer choices">{(q.choices||[]).map((c,i)=><button key={c} disabled={!!result||reveal} className={result&&result.outcome!=='skipped'?(c===q.answer?'correct-answer':result.selected===c?'wrong-answer':''):''} onClick={()=>award(c===q.answer?4-s.clue:0,c===q.answer,c)}>{!mapQuestion&&<span>{String.fromCharCode(65+i)}</span>}{c}</button>)}</div>;
 const resetScores=<button className="text-button" disabled={!s.scores.some(Boolean)} onClick={()=>dispatch({type:'reset-scores'})}>Reset scores to 0</button>;
 const nextSelection=currentPlayerSettings(s);
 const expeditionGuides=nextSelection.teams?[0,1].map(i=>({id:teamGuideKey(i),name:teamDisplayName(s.names,i),guide:teamGuideFor(guideChoices,i)})):nextSelection.ids.map(id=>({id,name:nextSelection.names[id]||label(id),guide:chosenGuide(id)}));
 const playerMode=!nextSelection.teams&&nextSelection.ids.length>1;
 const completeRounds=Math.floor(eligible.length/nextSelection.ids.length);
 const enoughQuestions=eligible.length>0&&(!playerMode||completeRounds>0);
 const freshCount=Math.min(DEFAULT_SESSION_LENGTH,playerMode?completeRounds:eligible.length);
 const freshLabel=freshCount?`Ready to explore · ${freshCount} ${playerMode?'per player':freshCount===1?'question':'questions'} →`:'Ready to explore →';
 const startFresh=()=>start(false,s.learner,DEFAULT_SESSION_LENGTH);
 const reviewFor=learner=>reviewIds(s,learner).filter(id=>{
  const card=byId.get(id);
  return !!card&&(branch?card.branch===s.branch&&(place==='all'||card.place===place):!card.branch);
 });
 const pending=reviewFor(s.learner);
 const start=(review=false,learner=s.learner,count=Number(length))=>{
  if(!review&&!enoughQuestions)return;
  const nextPlayers=review?[learner]:nextSelection.teams?roster:nextSelection.ids;
  const questionCount=!review&&playerMode?(count?Math.min(count,completeRounds):completeRounds)*nextPlayers.length:count;
  const ids=review?shuffled(reviewFor(learner)).slice(0,DEFAULT_SESSION_LENGTH):selectPracticeIds(eligible,nextPlayers.length>1?nextPlayers.reduce((merged,id)=>{for(const [key,record] of Object.entries(s.progress[id]||{})){const prior=merged[key]||{};merged[key]={right:(prior.right||0)+(record.right||0),assisted:(prior.assisted||0)+(record.assisted||0),wrong:(prior.wrong||0)+(record.wrong||0),skipped:(prior.skipped||0)+(record.skipped||0)}}return merged},{}):s.progress[nextPlayers[0]],questionCount);
  if(ids.length){
   if(!review)dispatch(nextSelection);
   dispatch({type:'start',ids,review,learner:review?learner:nextSelection.ids[0]});
  }setReveal(false)
 };
 const skipped=Object.values(s.answers).filter(a=>a.outcome==='skipped').length;
 const counts=outcomeCounts(Object.values(s.answers).map(a=>a.outcome|| (a.correct?'right':'wrong')));
 const cumulative=Object.values(s.progress[s.learner]||{}).reduce((n,r)=>({independent:n.independent+(r.right||0),helped:n.helped+(r.assisted||0),review:n.review+(r.wrong||0)+(r.skipped||0)}),{independent:0,helped:0,review:0});
 useEffect(()=>{try{labsStorage.setItem('faithsparks.geo.v2',JSON.stringify({...s,history:s.history.slice(-5)}));}catch{setStorage(false)}},[s]);
 useEffect(()=>{try{labsStorage.setItem('faithsparks.geo.guides.v1',JSON.stringify(guideChoices))}catch{setStorage(false)}},[guideChoices]);
 useEffect(()=>{stopVoice();setInputNotice('');setReveal(false);setCelebration(null);if(s.screen==='play'){const heading=document.querySelector('.mystery-board h2');heading?.setAttribute('tabindex','-1');heading?.focus({preventScroll:true});document.querySelector('.atlas-hero')?.scrollIntoView({block:'start',behavior:'auto'})}},[q.id,s.screen]);
 useEffect(()=>{if(s.screen==='summary')document.querySelector('.expedition-results h2')?.focus()},[s.screen]);
 useEffect(()=>{if(result)document.querySelector('.discovery')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})},[q.id,result]);
 useEffect(()=>{if(s.screen==='play'&&s.clue>1)document.querySelectorAll('.opened-clue').item(s.clue-1)?.focus({preventScroll:true})},[s.clue]);
 useEffect(()=>{stopVoice()},[s.clue]);
 useEffect(()=>()=>stopVoice(),[]);
 const award=(points,correct,selected=null)=>{
  if(result)return;
  if(correct&&points>0)setCelebration({id:q.id,team:s.team,points});
  dispatch({type:'award',id:q.id,points,correct,selected});setReveal(true);
 };
 const celebrating=!!(celebration&&celebration.id===q.id&&result?.correct&&result.points>0&&result.team===celebration.team);
 const earnedGuide=result?scoringGuide(result.team):activeGuide;
 const chooseMarker=number=>{if(!result&&!reveal)award(number===q.answer?4-s.clue:0,number===q.answer,number)};
 const next=()=>{if(!result)dispatch({type:'skip',id:q.id,points:0,correct:false});dispatch({type:'next',length:deck.length});setReveal(false)};
 const returnHome=()=>{stopVoice();setCelebration(null);dispatch({type:'home'});showSetupStage('guides')};
 const homeLink=<button type="button" className="geo-return-home" onClick={returnHome}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M2 11 12 2l10 9h-3v10h-5v-6h-4v6H5V11z"/></svg>Return to Home</button>;
 const learnerSelect=(id,value,onChange)=><label className="geo-field" htmlFor={id}>Learner<select id={id} value={value} onChange={e=>onChange(e.target.value)}>{profiles().map(player=>[gamePlayerId(player,'geo'),player.name]).map(([id,name])=><option key={id} value={id}>{name||'Learner'}</option>)}</select></label>;
 return <><Family game="geo"/><main className={"atlas "+(s.screen==='play'?'on-expedition':'')}><header className={'atlas-hero'+(s.screen==='home'&&setupStage==='guides'?'':' atlas-hero-compact')}><div className="atlas-title"><h1><span>Geo</span>{' '}<span>You Know</span></h1><p>Explore the World, One Clue at a Time</p></div>{s.screen==='play'&&<nav className="geo-play-navigation" aria-label="Expedition navigation"><button type="button" className="geo-stage-back" onClick={()=>{stopVoice();dispatch({type:'home'});showSetupStage('map')}}>Pause practice</button>{homeLink}</nav>}</header>
 {s.screen==='summary'&&<nav className="geo-home-navigation" aria-label="Return to Geo You Know home">{homeLink}</nav>}
 {s.screen==='home'?<section className={"geo-home expedition-home "+(setupStage==='map'?'geo-map-stage':'geo-guides-stage')}>
 {setupStage==='guides'?<div className="geo-setup-layout">
 <aside className="expedition-setup geo-setup-sidebar" aria-labelledby="geo-how-to-heading">
  <div className="geo-how-to-header">
   <span className="geo-guide-compass" aria-hidden="true">✥</span>
   <h2 id="geo-how-to-heading">How to Play</h2>
   <button type="button" className="geo-instructions-toggle" aria-expanded={instructionsOpen} aria-controls="geo-instructions" onClick={()=>setInstructionsOpen(open=>!open)}>{instructionsOpen?'Hide steps':'Show steps'}</button>
  </div>
  <div id="geo-instructions" className={'geo-instructions'+(instructionsOpen?' is-open':'')}>
   <ol className="geo-instructions-list">
    <li><span className="geo-step-number" aria-hidden="true">1</span><span>Choose your explorers and guides.</span></li>
    <li><span className="geo-step-number" aria-hidden="true">2</span><span>Choose a place, trail and question type on the Expedition Map.</span></li>
    <li><span className="geo-step-number" aria-hidden="true">3</span><span>Select <strong>Ready to explore</strong> and begin!</span></li>
   </ol>
   <p className="geo-instructions-note">Every guide can explore every trail.</p>
  </div>
  <div className="geo-explorer-settings">
  <ExpeditionPlayers state={s} dispatch={dispatch}/>
  <label className="geo-field">Scoring<select value={s.playMode==='teams'?'teams':'players'} onChange={e=>{
   const players=profiles();
   const preferred=(s.roundPlayers||[s.learner]).flatMap(id=>players.find(player=>gamePlayerId(player,'geo')===id)?.id||[]);
   dispatch(playerSettings({playMode:e.target.value},selectedPlayers('geo',4,preferred),players));
  }}><option value="players">Individual explorers</option><option value="teams">Two teams</option></select></label>
  </div>
 </aside>
 {nextSelection.teams?<TeamSetup names={s.names} choices={guideChoices} onName={(team,value)=>dispatch({type:'name',team,value})} onChoose={chooseGuide} onContinue={()=>showSetupStage('map')}/>:<GuidePicker players={nextSelection.ids.map(id=>({id,name:nextSelection.names[id]||label(id)}))} choices={guideChoices} focusId={guideFocus} onFocus={setGuideFocus} onChoose={chooseGuide} collapsed={guidesCollapsed} onToggle={()=>setGuidesCollapsed(open=>!open)} onContinue={()=>showSetupStage('map')}/>} 
 </div>:<>
 <nav className="geo-map-stage-header" aria-label="Expedition map navigation">
  <div className="geo-stage-context">
   <button type="button" className="geo-stage-back" onClick={()=>showSetupStage('guides')}>← Back to Choose Your Guide</button>
  </div>
  <div className={'geo-stage-explorers'+(expeditionGuides.length>1?' geo-stage-multiple':'')} aria-label="Your explorers">
   {expeditionGuides.map(({id,name,guide})=>{
    return <div className="geo-stage-explorer" key={id}>
     <GuideToken guideId={guide.id} compact/>
     <div className="geo-stage-guide-details">
      <span className="geo-stage-guide-ribbon">Your Guide</span>
      <strong className="geo-stage-guide-name">{guide.name}</strong>
      <span className="geo-stage-guide-player">guiding {name}</span>
     </div>
    </div>;
   })}
  </div>
  {homeLink}
 </nav>
 <ExpeditionMap topic={s.topic||'all'} mode={s.mode} onTopic={chooseTopic} onMode={value=>dispatch({type:'filter',key:'mode',value})} onStart={startFresh} onResume={()=>dispatch({type:'resume'})} resume={!!s.session&&s.rounds<s.session.ids.length} pending={pending.length} available={enoughQuestions?eligible.length:0} needsMoreQuestions={eligible.length>0&&!enoughQuestions} startLabel={freshLabel} onReview={()=>start(true)} worldOpen={worldOpen||!!branch} onWorld={()=>setWorldOpen(true)} branch={branch} trail={place} onTrail={value=>dispatch({type:'filter',key:'place',value})} regionPanelRef={regionPanel} regions={Object.entries(placeBranches).map(([id,entry])=><button key={id} aria-pressed={s.branch===id} onClick={()=>{
  dispatch({type:'branch',branch:id});
  requestAnimationFrame(()=>regionPanel.current?.focus());
 }}>{entry.name}</button>)}/>
 <PracticeOptions label="More Say in How You Play"><div className="geo-option-grid">{!branch&&<><label>Practice<select value={s.mode} onChange={e=>dispatch({type:'filter',key:'mode',value:e.target.value})}><option value="quest">Vocabulary Quest</option><option value="compare">Compare & Contrast</option></select></label><label>Explore a theme<select value={s.topic||'all'} onChange={e=>dispatch({type:'filter',key:'topic',value:e.target.value})}><option value="all">All landscapes</option>{[...new Set(data.quest.map(q=>q.topic))].map(topic=><option key={topic}>{topic}</option>)}</select></label><label>Trail<select value={s.level} onChange={e=>dispatch({type:'filter',key:'level',value:e.target.value})}><option value="all">All trails</option><option value="easy">Starter trail</option><option value="explorer">Explorer trail</option></select></label></>}<label>Answer with<select value={s.response||'choice'} onChange={e=>dispatch({type:'filter',key:'response',value:e.target.value})}><option value="choice">Multiple choice</option><option value="type">Fill in the blank</option></select></label><label>Session length<select value={length} onChange={e=>setLength(Number(e.target.value))}><option value="10">{playerMode?'10 questions per player':'10 questions'}</option><option value={DEFAULT_SESSION_LENGTH}>{DEFAULT_SESSION_LENGTH} questions{playerMode?' per player':''}</option><option value="0">{s.playMode==='players'?'All complete rounds':'Explore the full trail'}</option></select></label></div>

 {teamMode&&names.map((name,i)=><div className="team-edit" key={i}><strong>{name} · learning record</strong>{learnerSelect('geo-team-'+i,s.teamLearners[i],id=>dispatch({type:'team-learner',team:i,id}))}</div>)}
 <button disabled={!eligible.length||!enoughQuestions} onClick={()=>start()}>Start with these options →</button><p className="geo-help">Correct on clue 1 earns 3 points, clue 2 earns 2, clue 3 earns 1. A missed or revealed answer earns 0 and returns for review. Skipping saves a mystery for later without marking it wrong. Comparisons are explained aloud and marked together. Vocabulary questions support multiple choice or fill in the blank. Each learner has their own journal.</p></PracticeOptions>
 {Object.keys(s.progress[s.learner]||{}).length>0?<LearningSummary {...cumulative} title={`${label(s.learner)}’s field notes`} reviewDisabled={!pending.length} onReview={()=>start(true)} notes={[`${Object.keys(s.progress[s.learner]||{}).length} different discoveries visited · ${pending.length} ready for review`,`${Object.values(s.progress[s.learner]||{}).reduce((n,r)=>n+(r.skipped||0),0)} skipped · not counted as mistakes`]}/>:<p className="geo-help">Your field notes will appear here after your first discoveries.</p>}
 </>}
 </section>:s.screen==='summary'?<section className="case-card geo-home"><section className="expedition-results" aria-label="Expedition scores"><p className="eyebrow">EXPEDITION COMPLETE</p><h2 tabIndex="-1">{multiplayer?(leaders.length>1?'A shared adventure · tied scores!':`${leaders[0]} leads the trail!`):`${s.scores[0]} trail points collected`}</h2><div>{names.map((name,i)=><p key={i}><b><GuideToken guideId={scoringGuide(i).id} compact/> {name}</b><strong>{s.scores[i]} <small>points</small></strong></p>)}</div>{resetScores}<p>{skipped?`${skipped} skipped · no wrong answers recorded for these. Revisit them below.`:'Every mystery on this trail has a field note.'}</p></section><LearningSummary {...counts} notes={Object.entries(s.learnerNames).filter(([id])=>Object.values(s.answers).some(a=>a.learner===id)).map(([id,name])=>`${name}: ${Object.values(s.answers).filter(a=>a.learner===id&&a.outcome==='right').length} on their own`)} onStart={startFresh} onUndo={s.history.length?()=>dispatch({type:'undo'}):undefined}/>{[...new Set(Object.values(s.answers).map(a=>a.learner))].map(id=><button key={id} disabled={!reviewFor(id).length} onClick={()=>start(true,id)}>Review {label(id)}’s discoveries →</button>)}<button className="text-button" onClick={()=>{dispatch({type:'reset'});showSetupStage('guides')}}>Choose learner / home</button></section>:<>
 {multiplayer?<section className="teams geo-play-scoreboard" aria-label={teamMode?'Team scores':'Player scores'}>
  <span className="sr-only" role="status">{result?(result.outcome==='skipped'?'Skipped for later':result.correct?names[result.team]+' earned '+result.points+' points':'Review the field notes'):names[s.team]+", it’s your turn!"}</span>
  {names.map((name,i)=><button key={i} aria-pressed={s.team===i} disabled={!!result||reveal} className={'team-banner '+(teamMode?'geo-team-score geo-team-color-'+i+' ':'')+(s.team===i?'active':'')+(celebrating&&result.team===i?' geo-score-celebrate':'')} onClick={()=>dispatch({type:'team',team:i})}>
   <span className="geo-score-identity"><GuideToken guideId={scoringGuide(i).id} compact/><span className="geo-score-name">{name}<small className="geo-turn-badge">{s.team===i?(result?(result.outcome==='skipped'?'SKIPPED':result.correct?'SOLVED':'FIELD NOTES'):'✦ YOUR TURN!'):i===(s.team+1)%names.length?'UP NEXT':'WAITING'}</small></span></span>
   <strong>{s.scores[i]}<small>points</small></strong>
  </button>)}
 </section>:<div className="geo-play-solo"><div className="geo-guide-active"><GuideToken guideId={activeGuide.id}/><span>{label(person)}</span></div><strong className={celebrating?'geo-score-celebrate':''}>{s.scores[0]} <small>points</small></strong></div>}
 <TrailMap deck={deck} index={index} answers={s.answers} rounds={s.rounds} onJump={index=>dispatch({type:'jump',index})}/>
 <article className={"case-card mystery-board "+(mapQuestion?'map-mystery ':'')+(result?(result.correct?'mystery-solved':'mystery-learned'):'')}><div className="case-meta"><span>{isQuest?'DISCOVERY':'COMPARISON'} {index+1} / {deck.length}{multiplayer?` · ${names[s.team]}`:''}</span><span>{result?(result.outcome==='skipped'?'Skipped · not marked wrong':'Recorded in your atlas'):isQuest?`${4-s.clue} points to discover`:'2 points · explain aloud'}</span></div>
 {isQuest?<><div className="quest-content">
 {mapQuestion&&<><h2 className="location-question">Where is {q.target}?</h2>
  <figure className="mystery-scene" aria-label={'Map and answer choices for '+q.target}><LocationMap key={q.id} question={q} result={result} onChoose={chooseMarker}>
   <div className="map-answer-panel"><p className="map-answer-heading">Choose your answer</p>{answerChoices}</div>
  </LocationMap></figure></>}
 <div className="clues"><p className="eyebrow">{q.place||'A LANDSCAPE MYSTERY'}</p>{!mapQuestion&&<h2>✦ What could I be? ✦</h2>}<ReadAloud game="geo" text={(mapQuestion?`Where is ${q.target}? Tap 1, 2, or 3. `:'')+q.clues.slice(0,s.clue).map((c,i)=>`Clue ${i+1}. ${c}`).join(' ')+(typedResponse||mapQuestion?'':' Choices: '+q.choices.join(', '))} resetKey={q.id+':'+s.clue}/><small className="geo-ai-narration">Audio narration uses an AI-generated voice.</small><div className="clue-dots" aria-label={`Clue ${s.clue} of 3`}>{[1,2,3].map(n=><span key={n} className={n<=s.clue?'uncovered':''}>{n}</span>)}</div><ol className="clue-envelopes">{q.clues.map((clue,i)=>i<s.clue?<li tabIndex="-1" className="opened-clue" key={q.id+'-'+i}><span>{i+1}</span><div><small>CLUE {i+1} · UNCOVERED</small>{clue}</div></li>:<li className="sealed-clue" key={q.id+'-'+i}><button aria-label={`Uncover clue ${i+1}`} disabled={!!result||reveal} onClick={()=>{for(let j=s.clue;j<i+1;j++)dispatch({type:'clue'})}}><span className="envelope-seal" aria-hidden="true">{i+1}</span><span><b>A clue is waiting…</b><small>Tap to unseal · {3-i} {3-i===1?'point':'points'} if solved</small></span><span aria-hidden="true">↗</span></button></li>)}</ol><button className="subtle" disabled={s.clue===3||!!result||reveal} onClick={()=>dispatch({type:'clue'})}>{s.clue===3?'All clues uncovered':'Uncover another clue'} <small>{s.clue<3?`· ${3-s.clue} points next`:''}</small></button>{mapQuestion&&foxGuide}</div>{!mapQuestion&&<figure className="mystery-scene">{(q.art||placeImage||q.capitalMap)&&<><div className="scene-frame"><Picture art={q.art} src={placeImage} capitalMap={q.capitalMap} label="this geography mystery"/><button className="field-lens" ref={lensTrigger} onClick={()=>lens.current?.showModal()} aria-label="Inspect landscape">⌕ <span>Take a closer look</span></button><span className="scene-corner" aria-hidden="true">✦</span></div><figcaption>{q.capitalMap?.marker?'The star marks the city.':q.capitalMap?'Antarctica':'A related setting · let the clues guide your answer'}</figcaption></>}{foxGuide}</figure>}</div>{typedResponse?<form className="geo-typed" onSubmit={e=>{e.preventDefault();if(result||reveal)return;if(!typed.trim()){setInputNotice('Type an answer first.');return}const correct=matchesTerm(typed,q);award(correct?4-s.clue:0,correct,typed.trim())}}><label htmlFor="geo-answer">The geography term is…</label><div><input id="geo-answer" autoComplete="off" maxLength="80" value={typed} disabled={!!result||reveal} onChange={e=>setTyped(e.target.value)}/><button className="primary" disabled={!!result||reveal}>Check answer</button></div><p role="status">{inputNotice}</p></form>:(!mapQuestion&&answerChoices)}</>:<><h2 className="compare-title">What makes these different?</h2><div className="comparison">{q.terms.map((term,i)=><figure key={term}><Picture art={q.arts[i]} label={term}/><figcaption>{term}</figcaption></figure>)}</div><ReadAloud game="geo" text={q.terms.join(' and ')+'. What do they share? What sets them apart? Explain one difference and give an example.'} resetKey={q.id}/><small className="geo-ai-narration">Audio narration uses an AI-generated voice.</small><p className="compare-prompt">What do they share? What sets them apart?<br/>Explain one difference and give an example.</p>{!result&&!reveal&&<button className="primary" onClick={()=>setReveal(true)}>We’ve explained it · see the comparison</button>}</>}
 {result?.outcome==='skipped'?<section className="skipped-note" aria-live="polite"><h2>A mystery for later</h2><p>You skipped this question. No answer has been judged, and the answer is still hidden.</p><button className="primary" onClick={()=>{dispatch({type:'retry-skipped',id:q.id});setReveal(false)}}>Try this mystery now →</button></section>:(result||reveal)&&<section className="discovery" aria-live="polite">{celebrating&&<div className="geo-point-celebration" key={q.id+':'+result.team}>
 <div className="geo-celebration-stars" aria-hidden="true">{Array.from({length:9},(_,i)=><span key={i} style={{'--star-i':i}}>✦</span>)}</div>
 <GuideToken guideId={earnedGuide.id} compact/>
 <div className="geo-celebration-message"><strong>Wonderful discovery, {names[result.team]||label(person)}!</strong><span>+{result.points} {result.points===1?'point':'points'} earned!</span></div>
 </div>}<div className={result?.correct?'discovery-stamp is-solved':'discovery-stamp'} aria-hidden="true"><span>{result?.correct?'★':'✦'}</span><small>{result?.correct?'SOLVED!':'DISCOVERED'}</small></div><p className="eyebrow">{result?(result.correct?`MYSTERY SOLVED · +${result.points} POINTS`:'A NEW THING LEARNED · 0 POINTS'):'FIELD NOTES'}</p><h2>{mapQuestion?q.target:isQuest?q.answer:q.terms.join(' & ')}</h2>{isQuest&&result&&<p className="answer-verdict">{mapQuestion?(result.correct?`You found ${q.target}!`:result.selected?`Good guess. Look for marker ${q.answer} on the map.`:`Look for marker ${q.answer} on the map.`):result.correct?`Correct! The best answer is ${q.answer}.`:result.selected?`Not quite. You chose ${result.selected}; the best answer is ${q.answer}.`:`Answer revealed: ${q.answer}. This returns to your review trail.`}</p>}<p>{explanation}</p><ReadAloud game="geo" label="Read the explanation" text={((isQuest&&!mapQuestion?q.answer+'. ':'')+explanation)+(q.example?' In the world: '+q.example:'')+(q.note?' Naming note: '+q.note:'')} resetKey={q.id}/><small className="geo-ai-narration">Audio narration uses an AI-generated voice.</small>{q.example&&<p className="example">In the world: {q.example}</p>}{q.note&&<p className="geo-fairness-note">Naming note: {q.note}</p>}{!isQuest&&!result&&<div className="judge"><span>Parent / teacher:</span><button onClick={()=>award(2,true)}>Good explanation +2</button><button onClick={()=>award(0,false)}>Keep practicing</button></div>}</section>}
 <div className="case-footer adventure-footer"><button className="text-button" disabled={index===0} onClick={()=>dispatch({type:'jump',index:index-1})}>← Previous</button>{isQuest&&!result&&!reveal&&<button className="text-button" onClick={()=>award(0,false)}>Reveal & learn</button>}<button className="primary" onClick={next}>{index===deck.length-1?'See learning journal':result?'Next discovery':'Skip for now'} →</button></div></article>
 <div className="atlas-bottom"><button disabled={!s.history.length} className="text-button" onClick={()=>{dispatch({type:'undo'});setReveal(false);setCelebration(null)}}>↶ Undo last action</button><span>{s.rounds-skipped} field notes · {skipped} skipped</span></div><PracticeOptions label="Expedition tools & score adjustments"><div className="geo-play-tools"><button disabled={!!result} onClick={()=>{dispatch({type:'mix-remaining',ids:shuffled(s.session.ids.slice(s.index))});setReveal(false)}}>⤨ Shuffle remaining</button>{resetScores}</div>{multiplayer&&<><p>Adjust a score together. Undo can reverse a correction.</p>{names.map((name,i)=><div className="team-edit" key={i}><span>{name}</span><button onClick={()=>dispatch({type:'adjust',team:i,amount:-1})}>−1 point</button><button onClick={()=>dispatch({type:'adjust',team:i,amount:1})}>+1 point</button></div>)}</>}</PracticeOptions></>}
 <dialog aria-label="Field lens" className="landscape-lens" ref={lens} onClose={()=>lensTrigger.current?.focus()}><button className="close-lens" onClick={()=>lens.current?.close()} autoFocus>Close field lens ×</button><Picture art={q.art} src={placeImage} capitalMap={q.capitalMap} label="the mystery landscape, enlarged"/><p>{q.capitalMap?.marker?'The star marks the city.':q.capitalMap?'Antarctica':'A related setting. Use the clues to choose the best term.'}</p></dialog>
 <details className="geo-content-note"><summary>About these adventures & sharing</summary><p>Illustrations created for FaithSparks Learning with AI assistance and human creative direction.</p><p>Original FaithSparks questions, independently selected and written for general geography practice. Some geographic names overlap. Related terms are not used as wrong-answer traps. Naming conventions are explained in the clues and feedback.</p><p>Location maps use U.S. Census state outlines and Natural Earth country outlines. Small islands and borders are simplified at this scale.</p><p>Map data: <a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noreferrer">Natural Earth (public domain)</a> and U.S. Census geography, with U.S. state geometry processed via us-atlas. <a href={usAtlasLicense}>us-atlas ISC copyright and license notice</a>.</p><p><a href={alegreyaLicense}>Alegreya font license (SIL OFL 1.1)</a></p><p><a href="https://www.usgs.gov/media/audio/what-difference-between-lake-and-pond-mountain-and-hill-or-river-and-creek" target="_blank" rel="noreferrer">USGS: why lake/pond and river/creek boundaries vary</a>. You may share the game link. This is not an official curriculum-provider product.</p></details><footer className="atlas-end">Explore • Wonder • Discover<p>{storage?'Your expedition and learning journal are saved on this browser.':'This browser could not save. Keep this page open to retain your expedition.'}</p></footer></main></>;
}
createRoot(document.getElementById('root')).render(<App/>);
