import { memo } from "react";

const ink="#150e3b";

// Keep gestures in mirrored screen coordinates, just like the menu cards.
export const MenuPose=memo(function MenuPose({move}){
  const wide=move==="back";
  return <svg className="menu-pose" viewBox="0 0 128 96" aria-hidden="true"
    stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    {[-1,1].map(side=>{
      const up=move==="pick"||move===(side<0?"left":"right");
      const active=up||wide;
      const color=active?(side<0?"#21eaff":"#ff5398"):"#9096cd";
      const arm=up?"M80 63 104 53 110 24":wide?"M80 63 113 63":"M80 63 96 71 103 83";
      return <g key={side} transform={side<0?"translate(128 0) scale(-1 1)":undefined}>
        <path d={arm} strokeWidth="15" fill="none"/>
        <path d={arm} strokeWidth="7" stroke={active?"#f1f6ff":"#a1a2ce"} fill="none"/>
        <g transform={up?"translate(110 24)":wide?"translate(113 63)":"translate(103 83)"}>
          {up&&<path d="M-14 -12 -19 -17 M-2 -17 -3 -22 M11 -14 15 -19" stroke={color} strokeWidth="4"/>}
          <circle r={active?13:9} fill={color}/>
          {active&&<>
            <path d="M-9 6Q0 11 10 0Q10 8 2 10Q-4 12 -9 6" fill="#28085d" opacity=".3" stroke="none"/>
            <path d="M-6 -4 Q-5 -7 0 -7" stroke="white"/>
          </>}
        </g>
      </g>;
    })}
    <rect x="44" y="51" width="40" height="41" rx="14" fill="#bebff3"/>
    <rect x="46" y="55" width="36" height="30" rx="13" fill="#f9fcff" stroke="none"/>
    <circle cx="64" cy="74" r="13" fill={ink} stroke="none"/>
    <path d="M64 63 67 70 75 71 69 77 71 84 64 80 57 84 59 77 53 71 61 70Z" fill="#ffcc36" stroke="none"/>
    <path d="M64 63V74L53 71 61 70Z" fill="#ffffce" stroke="none"/>
    <rect x="33" y="8" width="62" height="47" rx="23" fill="#ffc436"/>
    <path d="M45 17Q60 6 80 15" stroke="#fff8bc" strokeWidth="3" fill="none"/>
    <rect x="35" y="16" width="58" height="43" rx="19" fill="#f7fcff"/>
    <rect x="40" y="23" width="48" height="31" rx="15" fill={ink} stroke="none"/>
    {[-1,1].map(side=><g key={side}>
      <rect x={58+30*side} y="28" width="12" height="24" rx="6" fill="#ffa922"/>
      <path d={`M${64+30*side} 33v7`} stroke="#fff4ac" strokeWidth="3"/>
      <ellipse cx={64+16*side} cy="42" rx="4" ry="2" fill="#ff81b9" stroke="none"/>
      {move==="pick"?
        <path d={`M${59+10*side} 37q5 -9 10 0`} stroke="#78ffff" fill="none"/>:
        <rect x={60+10*side} y="29" width="8" height="11" rx="4" fill="#78ffff" stroke="none"/>}
    </g>)}
    <path d="M59 43Q64 50 69 43" fill="none" stroke="white" strokeWidth="3"/>
  </svg>;
});
