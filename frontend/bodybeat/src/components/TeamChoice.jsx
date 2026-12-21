import {useId} from "react";
import {Mascot} from "./ScoreBadge";
import {teams} from "../engine/phrases";

const ink="#120d38";
const palettes={
  team:["#ffe565","#a238ae"],
  versus:["#ff784b","#ab1647"],
  mirror:["#86fcff","#156ceb"],
  together:["#ffabe7","#9428d1"],
  relay:["#88ffae","#009b8a"]
};

function Scene({mode}){
  if(mode==="team")return <>
    <path d="M90 6 101 27 125 30 108 48 112 72 90 61 68 72 72 48 55 30 79 27Z" fill="#ffb828" stroke={ink} strokeWidth="5"/>
    <path d="M90 9V39L60 32 80 28Z M90 39 105 47 110 68Z" fill="#fff7a7"/>
    <path d="M90 39 90 58 71 68Z M90 39 119 32 106 47Z" fill="#ff8629"/>
    <path d="M63 83H117" stroke={ink} strokeWidth="16" strokeLinecap="round"/>
    <path d="M63 83H93" stroke="#ffe255" strokeWidth="9" strokeLinecap="round"/>
  </>;
  if(mode==="versus")return <>
    <path d="M101 0 67 52H87L77 100 115 41H95Z" fill="#ffe632" stroke={ink} strokeWidth="4"/>
    <path d="M98 8 76 47H89L81 84 108 44H93Z" fill="white"/>
    <text textAnchor="middle" x="90" y="61" fill="#fff" fontFamily="Arial,sans-serif" fontWeight="900" fontStyle="italic"
      fontSize="33" stroke={ink} strokeWidth="7" paintOrder="stroke">VS</text>
  </>;
  if(mode==="mirror")return <>
    <path d="M90 5V96" stroke="#c5ffff" strokeWidth="3" strokeDasharray="6 5"/>
    {[false,true].map(flip=><g key={String(flip)} transform={flip?"translate(180 0) scale(-1 1)":undefined}>
      <path d="M47 83Q70 82 73 42" fill="none" stroke={ink} strokeWidth="12"/>
      <path d="M47 83Q70 82 73 42" fill="none" stroke="white" strokeWidth="6"/>
      <circle cx="73" cy="36" r="11" fill={flip?"#ff5599":"#4effff"} stroke={ink} strokeWidth="3"/>
      <path d="M67 20 73 10 79 20" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round"/>
    </g>)}
  </>;
  if(mode==="together")return <>
    <path d="M90 25Q112 2 119 24Q124 39 90 57Q56 39 61 24Q68 2 90 25" fill="#ff3d78" stroke="#fff3bc" strokeWidth="4"/>
    <path d="M69 27Q70 20 78 22" stroke="white" strokeWidth="4" fill="none" strokeLinecap="round"/>
    <path d="M45 81H69L78 68 90 89 102 68 111 81H135" fill="none" stroke="#fff98a" strokeWidth="5" strokeLinejoin="round"/>
  </>;
  return <>
    <path d="M54 20Q83 -3 114 17M127 81Q97 105 57 81" fill="none" stroke="#fff6a4" strokeWidth="6" strokeLinecap="round"/>
    <path d="M109 4 122 21 101 25Z M62 94 48 78 71 74Z" fill="#fff6a4"/>
    <path d="M83 56V32L105 28V51" stroke={ink} strokeWidth="9" fill="none"/>
    <path d="M83 56V32L105 28V51" stroke="#ffda4d" strokeWidth="5" fill="none"/>
    <ellipse cx="76" cy="59" rx="10" ry="8" fill="#ffda4d" stroke={ink} strokeWidth="3"/>
    <ellipse cx="98" cy="54" rx="10" ry="8" fill="#ffda4d" stroke={ink} strokeWidth="3"/>
  </>;
}

export function TeamChoice({mode,selected,choose}){
  const id="team"+useId().replace(/[^a-z0-9]/gi,"");
  const [accent,base]=palettes[mode];
  const lift=mode==="relay"?0:10;
  return <button className="team-choice" style={{"--team-color":accent}} aria-pressed={selected} onClick={()=>choose(mode)}>
    <svg viewBox="0 0 180 100" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#201346"/><stop offset="1" stopColor={base}/>
        </linearGradient>
      </defs>
      <rect width="180" height="100" fill={`url(#${id})`}/>
      {mode==="versus"&&<path d="M0 0H100L76 100H0Z" fill="#1462ca"/>}
      <path d="M0 15 90 71 180 15V40L90 71 180 87V100H0V87L90 71 0 40Z" fill="white" opacity=".12"/>
      <path d="M18 6 20 14 28 16 20 18 18 26 16 18 8 16 16 14Z M163 8 165 14 171 16 165 18 163 24 161 18 155 16 161 14Z" fill={accent}/>
      <Scene mode={mode}/>
      <g transform={`translate(1 ${lift+10}) scale(.76)`}><Mascot fur="#22dafa" light="#bcfffd"/></g>
      <g transform={`translate(179 ${lift+10}) scale(-.76 .76)`}><Mascot bunny fur="#ff6aad" light="#ffdbf6"/></g>
    </svg>
    <span>{teams[mode]}</span>
    {selected&&<b aria-hidden="true">✓</b>}
  </button>;
}
