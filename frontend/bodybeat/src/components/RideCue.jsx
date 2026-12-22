import {memo,useId} from "react";

const star="M0-11Q1-1 9 0Q1 1 0 11Q-1 1-9 0Q-1-1 0-11";
const arrow="M-8 16V0H-19L0-20 19 0H8V16Z";
const symbols={
  "↑":arrow, "↓":arrow, "←":arrow, "→":arrow, "↖":arrow, "↗":arrow,
  "↔":"M-23 0-9-15V-6H9V-15L23 0 9 15V6H-9V15Z",
  "→←":"M-23-5H-16V-13L-2 0-16 13V5H-23ZM23-5H16V-13L2 0 16 13V5H23Z",
  "♢":"M0 17C-32-4-12-25 0-11 12-25 32-4 0 17Z",
  "✴":"M4-21-16 3H-3L-7 21 17-6H3L10-21Z",
  "♫":"M-10-13 13-18V9A7 6 0 1 1 8 3V-8L-5-5V13A7 6 0 1 1-10 7Z",
  "✓":"M-20 0-13-7-5 1 13-17 21-9-5 17Z"
};
const turns={"↓":180,"←":-90,"→":90,"↖":-45,"↗":45};
const gold=["#fffbd2","#ffd156","#b4510e","#ffcb46"];
const jewel=["#a9fcff","#26cdfd","#3846cd","#14185d"];
const gem=["#ccfff0","#53f4bd","#029579","#004252"];
const violet=["#7540bc","#402578","#23134e","#421a74"];
const emerald=["#109986","#00625c","#063941","#055b52"];

export const RideCue=memo(function RideCue({cue}){
  const id="cue"+useId().replace(/[^a-z0-9]/gi,"");
  const done=!!cue.confirmed;
  const icon=done?"✓":cue.icon;
  const label=cue.text==="Hands up to jump"?"Hop or lift hands":cue.text;
  // Size the sign around mixed-width lettering without a DOM measurement.
  const length=Array.from(label||"").reduce((sum,c)=>sum+(/[ ilItfj]/.test(c)?.32:/[mwMW]/.test(c)?.88:/[A-Z]/.test(c)?.72:.59),0);
  const width=Math.max(285,Math.ceil(length*34)+187);
  const fill=k=>"url(#"+id+k+")";
  const end=width-48;
  const plate="M79 15 H"+(end-12)+" Q"+end+" 15 "+(end+9)+" 27 L"+(end+28)+" 49  "+(end+9)+" 72 Q"+end+" 85 "+(end-12)+" 85 H79Z";
  return <div role="status" aria-label={done?label+" complete":label}
    className={"guided-cue ride-cue"+(done?" confirmed":"")} style={{width:width/34+"em"}}>
    <svg aria-hidden="true" viewBox={"0 0 "+width+" 100"} width="100%" style={{display:"block"}}>
      <defs>
        {[gold,done?gem:jewel,done?emerald:violet].map((colors,k)=>
          <linearGradient key={k} id={id+k} x2="0" y2="1">
            {colors.map((color,i)=><stop key={color} offset={[0,.38,.74,1][i]} stopColor={color}/>)}
          </linearGradient>)}
      </defs>
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d={plate} fill="#160f39" stroke="#160f39" strokeWidth="12" transform="translate(0 3)"/>
        <path d={plate} fill={fill(2)} stroke={fill(0)} strokeWidth="7"/>
        <path d={plate} fill="none" stroke="#fff3ba" strokeWidth="1.5"/>
        <path d={"M110 21H"+(end-11)+"q10 0 18 11L112 42Z"} fill="#fff" opacity=".09"/>
        <g transform={"translate("+(end+4)+" 50)"}>
          <path d="M0-14 10 0 0 14-10 0Z" fill={fill(1)} stroke="#ffdf86" strokeWidth="2.5"/>
          <path d="M0-11 0 0-7 0Z" fill="white" opacity=".8"/>
        </g>
        <g stroke="#211344" strokeWidth="4">
          <path d="M73 34Q42 34 6 13Q8 31 24 40L15 38Q20 52 35 58L26 57Q34 76 68 73" fill={fill(0)}/>
          <path d="M58 38 17 22Q29 41 56 45M56 49 26 43Q35 55 54 56M58 60 37 60Q44 67 59 68" fill="#fffadb" stroke="none"/>
          <circle cx="81" cy="52" r="44" fill={fill(0)}/>
          <circle cx="81" cy="49" r="37" fill={fill(1)} strokeWidth="3"/>
          <path d="M50 43C56 8 104 5 114 42Q83 28 50 43" fill="#fff" opacity=".27" stroke="none"/>
          <path d={symbols[icon]||symbols["♫"]} transform={"translate(81 50) rotate("+(turns[icon]||0)+")"} fill="white" strokeWidth="4.5"/>
        </g>
        <path d={star} transform="translate(50 19) scale(1.18)" fill="#fffbd0"/>
        <path d={star} transform="translate(115 76) scale(.82)" fill="#fffbd0"/>
        <text x={(130+end-14)/2} y="61" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="34" fill="#fff" stroke="#140b32" strokeWidth="3" paintOrder="stroke">{label}</text>
      </g>
    </svg>
  </div>;
});
