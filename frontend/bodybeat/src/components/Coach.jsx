import {useEffect,useState} from "react";

export const characters=[
  ["Pip","#79f2cd","Let's move!",0],
  ["Nova","#ff99cc","Shine bright!",3],
  ["Bolt","#ffcc53","Power up!",8]
];

export function Coach({cue,skin=0,points=0,bpm=118,paused=false,calm=false}) {
  const [happy,celebrate]=useState(false);
  useEffect(()=>{
    if(!points) return;
    celebrate(true);
    const timer=setTimeout(()=>celebrate(false),620);
    return ()=>clearTimeout(timer);
  },[points]);
  const move=cue?.move || "dance";
  const [name,paint]=characters[skin]||characters[0];
  const still=move==="freeze" && !cue?.next;
  const high=["reach_up","gate","lava"].includes(move) || (happy && !cue && !calm);
  const duck=move==="duck";
  const lean=cue?.text==="Lean left"?-16:cue?.text==="Lean right"?16:0;
  return <svg aria-label={name+" • "+(cue?.text||"Dance")} role="img" viewBox="0 0 240 245"
    className={"bb-robot "+(still||paused||calm?"rest":"")} style={{"--pulse":60/bpm+"s"}}>
    <ellipse cx="120" cy="223" rx="68" ry="10" fill="#100b37" opacity=".4"/>
    <g className="sway">
      {[-1,1].map(side=>{
        const step=move===(side<0?"step_left":"step_right");
        const x=120+side*(step?69:31),y=step?196:214;
        return <g key={side}><path stroke="#171536" strokeWidth="18" strokeLinecap="round" fill="none"
          d={`M${120+side*16} ${duck?183:162} L${120+side*(duck?50:26)} 190 L${x} ${y}`}/>
          <rect x={x-19} y={y-10} rx="10" width="38" height="18" fill={step?"#fff462":paint} stroke="#251942" strokeWidth="4"/></g>;
      })}
      <g style={{transform:duck?"translateY(28px)":lean?"rotate("+lean+"deg)":"none",transformOrigin:"120px 170px",transition:"transform .25s"}}>
        {[-1,1].map(side=>{
          const reach=move==="star" || move===(side<0?"reach_left":"reach_right");
          const bolt=move.startsWith("bolt_");
          const up=high || move===(side<0?"bolt_left":"bolt_right");
          const x=120+side*(move==="dig"?14:up?74:reach?102:bolt?85:60), y=move==="dig"?187:up?25:reach?111:bolt?178:still?117:156;
          if(move==="heart")return null;
          return <g key={side}><path d={`M${120+side*27} 116 Q${120+side*63} ${up?82:130} ${x} ${y}`} stroke="#241b4a" strokeWidth="17" fill="none" strokeLinecap="round"/>
            <circle cx={x} cy={y} r="15" stroke="#241b4a" strokeWidth="4" fill={side<0?"#00f0ff":"#ff4389"}/>
            {(reach||up||bolt)&&<circle cx={x} cy={y} r="18" stroke="#fff" fill="none" strokeWidth="3"/>}</g>;
        })}
        <rect x="85" y="97" width="70" height="77" rx="28" fill={paint} stroke="#241b4a" strokeWidth="6"/>
        <path d="M120 125l6 12 13 2-10 9 3 13-12-6-12 6 3-13-10-9 13-2z" fill="#241b4a"/>
        <path d="M120 42V20" stroke="#241b4a" strokeWidth="7"/>
        <circle cx="120" cy="18" r="10" fill="#fff468" stroke="#241b4a" strokeWidth="4"/>
        <rect x="60" y="36" width="120" height="80" rx="34" fill="#fffdf6" stroke="#241b4a" strokeWidth="6"/>
        <rect x="71" y="49" width="98" height="55" rx="25" fill="#201a46"/>
        {[60,180].map(x=><rect key={x} x={x-9} y="61" width="18" height="34" rx="9" fill={paint} stroke="#241b4a" strokeWidth="4"/>)}
        {happy?<path d="M88 76q8-16 16 0m32 0q8-16 16 0" fill="none" stroke={paint} strokeWidth="5" strokeLinecap="round"/>:
          [96,144].map(x=><rect key={x} x={x-5} y="62" width="10" height={still?5:17} rx="5" fill={paint}/>)}
        <path d="M109 85q11 12 22 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round"/>
        {move==="heart"&&<g>
          <path d="M87 120 Q45 165 108 143 M153 120 Q195 165 132 143" fill="none" strokeWidth="16" stroke="#241b4a"/>
          <circle cx="106" cy="141" r="15" fill="#00f0ff" stroke="white" strokeWidth="3"/>
          <circle cx="134" cy="141" r="15" fill="#ff4389" stroke="white" strokeWidth="3"/>
        </g>}
        {skin===1&&<path d="M78 46L50 21v34zM78 46l20-23v31z" fill={paint}/>}
        {skin===2&&<path d="M57 46Q104-8 174 41l22 9H57Z" fill={paint} stroke="#241b4a" strokeWidth="4"/>}
      </g>
    </g>
  </svg>;
}
