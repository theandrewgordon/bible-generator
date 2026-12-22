import {petIndex,petCourse,petWorld,companions} from "../engine/petRun.js";
import {Awards,WeeklyCup} from "./FamilyAwards";
import {HomeTile} from "./HomeTile";
import {labEnabled} from "../engine/motionOptions.js";
import {MotionReview} from "./MotionReview";
import { KingdomFlags } from "./KingdomFlags";
import { MysteryChest } from "./MysteryChest";
import { BodyBeatLogo } from "./BodyBeatLogo";
import { TeamChoice } from "./TeamChoice";
import { ModeArt,modeColors } from "./ModeArt";
import { TrackCover } from "./TrackCover";
import { ProfilePortrait } from "./ProfilePortrait";
import { FinaleAward } from "./FinaleAward";
import {Jukebox} from "./Jukebox";
import {chooseSong,selectedSong,surprise} from "../storage/jukebox";
import {updateVote} from "../engine/playSignals.js";
import {Preview} from "./Preview";
import {patrolIndex,patrol} from "../engine/patrol.js";
import {kingdoms,unlocked,powers,powerInfo} from "../engine/race.js";
import {mounts,stable,riderAt,selectMount} from "../storage/stable.js";
import {worlds,marathonIndex,nextCourse} from "../engine/adventure";
import {builtIn} from "../engine/remix";
import {RemixPicker} from "./Remix";
import {useState,useEffect,useRef} from "react";
import {characters} from "./Coach";
import {modes,teams} from "../engine/phrases";
import {day,week,dailyTheme} from "../storage/family";
import {askCoach} from "./ParentTools";
import {SAMPLE_TRACKS} from "../constants/sampleTracks";

function Stable({family,change,start,lane=0,picking=false}){
  const rider=riderAt(family,lane);
  const {stars,chosen,next,available}=stable(rider);
  const unlocked=mounts.filter(m=>m.stars>start&&m.stars<=stars&&!rider.legacyMounts?.includes(m.name));
  const list=<div className={picking?"pick-grid":""}>{mounts.filter(m=>!picking||available(m)).map(m=><button key={m.name} disabled={!available(m)} aria-pressed={m===chosen}
      style={{"--mane":m.color}} onClick={()=>change(f=>selectMount(f,lane,m.name))}>
      {m.secret&&!available(m)?<MysteryChest stars={stars} goal={m.stars}/>:<Preview icon mount={m.art}/>}
      {m.secret&&!available(m)?"Mystery":m.name}<small>{!available(m)?"★ "+m.stars:m===chosen?"✓ Riding":"Ride"}</small>
    </button>)}</div>;
  return <div className="pony-stable">
    {!picking&&<strong>{rider.name} · {unlocked.length?"Unlocked "+unlocked.map(m=>m.name).join(" & ")+"!":"Riding "+chosen.name}</strong>}
    <small>★ {stars} {next?" · "+(next.stars-stars)+" more for "+next.name:" · All riders unlocked!"}</small>
    {!picking&&<small>{chosen.season&&chosen.season+" · "}{powers[chosen.art]} · {powerInfo[chosen.art]} after 4 moves</small>}
    {next&&<progress aria-label={"Stars toward "+next.name} value={stars} max={next.stars}/>}
    {start==null?list:<details><summary>Change rider</summary>{list}</details>}
  </div>;
}

function Partner({family,change}){
  return <label className="rider-choice">Player 2 · right side
    <select value={family.players.indexOf(riderAt(family,1))} onChange={e=>change({...family,second:Number(e.target.value)})}>
      {family.players.map((p,i)=>i!==family.turn&&<option key={i} value={i}>{p.name||"Dancer "+(i+1)}</option>)}
    </select>
  </label>;
}

export function Home({cameraMenu,playMix:startMix,settings:s,patch,play,studio,family,change,practice,ready,launchDaily}) {
  const [tab,open]=useState("");
  const [pending,pick]=useState(null);
  const [choices,choose]=useState({});
  const [lane,setLane]=useState(0);
  const playMix=(...args)=>{
    if(args[0]<3)return startMix(...args);
    setLane(0);pick(args);
  };
  const [busy,setBusy]=useState(false);
  const [notice,note]=useState("");
  const player=family.players[family.turn];
  const song=selectedSong(family);
  const total=family.players.reduce((n,p)=>n+p.stars,0);
  const track=SAMPLE_TRACKS.find(t=>t.id===s.trackId)||SAMPLE_TRACKS[1];
  const daily=async()=>{
    setBusy(true);
    try {
      let routine=family.dailyDay===day()?family.routine:null;
      if(!routine) {
        const data=await askCoach({action:"routine",description:dailyTheme()+". Easy 60 second, one player, standing exercise. Alternate sides. Day "+day()});
        routine=data.routine;
        change({...family,routine,dailyDay:day()});
      }
      note("Ready! "+routine.name);
    } catch {note("AI unavailable. Play today's built-in challenge instead.");}
    finally {setBusy(false);}
  };
  if(pending){
    const [index,,,mode]=pending;
    const world=index===patrolIndex?7:index===marathonIndex?0:index-3;
    const options=companions(world);
    const friends=options&&[0,1].map(i=>choices[world]?.[i]||options[0]);
    const name=index===petIndex?petCourse.name:mode?.playground?"Riding school":kingdoms[mode?.level]?.name||
      (index===marathonIndex?"Adventure Marathon":worlds[world]?.name||"Space Patrol");
    const hero=stable(riderAt(family,lane)).chosen;
    return <main key="picker" className="bb-home"><section className="bb-sheet character-pick" style={{"--accent":hero.color}}>
      <button className="bb-link" onClick={()=>pick(null)}>‹ Back</button>
      <h2>Pick your character</h2>
      <div className="launch-scene">
        <div className="launch-film"><Preview world={world} friend={friends?.[lane]} mount={hero.art} level={mode?.level} calm={s.calm} large/>
          {!options&&world!==5&&<div className="launch-badge"><Preview icon mount={hero.art}/></div>}
        </div>
        <div className="launch-detail">
          <small>{mode?.playground?"Free practice":index===marathonIndex?"15 min · 6 worlds":"40 second round"}</small>
          <strong>{friends?.[lane]||hero.name}</strong>
          <p>{index===petIndex?petCourse.hint:world===5?<>{powers[hero.art]} · {powerInfo[hero.art]} after four moves</>:index===marathonIndex?"Start with a march in place":(world===7?patrol:worlds[world]).hint}</p>
          {song&&index!==petIndex&&<small>♫ {index===marathonIndex||mode?.playground?"Game music for this mode":song.title}</small>}
          <button className="go" disabled={!ready} onClick={()=>startMix(index,pending[1],pending[2],{...mode,friends})}>Start {name} ▶</button>
        </div>
      </div>
      {family.players.length>1&&<div className="bb-row">{[0,1].map(i=>
        <button key={i} aria-pressed={lane===i} onClick={()=>setLane(i)}>P{i+1} · {riderAt(family,i).name}</button>)}</div>}
      {options?<div className="friend-picker">{options.map(friend=>
        <button key={friend} aria-pressed={friends[lane]===friend} onClick={()=>choose({...choices,[world]:{...choices[world],[lane]:friend}})}>
          <Preview icon friend={friend}/>{friend}
        </button>)}</div>:<Stable family={family} change={change} lane={lane} picking/>}
      <small>Playing together? Pick P2’s character, then both raise your hands.</small>
    </section></main>;
  }
  return <main key={tab||"home"} className={"bb-home stage-"+(s.stage||0)} style={{"--covers":"url('/static/labs/bodybeat/art/worlds.jpg')","--ride":"url('/static/labs/bodybeat/art/ride.jpg')"}}>
    <nav><a href="/labs">‹ Faith Sparks Labs</a>
      <button onClick={()=>open("stable")}>My unicorns · ★ {stable(player).stars}</button>
      <button onClick={()=>open("family")}>Profiles · {player.name}　★ {player.stars}</button>
      <button onClick={()=>open("settings")}>⚙ Parents</button></nav>
    {!tab ? <div className="bb-hero">
      <div className="bb-art">
        <button className="featured-ride" disabled={!ready} onClick={()=>playMix(8,builtIn,Math.floor(Math.random()*3))}>
          <Preview world={5} mount={stable(player).chosen.art} calm={s.calm} large/>
          <span className="rider-tag">★ {stable(player).stars} · {player.name}</span>
          <span className="feature-title"><small>Ride with {stable(player).chosen.name}</small>Unicorn Ride</span>
          <b aria-hidden="true">▶</b>
        </button>
      </div>
      <div className="bb-start">
        <BodyBeatLogo/>
        <button className="bb-link" onClick={()=>open("style")}>{modes[s.style][0]}　▾</button>
        <button className="camera-start" disabled={!ready} onClick={cameraMenu}>
          <HomeTile kind="camera"/>
        </button>
        <button className="go" disabled={!ready} onClick={()=>play({numPlayers:1,team:"team",autoPair:true})}>{ready?"▶　Play now":"Loading motion tracking…"}</button>
        <button className="quest-btn" onClick={()=>open("quest")}><HomeTile kind="quest"/></button>
        <button className="sky-btn" onClick={()=>open("adventures")}><HomeTile kind="sky"/></button>
        <button className="duo" onClick={()=>open("team")}><HomeTile kind="duo"/></button>
        <button onClick={()=>open("music")}><HomeTile kind="music"/></button>
        <small>{song?.title||(s.shuffle?"Shuffle · 10 songs":track.title)} · {s.duration}s</small>
      </div>
    </div> : <section className={"bb-sheet "+(tab==="adventures"?"bb-atlas":"")}>
      <button className="bb-link" onClick={()=>open("")}>‹ Back</button>
      {tab==="quest"&&<>
        <h2>Rainbow kingdoms</h2>
        <button className="bb-link" onClick={()=>open("stable")}>{player.name} · {stable(player).chosen.name} · Change rider</button>
        <button className="go" disabled={!ready} onClick={()=>playMix(8,builtIn,0,{playground:true})}>Practice riding · No timer</button>
        <p>Race to two flags. Each move or road star earns a point. Beat the target in each half to open the next kingdom.</p>
        <div className="kingdoms">{kingdoms.map((k,i)=><button key={k.name} disabled={!ready||i>unlocked(player)}
          onClick={()=>playMix(8,builtIn,i%3,{level:i})} style={{"--king":k.color}}>
          <i style={{backgroundImage:"url(/static/labs/bodybeat/art/kingdoms.jpg)",backgroundPosition:(i%2)*100+"% "+(i>1?100:0)+"%"}}><Preview world={5} level={i} mount={stable(player).chosen.art} calm={s.calm}/></i>
          <strong>{k.name}</strong>
          <KingdomFlags flags={player.flags?.[i]} color={k.color} locked={i>unlocked(player)}/>
          <small>{i>unlocked(player)?"Locked":k.goal+" per flag"}</small>
        </button>)}</div>
        <small>Lean or reach to steer. Hop or lift both hands. Lower hands between jumps. Two purple gates reveal a hidden skyway. Practice stars stay in practice.</small>
      </>}
      {tab==="stable"&&<>
        <h2>My unicorns</h2>
        <div className="bb-row">{family.players.map((p,i)=><button key={i} aria-pressed={family.turn===i}
          onClick={()=>change({...family,turn:i})}><ProfilePortrait slot={i}/>{p.name} · ★ {p.rideStars||0}</button>)}</div>
        <button className="bb-link" onClick={()=>open("family")}>Add or rename a rider</button>
        <button onClick={()=>open("quest")}>Kingdoms & riding school</button>
        <Stable family={family} change={change}/>
        <small>{player.rides||0} rides · Best ride ★ {player.bestRide||0}</small>
        <Partner family={family} change={change}/>
        <p>Lean into the gap. Hop or raise both hands to jump. Bring your hands together to hold the reins. Finish the ride to save one star for every move you get right.</p>
        <button className="go" disabled={!ready} onClick={()=>playMix(8,builtIn,Math.floor(Math.random()*3))}>Ride {stable(player).chosen.name} ▶</button>
      </>}
      {tab==="adventures"&&<>
        <h2>Pick an adventure</h2>
        <div className="bb-courses">{worlds.map((world,i)=><button key={world.name} disabled={!ready}
          style={{"--accent":world.color}} onClick={()=>playMix(i+3,builtIn,Math.floor(Math.random()*3))}>
          <i className={"cover cover-"+i} aria-hidden="true"><Preview world={i} mount={stable(player).chosen.art} calm={s.calm}/></i>{world.name}
          <small>{world.hint} · 40s</small>
          {player.remixBest?.[i===5?"unicorn":i+3]>0&&<small>Best {player.remixBest[i===5?"unicorn":i+3]}</small>}
        </button>)}
        <button disabled={!ready} style={{"--accent":petCourse.color}} onClick={()=>playMix(petIndex,builtIn)}>
          <i className="cover"><Preview world={petWorld} calm={s.calm}/></i>{petCourse.name}<small>{petCourse.hint} · 40s</small>
          {player.remixBest?.[petIndex]>0&&<small>Best {player.remixBest[petIndex]}</small>}
        </button>
        <button className="space-card" disabled={!ready} style={{"--accent":patrol.color}} onClick={()=>playMix(patrolIndex,builtIn,Math.floor(Math.random()*3))}>
          <i className="cover"><Preview world={7} calm={s.calm}/></i>Space Patrol<small>Blast, step and squat · 40s</small>
        </button>
        <button className="tour-card" style={{"--accent":"#ffde83"}} disabled={!ready} onClick={()=>playMix(marathonIndex,builtIn,Math.floor(Math.random()*3))}>
          <i aria-hidden="true" className="cover tour-scenes">{worlds.map((v,i)=><b key={v.name} className={"cover-"+i}/>)}</i>Adventure Marathon<small>Six worlds with breaks · 15 min</small>
        </button></div>
        <button aria-pressed={!!s.adventureVoice} onClick={()=>patch({adventureVoice:!s.adventureVoice})}>AI voice host · {s.adventureVoice?"On":"Off"}</button>
        <small>Stay in place. Raise hands together to team up. Pause anytime.</small>
      </>}
      {tab==="mix"&&<RemixPicker play={playMix} ready={ready} player={player}/>}
      {tab==="style" && <><h2>Pick a game</h2>{Object.entries(modes).map(([id,[name,detail]])=>
        <button key={id} className="mode-choice" style={{"--mode-color":modeColors[id]}} aria-pressed={s.style===id}
          onClick={()=>{patch({style:id});open("");}}>
          <ModeArt mode={id}/><span>{name}<small>{detail}</small></span>
          <b aria-hidden="true">{s.style===id?"✓":"›"}</b>
        </button>)}</>}
      {tab==="music" && <><h2>Choose music</h2>
        <Jukebox family={family} change={change} play={queue=>play({numPlayers:1,team:"team",autoPair:true,
          ...(queue?{audioSource:"youtube",familySong:true,shuffle:false,youtubeSource:{type:"playlist",queue,requestedVideoId:queue[0]}}:{})})} open={open}/>
        <button onClick={()=>{const next=surprise(family);change(next);playMix(next.lastSurprise,builtIn,Math.floor(Math.random()*3));}}>✦ Surprise me</button>
        <button onClick={()=>studio(false)}>YouTube, files & playlists ›</button>
        <h3>Game music</h3>
        <button aria-pressed={!song&&!!s.shuffle} onClick={()=>{change(f=>chooseSong(f,null));patch({shuffle:true});open("");}}>Shuffle · New song each round</button>
        {SAMPLE_TRACKS.map(t=><button className="track-choice" aria-pressed={!song&&!s.shuffle && s.trackId===t.id} key={t.id} onClick={()=>{change(f=>chooseSong(f,null));patch({trackId:t.id,bpm:t.bpm,shuffle:false});open("");}}><TrackCover track={t.id}/><span>{t.title}</span><small>{t.bpm} BPM</small></button>)}

        <small className="bb-credits">Music by Kevin MacLeod · <a href="https://www.incompetech.com/music/royalty-free/index.html?isrc=USUAN1500041" target="_blank" rel="noreferrer">Disco Medusae</a> and <a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100741" target="_blank" rel="noreferrer">Pinball Spring</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Edited for length, volume, looping and tempo.</small></>}
      {tab==="team" && <><h2>Play together</h2><div className="team-choices">
        {Object.keys(teams).map(mode=><TeamChoice key={mode} mode={mode} selected={s.team===mode} choose={team=>patch({team})}/>)}
      </div>
        <p>{{team:"Fill one star meter together.",mirror:"P1 lifts a hand. P2 copies on the opposite side.",together:"Hit together to fill the meter. Hold both hands up for gates.",relay:"Take turns, one dancer per song.",versus:"Two lanes. Highest score wins."}[s.team]}</p>
        <button onClick={()=>open("family")}>{player.name} + {riderAt(family,1).name} · Change dancers</button>
        <button className="go" disabled={!ready} onClick={()=>play({numPlayers:s.team==="relay"?1:2,style:s.team==="mirror"?"dance":s.style})}>▶　{ s.team==="relay"?player.name+" starts":"Start"}</button></>}
      {tab==="settings" && <><h2>Dance settings</h2>
        <div className="bb-row">{Object.entries({adapt:"Adaptive difficulty",calm:"Calm visuals",noFail:"No-fail",predictable:"Predictable moves",gentle:"Gentle reach",voiceCoach:"Voice coach",handsFree:"Hands-free replay & resume"}).map(([key,name])=>
          <button key={key} aria-pressed={!!s[key]} onClick={()=>patch({[key]:!s[key]})}>{name} {s[key]?"✓":"○"}</button>)}</div>
        <small>Voice uses AI-generated clips when available. Camera tracking stays on this device.</small>
        <div className="bb-row">{["auto","hands","seated","full"].map(gameMode=><button key={gameMode} aria-pressed={s.gameMode===gameMode} onClick={()=>patch({gameMode})}>{gameMode}</button>)}</div>
        <div className="bb-row">{[30,60,90,180].map(duration=><button key={duration} aria-pressed={s.duration===duration} onClick={()=>patch({duration})}>{duration}s</button>)}</div>
        {labEnabled&&<button disabled={!ready} onClick={()=>cameraMenu("tracking")}>Check my tracking</button>}
        <button aria-pressed={!!s.cuffs} onClick={()=>patch({cuffs:!s.cuffs})}>Wristband help {s.cuffs?"✓":"○"}</button>
        <MotionReview/>
        <button onClick={()=>studio(true)}>Parent studio · AI routines, difficulty & recording</button></>}
      {tab==="family" && <><h2>Family stars</h2>
        <WeeklyCup rounds={family.week===week()?family.weekly:0} stars={total}/>
        <small>Choose who plays on the left. Each profile keeps its own progress.</small>
        <Partner family={family} change={change}/>
        {family.players.map((p,i)=><div className="bb-row" key={i}>
          <label className="profile-name"><ProfilePortrait slot={i}/><input aria-label={"Dancer "+(i+1)} maxLength={16} value={p.name} onChange={e=>change({...family,players:family.players.map((v,j)=>j===i?{...v,name:e.target.value}:v)})}/></label>
          <button aria-pressed={family.turn===i} onClick={()=>change({...family,turn:i})}>{family.turn===i?"✓ Playing":"Choose"} · ★ {p.stars} · Best {p.best} <Awards player={p} today={day()}/></button></div>)}
        {family.players.length<8 && <button onClick={()=>change({...family,turn:family.players.length,players:[...family.players,{name:"Dancer "+(family.players.length+1),stars:0,best:0,rounds:0}]})}>+ Add profile</button>}
        <h3>Coach & outfit</h3><div className="bb-row">{characters.map(([name,,,cost],skin)=><button key={name} disabled={total<cost} aria-pressed={s.skin===skin} onClick={()=>patch({skin})}>{name} {cost>total?cost+"★":""}</button>)}</div>
        <div className="bb-row">{["Twilight","Lagoon","Sunset"].map((name,stage)=><button key={name} disabled={total<stage*3} aria-pressed={s.stage===stage} onClick={()=>patch({stage})}>{name} {total<stage*3?stage*3+"★":""}</button>)}</div></>}
      {tab==="daily" && <><h2>{dailyTheme()}</h2>
        <p>{player.daily===day()?"Daily badge earned!":"Finish today's dance for a sunshine badge."}</p>
        <button className="go" disabled={!ready||busy} onClick={()=>launchDaily(family.dailyDay===day()?family.routine:null)}>▶ {family.dailyDay===day()?family.routine.name:"Daily dance"}</button>
        <small>Parents can generate one routine for today with AI. Only the theme and game instructions are sent.</small>
        <button disabled={busy||family.dailyDay===day()} onClick={daily}>{busy?"Creating…":"Create with AI"}</button><p role="status">{notice}</p></>}
    </section>}
    {!tab&&<footer><button className="mix-btn" onClick={()=>open("mix")}>ϟ Remix Rush · 40s</button><button onClick={()=>open("daily")}>☀ Daily dance</button><button disabled={!ready} onClick={practice}>Practice · 20s</button></footer>}
  </main>;
}

export function Results({cameraMenu,change,finale,family,results,opts,again,next,home,signal,practice,energy,tip,tryTip}) {
  const [feedback,setFeedback]=useState("");
  const [hold,setHold]=useState({side:-1,pct:0});
  useEffect(()=>{
    if(!opts.handsFree) return;
    const idle=setTimeout(home,90000);
    return ()=>clearTimeout(idle);
  },[]);
  const actions=useRef([]);
  actions.current=[again,next,cameraMenu];
  useEffect(()=>{
    if(!opts.handsFree) return;
    const state={};
    const timer=setInterval(()=>{
      const vote=updateVote(state,signal(),performance.now());
      setHold(old=>old.split===vote.split&&old.side===vote.side&&old.pct===vote.pct&&old.armed===vote.armed?old:vote);
      if(vote.pct===100){clearInterval(timer);actions.current[vote.side](true);}
    },80);
    return ()=>clearInterval(timer);
  },[]);
  const ask=async()=>{
    setFeedback("Thinking…");
    const counts={};
    for(const k of ["hits","perfect","attempts","successes","maxCombo"])
      counts[k]=Math.min(10000,results.reduce((n,r)=>k==="maxCombo"?Math.max(n,r[k]):n+r[k],0));
    try {setFeedback((await askCoach({action:"feedback",counts})).summary);}
    catch {setFeedback("Coach offline. Try matching the circle as it closes.");}
  };
  const level=opts.remix?.level;
  const riding=opts.remix?.index===8||opts.remix?.marathon;
  const goal=opts.remix?.marathon?24:4;
  const loot=opts.remix?.index===petIndex?petCourse.loot:opts.remix?.index===patrolIndex?patrol.loot:opts.remix?.marathon?"treasures":worlds[opts.remix?.index-3]?.loot;
  const winner=results[0].score===results[1]?.score ? "Tie!" : (results[0].score>results[1]?.score? "P1":"P2")+" wins!";
  return <div className="bb-end"><section className="bb-sheet">
    <div className="bb-vote">
    {opts.handsFree&&<strong>{hold.split?"Pick the same move":hold.side>=0?"Hold it!":hold.armed?"One hand to play · Both to pick again":"Lower both hands to choose"}</strong>}
    <div className="bb-row">{[opts.remix?"Rematch":practice?"Practice again":"Play again",level!=null?(level<unlocked(riderAt(family))?"Next kingdom":"Race again"):opts.remix?.flight?nextCourse(opts.remix.index).name:opts.remix?"Next mix":practice?"Start dancing":opts.team==="relay"?"Next • "+family.players[(family.turn+1)%family.players.length].name:"Next song"].map((name,i)=>
      <button key={i} className="go" data-vote={hold.side===i} onClick={()=>actions.current[i]()}>
        {opts.handsFree&&<span aria-hidden="true">{i?"Right ↗":"↖ Left"}</span>}{name}
        {opts.handsFree&&<progress max="100" value={hold.side===i?hold.pct:0}/>}</button>)}</div>
    <div className="bb-row">
      <button onClick={cameraMenu}>{opts.handsFree?"Both hands · ":""}Pick again
        {hold.side===2&&<progress max="100" value={hold.pct}/>}</button>
      <button onClick={home}>Home</button>
    </div></div>
    {riding&&results.map((r,i)=><div key={i}>
      <h2>{riderAt(family,i).name} · +{r.rideStars||0} ★</h2>
      {level!=null&&<p>{kingdoms[level].name} · {r.race.legs.map((n,j)=>
        (riderAt(family,i).flags?.[level]?.[j]?"⚑":"⚐")+" "+n+"/"+kingdoms[level].goal).join("　")}
        {riderAt(family,i).flags?.[level]?.every(Boolean)?level===3?" · Crown won!":" · Next kingdom unlocked!":" · Keep your flags"}</p>}
      <Stable family={family} change={change} lane={i} start={opts.startStars[i]}/>
    </div>)}
    {!riding&&opts.remix&&<FinaleAward count={finale}/>}
    {opts.remix?.index!==8&&<h2>{opts.remix?.flight?(opts.remix.marathon?"Six worlds complete!":opts.remix.name+" · "+finale+"/4 "+loot):opts.remix?(finale===4?"You stole the beat!":opts.remix.name+" · "+finale+"/4"):practice?"Practice complete":opts.team==="versus"&&results.length===2?winner:results.length===2?"Team energy "+energy+"%":"Great dancing!"}</h2>}
    {!riding&&opts.remix&&<p>{results[0].score>opts.remix.previous && opts.remix.previous>0?"New personal best! ":""}{opts.remix.flight?(finale===goal?"Perfect run!":"Next goal · "+(finale+1)+" "+loot) :finale===4?"Try the next mix.":"Rematch goal · "+(finale+1)+" gold stars"}</p>}
    {results.map((r,i)=><p key={i}>{riderAt(family,i).name} · {r.score} points · {r.hits} moves · {r.perfect} perfect {practice||riding?"":"· ★ "+(1+Number(r.maxCombo>=5)+Number(r.perfect>=4))}</p>)}
    {tip&&<p>{tip.text} {tip.patch&&<button onClick={tryTip}>Try it</button>}</p>}
    {!practice && <><button disabled={feedback==="Thinking…"} onClick={ask}>Ask AI coach</button><small>Shares only move counts, timing results and longest combo.</small><p role="status">{feedback}</p></>}
  </section></div>;
}
