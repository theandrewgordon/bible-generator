import { useId } from "react";

const cues={
  jump:["JUMP!","#ffeb68","#ff7521","#912337"],
  duck:["DUCK!","#ffb5eb","#fa369e","#6b217d"],
  hands:["HANDS UP!","#ffff82","#60ecab","#056780"],
  freeze:["FREEZE!","#deffff","#49daff","#2544ad"]
};
const ink="#100d32";

export function Bot({move}){
  const low=move==="duck",jump=move==="jump",up=move==="hands"||jump;
  const y=low?46:jump?26:34;
  return <g transform="translate(57 0)" stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="0" cy="91" rx={jump?14:24} ry="4" fill="#0b073d" stroke="none"/>
    {[-1,1].map(s=><g key={s} transform={`scale(${s} 1)`}>
      <path d={`M6 ${y+29} L${low?24:13} ${low?73:y+36} L${jump?21:16} ${jump?66:84}`} strokeWidth="10" fill="none"/>
      <path d={`M6 ${y+29} L${low?24:13} ${low?73:y+36} L${jump?21:16} ${jump?66:84}`} strokeWidth="5" stroke="#bfcaff" fill="none"/>
      <rect x={jump?11:6} y={jump?60:78} width="20" height="12" rx="6" fill={s<0?"#ffe253":"#52ee99"}/>
      <path d={`M10 ${y+18} 27 ${up?y+10:y+25} 34 ${up?18:y+23}`} fill="none" strokeWidth="11"/>
      <path d={`M10 ${y+18} 27 ${up?y+10:y+25} 34 ${up?18:y+23}`} fill="none" strokeWidth="6" stroke="#c9d6ff"/>
      <circle cx="34" cy={up?18:y+23} r="8.5" fill={s<0?"#13eeff":"#ff448f"}/>
      <circle cx="32" cy={up?15:y+20} r="2.6" fill="white" stroke="none"/>
    </g>)}
    <rect x="-14" y={y+9} width="28" height="26" rx="10" fill="#eef6ff"/>
    <path transform={`translate(0 ${y+25})`} d="M0 -8 3 -3 9 -2 5 2 6 8 0 5 -6 8 -5 2 -9 -2 -3 -3Z" fill="#ffce34" strokeWidth="1.7"/>
    <g transform={`translate(0 ${y})`}>
      <rect x="-22" y="-18" width="44" height="31" rx="14" fill="#ffd034"/>
      <rect x="-20" y="-14" width="40" height="31" rx="13" fill="#f2f6ff"/>
      <rect x="-16" y="-8" width="32" height="20" rx="10" fill={ink}/>
      {[-1,1].map(s=><g key={s}>
        <rect x={s*21-4} y="-6" width="8" height="15" rx="4" fill="#ffcf32" strokeWidth="2"/>
        <ellipse cx={s*7} cy="0" rx="2.5" ry={low?1.5:3.8} fill="#71feff" stroke="none"/>
        <circle cx={s*11} cy="5" r="1.7" fill="#ff78b7" stroke="none"/>
      </g>)}
      {move==="freeze"?<circle cy="5" r="2" fill="#a6ffff" stroke="none"/>:
        <path d="M-3 5Q0 9 3 5" fill="none" stroke="white" strokeWidth="1.8"/>}
    </g>
  </g>;
}

export function ActionBanner({banner,paused}){
  const id="action"+useId().replace(/[^a-z0-9]/gi,"");
  if(!banner.visible||paused)return null;
  const move=banner.move;
  if(!cues[move])return <div id="action-banner" className="visible" style={{background:banner.gradient}}>{banner.text}</div>;
  const [label,light,mid,deep]=cues[move];
  const paint=`url(#${id})`;
  return <div className="action-art" role="status" aria-label={banner.text}>
    <svg viewBox="0 0 410 104" role="img" aria-label={label} strokeLinejoin="round">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={light}/><stop offset=".56" stopColor={mid}/><stop offset="1" stopColor={deep}/>
        </linearGradient>
      </defs>
      <path d="M49 14H355L400 51 355 92H49Z" fill={paint} stroke={ink} strokeWidth="6"/>
      <path d="M63 23H350L385 51 350 81H63Z" fill={ink} stroke={light} strokeWidth="2.5"/>
      <path d="M92 20H342L305 16H114Z" fill="white"/>
      <circle cx="57" cy="52" r="49" fill={paint} stroke={ink} strokeWidth="5"/>
      <circle cx="57" cy="52" r="42" fill={deep} stroke={light} strokeWidth="2"/>
      <Bot move={move}/>
      <text x="207" y="67" fill="white" fontFamily="Arial, sans-serif" fontWeight="900" fontSize={move==="hands"?35:42}
        textAnchor="middle" stroke="white" strokeWidth=".8">{label}</text>
      <g transform="translate(337 52)" stroke={light} strokeWidth="6" strokeLinecap="round" fill="none">
        {move==="freeze"?[0,60,120,180,240,300].map(a=>
          <path key={a} transform={`rotate(${a})`} d="M0 0V-21M-6 -17 0 -11 6 -17" strokeWidth="3.5"/>):
          <path transform={move==="duck"?"rotate(180)":undefined} d="M-15 -3 0 -17 15 -3M-15 14 0 0 15 14"/>}
      </g>
      <path d="M107 4 110 14 120 17 110 20 107 30 104 20 94 17 104 14Z M354 71 357 80 366 83 357 86 354 95 351 86 342 83 351 80Z" fill="white"/>
    </svg>
  </div>;
}
