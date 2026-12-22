import {petCourse,petIndex,petWorld,companions} from "../engine/petRun.js";
import { TrackCover } from "./TrackCover";
import { ProfilePortrait } from "./ProfilePortrait";
import { MenuPose } from "./MenuPose";
import {songsFor,chooseSong,selectedSong,surprise} from "../storage/jukebox";
import {Cover} from "./Jukebox";
import {useEffect,useRef,useState} from "react";
import {Preview} from "./Preview";
import {mounts,stable,riderAt,selectMount} from "../storage/stable";
import {worlds,marathonIndex} from "../engine/adventure";
import {patrol,patrolIndex} from "../engine/patrol";
import {kingdoms,unlocked} from "../engine/race";
import {holdMenu,readMenu} from "../engine/motionMenu";
import "./motionMenu.css";

function courses(player){
  const short=worlds.map((w,i)=>({...w,world:i,id:i+3}));
  return [short.pop(),{...patrol,world:7,id:patrolIndex},...short,{...petCourse,id:petIndex,world:petWorld},
    ...kingdoms.slice(0,unlocked(player)+1).map((k,level)=>({name:k.name,id:8,world:5,level})),
    {name:"Adventure Marathon",world:0,id:marathonIndex}];
}

export function MotionMenu({family,read,chime,launch,exit,calm}){
  const [anchors,join]=useState([]);
  const [draft,edit]=useState(family);
  const [picking,pick]=useState(null);
  const [step,go]=useState(0);
  const [cursor,focus]=useState(0);
  const [view,show]=useState({move:"missing",pct:0});
  const action=useRef(),gesture=useRef({}),history=useRef([]);
  const joining=!anchors.length;
  const songs=songsFor(draft);
  const music=!joining&&songs.length>0&&step===anchors.length*2;
  const adventure=!joining&&step===anchors.length*2+Number(songs.length>0);
  const profile=!music&&!adventure&&step%2===0;
  const lane=picking?picking.friends.length:music||adventure?0:Math.floor(step/2);
  const player=riderAt(draft,lane),rack=stable(player);
  const cards=picking?companions(picking.card.world).map(name=>({name,friend:name})):joining?[]:music?[{name:"Game music",id:null},...songs.map(s=>({...s,name:s.title}))]:profile?draft.players.map((p,i)=>({id:i,name:p.name,art:stable(p).chosen.art,detail:"★ "+(p.rideStars||0)}))
    .filter(p=>!lane||p.id!==draft.turn):adventure?[...courses(player),{id:"surprise",name:"Surprise me",world:0},...(songs.length?[{id:"dance",name:"Dance",world:5}]:[])]:mounts.filter(rack.available);
  const at=offset=>cards[(cursor+offset+cards.length)%cards.length];
  const active=at(0);
  const heading=picking?"Pick your "+(picking.card.id===petIndex?"pet":"swimmer"):joining?"Raise both hands to join":music?"Pick your music":profile?"Pick your profile":adventure?"Pick an adventure":"Pick your character";
  const who=anchors.length===2?(lane?"Right player":"Left player"):"";
  const owner=[who,!joining&&!profile&&player.name].filter(Boolean).join(" · ");
  function back(){
    if(picking){focus(picking.cursor);pick(null);return;}
    if(joining)return exit();
    const prev=history.current.pop();
    if(!prev){join([]);edit(family);go(0);focus(0);return;}
    edit(prev.draft);go(prev.step);focus(prev.cursor);
  }
  function choose(move,bodies){
    chime(move);
    if(move==="back")return back();
    if(joining){
      if(!bodies?.length)return;
      join(bodies);focus(family.turn);return;
    }
    if(move!=="pick")return focus((cursor+(move==="left"?-1:1)+cards.length)%cards.length);
    if(picking){
      const friends=[...picking.friends,active.name];
      if(friends.length===anchors.length)return launch({...picking.card,friends},draft,anchors);
      pick({...picking,friends});focus(0);return;
    }
    if(adventure&&companions(active.world)){
      pick({card:active,cursor,friends:[]});focus(0);return;
    }
    if(adventure&&active.id==="surprise"){
      const next=surprise(draft);
      return launch({id:next.lastSurprise},next,anchors);
    }
    if(adventure)return launch(active,draft,anchors);
    history.current.push({draft,step,cursor});
    if(music){edit(chooseSong(draft,active.id));focus(0);}
    else if(profile){
      const next=lane?{...draft,second:active.id}:{...draft,turn:active.id};
      const rack=stable(riderAt(next,lane));
      edit(next);focus(mounts.filter(rack.available).indexOf(rack.chosen));
    }else{
      const next=selectMount(draft,lane,active.name);
      edit(next);
      const partner=riderAt(next,1);
      focus(!lane&&anchors.length===2?next.players.filter(p=>p!==riderAt(next)).indexOf(partner):songs.findIndex(s=>s.id===selectedSong(next)?.id)+1);
    }
    go(step+1);
  }
  action.current={read,exit,choose,anchors,lane,joining};
  useEffect(()=>{
    let raf,lastAction=performance.now(),lastSeen=lastAction,missingSince=null;
    const poll=()=>{
      const a=action.current,frame=a.read(),now=performance.now();
      if(now-lastAction>90000||now-lastSeen>30000){a.exit();return;}
      if(!frame){
        if(gesture.current.move!=="missing"){
          gesture.current.move="missing";show({move:"missing",pct:0});
        }
      }else if(frame.ms!==gesture.current.last){
        const input=readMenu(frame,a.anchors,a.lane);
        if(input.move!=="missing"){lastSeen=now;missingSince=null;}
        else missingSince??=now;
        // If the second child walks away, the remaining player can restart
        // joining without reaching for the screen.
        if(a.anchors.length&&missingSince!=null&&now-missingSince>4000&&frame.people.length===1){
          pick(null);join([]);edit(family);go(0);focus(0);history.current=[];
          gesture.current={locked:true};missingSince=null;
        }else{
          const v=holdMenu(gesture.current,input,frame.ms,a.joining);
          show(old=>old.hint===v.hint&&old.pct===v.pct&&old.move===v.move&&old.locked===v.locked?old:v);
          if(v.pct===100){lastAction=now;a.choose(v.move,input.bodies);}
        }
      }
      raf=requestAnimationFrame(poll);
    };
    raf=requestAnimationFrame(poll);
    return ()=>cancelAnimationFrame(raf);
  },[]);
  const hint=view.move==="apart"?"Stand farther apart":view.move==="missing"?(anchors.length===2?"One on each side":"Show both hands"):
    view.locked?"Lower both hands":view.hint?view.hint:view.pct>0?(view.move==="back"?(joining?"Camera off":"Go back"):view.move==="pick"?"Hold both hands up":view.move==="left"?"Left hand up":"Right hand up"):joining?"Playing together? Stand side by side":"";
  return <main className="motion-menu" data-stage={joining?"join":music?"music":profile?"profile":adventure?"adventure":"rider"} data-lane={lane}>
    <header>
      <button onClick={back}><MenuPose move="back"/>{joining?"Camera off":"Back"}</button>
      <div>{owner&&<small>{owner}</small>}<h1>{heading}</h1></div>
      <button onClick={exit}>Exit ×</button>
    </header>
    <div className="motion-bottom">
      <div className="motion-status" role="status">
        {joining&&<MenuPose move={view.locked?"down":view.move==="back"?"back":"pick"}/>}
        {joining&&view.move==="pair"?"Two players!":hint||"Raise one hand to browse"}
        <span aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle",marginLeft:10,width:"1.15em",height:"1.15em",borderRadius:"50%",background:"conic-gradient(#c4ff74 "+view.pct+"%,#ffffff40 0)",mask:"radial-gradient(transparent 45%,black 48%)"}}/>
        <progress aria-label="Hold" max="100" value={view.pct}/>
      </div>
      {!joining&&<div className="motion-deck">
        {[-1,0,1].map((offset,i)=>{
          const card=at(offset),move=["left","pick","right"][i];
          const label=offset===0?(adventure&&!picking?"Play":"Choose"):offset<0?"Left":"Right";
          return <button key={move} data-move={move} data-active={view.move===move&&!view.locked}
            onClick={()=>choose(move)} style={{"--glint":card.color||"#bdf5ff"}}>
            {profile&&<ProfilePortrait slot={card.id}/> }
            {music?(card.id?<Cover id={card.id}/>:<TrackCover track="music"/>):<Preview friend={card.friend} icon={!adventure||!!picking} world={card.world} level={card.level} mount={card.art??rack.chosen.art} calm={calm||!!offset}/>}
            <strong>{card.name}</strong>
            <small>{picking?owner:music?(card.id?player.favorites?.includes(card.id)?"♥ Favorite":"Family song":"Built-in"):profile?card.detail:adventure?(card.id==="dance"?"Free dance":card.id===marathonIndex?"15 min · Game music":card.level!=null?"Kingdom race":"40 sec"):card.season||" "}</small>
            <b><MenuPose move={move}/>{offset===0?"Both · ":""}{label}</b>
          </button>;
        })}
      </div>}
      {!joining&&<div className="motion-help">Arms wide to go back　·　{cursor+1} / {cards.length}</div>}
    </div>
  </main>;
}
