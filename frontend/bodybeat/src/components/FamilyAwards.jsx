import {useId} from "react";

const star="M0-19 6-7 20-5 10 5 12 19 0 13-12 19-10 5-20-5-6-7Z";
const medals={
  combo:["5-hit combo","#ff9471","#bf1950"],
  partner:["Played together","#49efff","#2845af"],
  remixCrown:["Remix crown","#e88aff","#6f26bd"],
  daily:["Daily dance","#fff780","#ff7d25"]
};

function Enamel({kind}){
  switch(kind){
    case "combo":return <>
      <path fill="#ffba28" d="M47 8C53 26 26 27 31 47Q24 44 24 34C5 74 63 88 66 50Q67 39 56 28L54 39Q60 21 47 8Z"/>
      <path fill="#fff6a4" d="M43 67Q24 63 41 41L42 50Q48 46 48 37C63 57 54 65 43 67Z"/>
    </>;
    case "partner":return <>
      {[-1,1].map(side=><g key={side} transform={`translate(44 42) scale(${side} 1) rotate(17)`}>
        <rect x="0" y="-15" width="28" height="34" rx="13" fill={side===1?"#ff88ce":"#75ffdf"} stroke="#202056" strokeWidth="3"/>
        <path d="M7-6H21" stroke="white" strokeWidth="3" strokeLinecap="round"/>
        <circle cx="8" cy="3" r="2.4"/><circle cx="19" cy="3" r="2.4"/>
        <path d="M11 8q3 4 6 0" stroke="#201653" strokeWidth="2" fill="none"/>
      </g>)}
      <path fill="#fff9ac" d="M44 30 35 21C30 15 39 10 44 16 49 10 58 15 53 21Z"/>
    </>;
    case "remixCrown":return <>
      <path d="M19 28 33 39 44 20 55 39 69 28 61 57H27Z" fill="#ffcb38" stroke="#fff093" strokeWidth="3"/>
      <path d="M27 55H61" stroke="#fff9bb" strokeWidth="5"/>
      <path d="M44 32 51 42 44 51 37 42Z" fill="#fa408f" stroke="#fff" strokeWidth="2"/>
      {[19,44,69].map(x=><circle key={x} cx={x} cy={x===44?19:28} r="4" fill="#fffcb7"/>)}
    </>;
    case "daily":return <>
      {Array.from({length:10},(_,i)=><path key={i} transform={`rotate(${36*i} 44 40)`} d="M39 20 44 10 49 20Z" fill="#fff8af"/>)}
      <circle cx="44" cy="40" r="17" fill="#ffeb56" stroke="#fffbd4" strokeWidth="3"/>
      <path d="M29 35H59L55 43H48L44 38 40 43H33Z" fill="#361651"/>
      <path d="M39 47q5 6 10 0" fill="none" stroke="#aa3a32" strokeWidth="2.6" strokeLinecap="round"/>
    </>;
  }
}

export function Medal({kind}){
  const id=useId(),[label,light,dark]=medals[kind];
  return <svg viewBox="0 0 88 94" role="img" aria-label={label}>
    <title>{label}</title>
    <defs><linearGradient id={id} x2="0" y2="1">
      <stop stopColor={light}/><stop offset="1" stopColor={dark}/>
    </linearGradient></defs>
    <path d="M20 56 10 89 27 83 36 93 44 65 52 93 61 83 78 89 68 56" fill={dark} stroke="#221744" strokeWidth="2"/>
    <path d="M24 63 19 81 30 76 34 82 40 63M64 63 69 81 58 76 54 82 48 63" fill={light}/>
    <circle cx="44" cy="41" r="39" fill="#c56b26" stroke="#261449" strokeWidth="3"/>
    <circle cx="44" cy="39" r="38" fill="#ffcf57" stroke="#fff2aa" strokeWidth="2"/>
    <circle cx="44" cy="39" r="33" fill={`url(#${id})`} stroke="#722c48" strokeWidth="2"/>
    <path d="M15 39A29 29 0 0 1 57 13Q26 21 15 39" fill="#fff" opacity=".38"/>
    <Enamel kind={kind}/>
    <path d="M13 10 16 18 24 21 16 24 13 32 10 24 2 21 10 18Z" fill="white"/>
  </svg>;
}

export function Awards({player,today}){
  const earned=Object.keys(medals).filter(k=>k==="daily"?player.daily===today:player[k]);
  return earned.length?<span className="family-medals">{earned.map(k=><Medal key={k} kind={k}/>)}</span>:null;
}

export function WeeklyCup({rounds,stars}){
  const id=useId(),won=rounds>=5;
  return <div className="weekly-cup">
    <svg viewBox="0 0 420 96" aria-hidden="true">
      <defs><linearGradient id={id}>
        <stop stopColor="#ff9829"/><stop offset=".3" stopColor="#fff9a4"/><stop offset=".68" stopColor="#ffcc34"/><stop offset="1" stopColor="#fa8521"/>
      </linearGradient></defs>
      <g fill={won?`url(#${id})`:"#a39cde"} stroke={won?"#ffed8e":"#ece4ff"} strokeWidth="3">
        <path d="M39 23H14Q14 53 46 51M65 23H90Q90 53 58 51" fill="none" strokeWidth="6"/>
        <path d="M28 16H76Q76 54 57 59V69L69 74H35L47 69V59Q28 54 28 16Z"/>
        <rect x="24" y="12" width="56" height="8" rx="4"/>
        <rect x="28" y="75" width="48" height="10" rx="4" fill="#432274"/>
      </g>
      <path d={star} transform="translate(52 37) scale(.66)" fill={won?"#bc5312":"#554197"}/>
      <path d="M87 2 90 10 98 13 90 16 87 24 84 16 76 13 84 10ZM17 57 20 64 27 67 20 70 17 77 14 70 7 67 14 64Z" fill="white"/>
      {[0,1,2,3,4].map(i=><g key={i} transform={`translate(${134+i*62} 47)`}>
        {i<4&&<path d="M13 0H49" stroke={i+1<rounds?"#ffda60":"#8471b9"} strokeWidth="5"/>}
        <circle r="26" fill="#24154e" stroke={i<rounds?"#ffb72f":"#7760ab"} strokeWidth="3"/>
        <path d={star} fill={i<rounds?`url(#${id})`:"#483574"} stroke={i<rounds?"#fff9ae":"#907bc8"} strokeWidth="2" strokeLinejoin="round"/>
      </g>)}
    </svg>
    <p>{won?"Family champions · ":""}{rounds} / 5 rounds this week · {stars} stars</p>
  </div>;
}
