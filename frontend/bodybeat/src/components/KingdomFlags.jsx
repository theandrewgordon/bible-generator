import {useId} from "react";

const ink="#160e3c";

function Pennant({x,won,number,gold,silk}){
  return <g transform={`translate(${x} 0)`} strokeLinejoin="round">
    <ellipse cx="0" cy="64" rx="17" ry="4" fill={ink}/>
    <path d="M-13 62 -8 55H8L13 62Z" fill={won?gold:"#817eae"} stroke={ink} strokeWidth="2"/>
    <path d="M0 57V12" stroke={ink} strokeWidth="8"/>
    <path d="M0 57V12" stroke={won?"#ffd551":"#b9bce2"} strokeWidth="4"/>
    <path d="M1 13Q17 7 33 13T64 12L54 28 64 43Q49 50 33 44T1 44Z" fill={won?silk:"#322958"} stroke={ink} strokeWidth="6"/>
    <path d="M1 13Q17 7 33 13T64 12L54 28 64 43Q49 50 33 44T1 44Z" fill={won?silk:"#322958"}
      stroke={won?gold:"#aea9dd"} strokeWidth="2.6" strokeDasharray={won?undefined:"5 3"}/>
    {won&&<>
      <path d="M35 15Q46 20 60 15L51 28 59 42Q49 46 34 41Z" fill="#260e5d" opacity=".3"/>
      <path d="M5 15Q17 11 33 15L31 18Q17 15 5 19Z" fill="white" opacity=".7"/>
      <path d="M36 30 42 36 53 22" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round"/>
      <path d="M36 30 42 36 53 22" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round"/>
    </>}
    <circle cy="9" r="5.5" fill={won?gold:"#bbb9e8"} stroke={ink} strokeWidth="2"/>
    <circle cx="18" cy="28" r="12" fill={ink}/>
    <text x="18" y="35" fontSize="20" fontFamily="Arial, sans-serif" fontWeight="900" textAnchor="middle" fill={won?"#fff4ab":"#e4e3ff"}>{number}</text>
  </g>;
}

export function KingdomFlags({flags=[],color,locked=false}){
  const id="race"+useId().replace(/[^a-z0-9]/gi,"");
  const gold=`url(#${id}gold)`,silk=`url(#${id}silk)`;
  const first=!!flags?.[0]&&!locked,second=!!flags?.[1]&&!locked;
  const won=first&&second;
  const label=locked?"Kingdom locked":`First flag ${first?"earned":"needed"}, second flag ${second?"earned":"needed"}`;
  return <svg className="kingdom-flags" viewBox="0 0 272 72" role="img" aria-label={label}>
    <defs>
      <linearGradient id={id+"gold"} x2=".15" y2="1">
        <stop stopColor="white"/><stop offset=".35" stopColor="#ffec70"/>
        <stop offset=".75" stopColor="#f5991a"/><stop offset="1" stopColor="#ffe789"/>
      </linearGradient>
      <linearGradient id={id+"silk"}>
        <stop stopColor={color}/><stop offset=".35" stopColor={color}/>
        <stop offset=".63" stopColor="#8850d9"/><stop offset="1" stopColor={color}/>
      </linearGradient>
    </defs>
    <g fill="none" strokeLinecap="round">
      <path d="M22 60Q74 72 115 45T217 58" stroke={ink} strokeWidth="9"/>
      <path d="M22 60Q74 72 115 45" stroke={first?"#ffdc54":"#8782b4"} strokeWidth="4" strokeDasharray={first?undefined:"3 8"}/>
      <path d="M115 45Q156 18 217 58" stroke={second?"#ffdc54":"#8782b4"} strokeWidth="4" strokeDasharray={second?undefined:"3 8"}/>
    </g>
    <Pennant x={22} number={1} won={first} gold={gold} silk={silk}/>
    <Pennant x={190} number={2} won={second} gold={gold} silk={silk}/>
    <g transform="translate(136 36)" strokeLinejoin="round">
      <circle r="26" fill={ink} stroke={won?gold:locked?"#9289c0":color} strokeWidth="3"/>
      {locked?<g stroke="#d9d5ff" strokeWidth="4">
        <path d="M-9 -3V-9A9 9 0 0 1 9 -9V-3" fill="none"/>
        <rect x="-13" y="-5" width="26" height="20" rx="5" fill="#625698"/>
        <path d="M0 3V8" strokeLinecap="round"/>
      </g>:won?<g>
        <path d="M-16 9 -21 -12 -8 -4 0 -18 8 -4 21 -12 16 9Z" fill={gold} stroke="#fff0b0" strokeWidth="1.5"/>
        <path d="M-15 13H15" stroke="#ffd440" strokeWidth="4" strokeLinecap="round"/>
        <path d="M0 -10 6 -2 0 6 -6 -2Z" fill={color} stroke={ink} strokeWidth="1.8"/>
        {[-1,1].map(s=><path key={s} transform={`translate(${s*27} -16)`} d="M0 -11 2 -2 10 0 2 2 0 11 -2 2 -10 0 -2 -2Z" fill="#fffb9f"/>)}
      </g>:<g>
        <path d="M-16 13V-4H-6V-10H6V-4H16V13Z" fill="#fff5de"/>
        <path d="M-20 -3 -12 -14 -5 -3Z M-9 -9 0 -21 9 -9Z M5 -3 12 -14 20 -3Z" fill={color}/>
        <path d="M-5 13V6A5 5 0 0 1 5 6V13" fill={ink}/>
      </g>}
    </g>
  </svg>;
}
