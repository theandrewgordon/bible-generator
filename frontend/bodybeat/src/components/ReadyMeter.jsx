import {useId} from "react";

const ink="#0d0930";

export function ReadyMeter({value=0}){
  const id="ready"+useId().replace(/[^a-z0-9]/gi,"");
  const pct=Math.min(100,Math.max(0,value));
  const end=63+2.94*pct;
  const active=pct>0;
  const color=active?"#74ffcf":"#79caff";
  return <svg className="ready-meter" viewBox="0 0 420 68" role="progressbar" aria-label="Ready"
    aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct} strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <linearGradient id={id+"bar"} gradientUnits="userSpaceOnUse" x1="63" x2="357">
        <stop stopColor="#2ce5ff"/><stop offset=".6" stopColor="#6affa2"/><stop offset="1" stopColor="#ffed59"/>
      </linearGradient>
      <linearGradient id={id+"shell"} x2="0" y2="1">
        <stop stopColor="white"/><stop offset=".36" stopColor="#aaa4ff"/>
        <stop offset=".65" stopColor="#8753dc"/><stop offset="1" stopColor="#483391"/>
      </linearGradient>
      <linearGradient id={id+"star"} x2="0" y2="1">
        <stop stopColor="#ffffcf"/><stop offset=".43" stopColor="#ffe853"/>
        <stop offset="1" stopColor="#ff8219"/>
      </linearGradient>
      <clipPath id={id+"fill"}><rect x="63" y="21" width={end-63} height="26"/></clipPath>
      <g id={id+"film"}>
        {Array.from({length:15},(_,i)=><rect key={i} x={63+i*19.6} y="26" width="17" height="16" rx="3"/>)}
      </g>
    </defs>
    <rect x="37" y="16" width="348" height="36" rx="16" fill={ink} stroke="#9286ee" strokeWidth="2"/>
    <path d="M63 21H359M63 47H359" stroke="#938ace" strokeWidth="3" strokeDasharray="4 6"/>
    <use href={"#"+id+"film"} fill="#3c346e"/>
    <g clipPath={`url(#${id}fill)`}>
      <use href={"#"+id+"film"} fill={`url(#${id}bar)`}/>
      <path d="M66 29H357" stroke="white" strokeWidth="2" strokeDasharray="11 8.6" opacity=".64"/>
    </g>
    {active&&<path transform={`translate(${end} 34)`} d="M0 -14 3 -3 10 0 3 3 0 14 -3 3 -10 0 -3 -3Z" fill="white"/>}
    <g stroke={ink} strokeWidth="3">
      <path d="M9 15H17L21 7H43L48 15H56Q64 15 64 24V49Q64 58 56 58H10Q2 58 2 50V24Q2 15 9 15Z" fill={`url(#${id}shell)`}/>
      <path d="M4 30H62V47H4Z" fill="#423379" stroke="none"/>
      <circle cx="32" cy="36" r="21" fill={color}/>
      <circle cx="32" cy="36" r="15" fill={ink}/>
      <circle cx="55" cy="22" r="4" fill={active?"#66ff9d":"#ff6797"} strokeWidth="1.5"/>
    </g>
    {pct===100?<path d="M24 36 30 42 41 30" fill="none" stroke={color} strokeWidth="5"/>:
      <g><circle cx="32" cy="36" r="10" fill="#394eaf"/><circle cx="28" cy="32" r="4" fill="white"/><circle cx="37" cy="41" r="2" fill={color}/></g>}
    <g transform="translate(386 34)">
      <circle r="30" fill={ink} stroke={pct===100?"#ffec59":"#a58aff"} strokeWidth="3"/>
      <path d="M0 -26 8 -10 27 -7 14 6 16 24 0 16 -16 24 -14 6 -27 -7 -8 -10Z"
        fill={`url(#${id}star)`} stroke="#fff1a0" strokeWidth="2"/>
      <path d="M-8 -3V0M8 -3V0M-4 5Q0 10 4 5" stroke={ink} strokeWidth="3.4" fill="none"/>
      <path d="M-20 -25 -18 -18 -11 -16 -18 -14 -20 -7 -22 -14 -29 -16 -22 -18Z" fill="white"/>
    </g>
  </svg>;
}
