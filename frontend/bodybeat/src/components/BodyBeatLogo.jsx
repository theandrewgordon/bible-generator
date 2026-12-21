import {useId} from "react";

// Hand-lettered outlines keep the title consistent on TVs and phones.
const B="M0 0H37Q62 0 62 21Q62 34 50 39Q65 43 65 58Q65 82 36 82H0Z M23 17V32H31Q41 32 41 24Q41 17 31 17Z M23 48V65H33Q43 65 43 56Q43 48 33 48Z";
const letters=[
  [0,B],
  [69,"M34 15A34 34 0 1 1 33.99 15Z"],
  [141,"M42 -4H64V82H44L43 76Q37 83 26 83Q0 83 0 49Q0 15 27 15Q36 15 42 21Z M43 49Q43 34 33 34Q22 34 22 49Q22 64 33 64Q43 64 43 49Z"],
  [208,"M0 17H24L35 54L44 17H67L45 82Q39 104 16 104H7V86H14Q22 86 24 80Z"],
  [285,B],
  [354,"M63 55H22Q23 66 36 66Q45 66 54 60L62 74Q53 83 33 83Q0 83 0 50Q0 15 33 15Q66 15 63 55Z M22 42H42Q41 31 32 31Q23 31 22 42Z"],
  [421,"M43 17H64V82H43V76Q37 83 26 83Q0 83 0 49Q0 15 27 15Q37 15 43 22Z M43 49Q43 34 33 34Q22 34 22 49Q22 64 33 64Q43 64 43 49Z"],
  [489,"M10 3L32 -2V17H48V35H32V56Q32 65 42 64L49 63V80Q44 83 33 83Q10 83 10 61V35H0V17H10Z"]
];
export function BodyBeatLogo(){
  const id="title"+useId().replace(/[^a-z0-9]/gi,"");
  const ink="#130b39";
  return <h1 className="bodybeat-title" aria-label="BodyBeat">
    <svg viewBox="0 0 648 174" aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        {[[0,"#ffffff","#f1ffff","#8cf3ff","#35b3ff"],[1,"#ffffbd","#dcff65","#acfc32","#31d989"]].map(([n,a,b,c,d])=>
          <linearGradient key={n} id={id+n} x2="0" y2="1">
            <stop stopColor={a}/><stop offset=".48" stopColor={b}/><stop offset=".5" stopColor={c}/><stop offset="1" stopColor={d}/>
          </linearGradient>)}
      </defs>
      <g transform="translate(65 37) skewX(-11) rotate(-2 268 41)" fillRule="evenodd">
        <path d="M-3 34H-51L-21 53H-39L-6 74H3M532 27H578L548 46H566L531 70Z" fill="#ff48af" stroke={ink} strokeWidth="10"/>
        <path d="M-43 38H-3L-18 45Z M569 31H533L542 39Z" fill="#ffd7fa"/>
        {[[12,25,ink],[12,17,"#8742db"],[7,15,"#4c209b"],[0,12,ink]].map(([dy,width,color])=>
          <g key={width} transform={`translate(0 ${dy})`} stroke={color} strokeWidth={width} fill={color}>
            {letters.map(([x,d])=><path key={x} transform={`translate(${x} 0)`} d={d}/>)}
          </g>)}
        {letters.map(([x,d],i)=><path key={x} transform={`translate(${x} 0)`} d={d} fill={`url(#${id}${i<4?0:1})`}
          stroke={i<4?"#edffff":"#f4ffac"} strokeWidth="2"/>)}
        <g transform="translate(103 49)">
          <circle r="28" fill={ink}/>
          <circle r="22" stroke="#6340b3" strokeWidth="3" fill="none"/>
          <path d="M-22 -8Q-18 -18 -9 -21M9 21Q18 17 22 8" fill="none" stroke="#85faff" strokeWidth="4"/>
          <circle r="14" fill="#ff4499"/><circle r="5" fill="#fff5ab"/>
        </g>
        <path d="M56 118H283L296 104 309 130 324 99 338 118H494" fill="none" stroke={ink} strokeWidth="15"/>
        <path d="M56 118H283L296 104 309 130 324 99 338 118H494" fill="none" stroke="#ff55c2" strokeWidth="7"/>
        <path d="M294 107L296 104 309 130 324 99 338 118" fill="none" stroke="#fff1a2" strokeWidth="5"/>
      </g>
      <path d="M82 24 86 41 104 45 86 49 82 67 78 49 60 45 78 41Z M556 3 559 17 574 20 559 23 556 38 553 23 538 20 553 17Z" fill="white"/>
      <path d="M321 26 301 8 318 6 329 26Z M336 22 340 2 353 6 343 23Z" fill="#ffda46"/>
    </svg>
  </h1>;
}
