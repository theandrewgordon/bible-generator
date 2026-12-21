import {memo,useId} from "react";

// The chest only knows how far along the player is. Never preload the secret portrait.
export const MysteryChest=memo(function MysteryChest({stars,goal}){
  const id="chest"+useId().replace(/[^a-z0-9]/gi,"");
  const fill=name=>`url(#${id+name})`;
  const pct=Math.max(0,Math.min(1,stars/goal));
  const ink="#210c48";
  const gold=fill("gold");
  return <svg className="mystery-ride" viewBox="0 0 180 180" aria-hidden="true" strokeLinejoin="round">
    <defs>
      <linearGradient id={id+"gold"} x2=".18" y2="1">
        <stop stopColor="#fffedf"/><stop offset=".3" stopColor="#ffe455"/>
        <stop offset=".72" stopColor="#f39121"/><stop offset="1" stopColor="#ffd154"/>
      </linearGradient>
      <linearGradient id={id+"velvet"} x2="0" y2="1">
        <stop stopColor="#ff97fc"/><stop offset=".24" stopColor="#ad49db"/>
        <stop offset=".66" stopColor="#6a30b9"/><stop offset="1" stopColor="#391884"/>
      </linearGradient>
      <linearGradient id={id+"wing"} x2=".25" y2="1">
        <stop stopColor="#ffffff"/><stop offset=".48" stopColor="#83fafa"/><stop offset="1" stopColor="#3366ff"/>
      </linearGradient>
      <radialGradient id={id+"glow"}>
        <stop stopColor="#fffadc"/><stop offset=".35" stopColor="#59ffed"/>
        <stop offset=".71" stopColor="#8462ff"/><stop offset="1" stopColor="#8a31fa" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="90" cy="90" r="90" fill={fill("glow")} opacity={.26+.74*pct}/>
    <ellipse cx="90" cy="153" rx="62" ry="9" fill="#120931" opacity=".65"/>
    <g transform="translate(90 95)" fill="#ffe989" opacity={pct*pct}>
      {[-46,-23,0,23,46].map(a=><path key={a} transform={`rotate(${a})`} d="M0 0 -8 -85 0 -94 8 -85Z"/>)}
    </g>
    {[false,true].map(flip=><g key={String(flip)} transform={flip?"translate(180 0) scale(-1 1)":undefined}>
      <path d="M48 77Q19 65 4 43Q1 66 14 79L5 75Q8 94 24 100L14 99Q21 115 44 116Z"
        fill={fill("wing")} stroke={ink} strokeWidth="4"/>
      <path d="M8 54Q15 74 39 83L36 76Z M12 82Q21 95 39 96L34 90Z M21 103L40 111 37 105Z" fill="white"/>
      <path d="M14 79 36 88M24 100 37 103" stroke="#2b438e" strokeWidth="2"/>
    </g>)}
    <path d="M33 91Q32 48 67 48H113Q148 48 147 91L142 144Q141 153 131 153H49Q39 153 38 144Z"
      fill={fill("velvet")} stroke={ink} strokeWidth="7"/>
    <path d="M36 83Q37 51 65 51H115Q143 51 144 83" fill="none" stroke={gold} strokeWidth="7"/>
    <path d="M45 75Q49 59 66 59H117L131 66H70Z" fill="#ffc4ff" opacity=".65"/>
    <path d="M39 105H141L139 142Q90 156 41 142Z" fill={fill("velvet")}/>
    <path d="M37 133 49 144H131L143 133V146L135 153H45L37 146Z" stroke={ink} strokeWidth="3" fill={gold}/>
    {[false,true].map(flip=><g key={String(flip)} transform={flip?"translate(180 0) scale(-1 1)":undefined}>
      <path d="M48 145 45 90Q46 59 61 51H74Q59 65 59 89L62 145Z" fill={gold} stroke="#793542" strokeWidth="2.5"/>
      <path d="M49 86Q50 67 60 59L55 84Z" fill="#fff9cc"/>
      <circle cx="54" cy="131" r="3" fill="#914131"/>
      <path d="M53 103 60 114 54 124 47 114Z" fill="#33eaff" stroke={ink} strokeWidth="2"/>
      <path d="M53 105V114H49Z" fill="white"/>
    </g>)}
    <rect x="31" y="85" width="118" height="17" rx="5" fill={gold} stroke={ink} strokeWidth="4"/>
    <path d="M36 91H144" stroke="#ffffce" strokeWidth="3" strokeLinecap="round"/>
    <path d="M90 64 117 79V110L90 130 63 110V79Z" fill={gold} stroke={ink} strokeWidth="4"/>
    <path d="M90 72 110 83V107L90 122 70 107V83Z" fill="#24124d" stroke="#fff5ba" strokeWidth="2"/>
    <path d="M81 91C81 78 102 79 100 91C99 97 90 96 90 102" fill="none" stroke="#fff16d" strokeWidth="7" strokeLinecap="round"/>
    <circle cx="90" cy="111" r="3.8" fill="white"/>
    <g transform="translate(90 36)">
      <path d="M0 -23 16 0 0 19 -16 0Z" fill="#16ccc9" stroke={ink} strokeWidth="4"/>
      <path d="M0 -20 14 0H-14Z" fill="#a1ffff"/>
      <path d="M0 -20 0 0H-14Z" fill="white"/>
      <path d="M0 0H14L0 16Z" fill="#436aff"/>
    </g>
    {[[39,44],[133,73],[151,31],[23,130],[115,19],[158,121],[61,23]].map(([x,y],i)=>
      <path key={x} transform={`translate(${x} ${y}) scale(${i<2?1:.75*pct})`} fill={i%2?"#fffc97":"white"}
        d="M0 -15 3 -3 12 0 3 3 0 15 -3 3 -12 0 -3 -3Z"/>)}
  </svg>;
});
