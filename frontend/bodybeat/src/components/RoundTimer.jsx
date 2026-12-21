import { memo, useId } from "react";

// Read the game's clock directly. No separate interval can drift during a pause.
export const RoundTimer=memo(function RoundTimer({time="00:00",urgent=false,elapsed=false}){
  const id="clock"+useId().replace(/[^a-z0-9]/gi,"");
  const seconds=Number(time.split(":").at(-1));
  const final=urgent&&!elapsed;
  const active=final?Math.min(10,seconds):10;
  const light=final?"#ffdf55":"#72faff";
  const mid=final?"#ff662e":"#1bb9fc";
  const deep=final?"#ac144d":"#5330bf";
  const ink="#110c32";
  const rim=`url(#${id}rim)`,gold=`url(#${id}gold)`;
  return <svg id="timer-badge" role="timer" aria-label={`${time} ${elapsed?"elapsed":"remaining"}`}
    viewBox="0 0 220 76" strokeLinejoin="round">
    <defs>
      <linearGradient id={id+"rim"} x2="0" y2="1">
        <stop stopColor="white"/><stop offset=".23" stopColor={light}/>
        <stop offset=".55" stopColor={mid}/><stop offset=".86" stopColor={deep}/><stop offset="1" stopColor={light}/>
      </linearGradient>
      <linearGradient id={id+"gold"} x2="0" y2="1">
        <stop stopColor="#fffcd1"/><stop offset=".4" stopColor="#ffda43"/>
        <stop offset=".72" stopColor="#f57818"/><stop offset="1" stopColor="#fff47d"/>
      </linearGradient>
    </defs>
    <path d="M39 11H193L217 39 193 68H39Z" fill={rim} stroke={ink} strokeWidth="5"/>
    <path d="M42 18H190L207 39 189 61H42Z" fill={ink} stroke={light} strokeWidth="2"/>
    <path d="M185 29 195 39 185 49 185 43 189 39 185 35Z" fill={light}/>
    <text x="127" y="48" fill={final?"#fff3b2":"white"} fontFamily="Arial, sans-serif"
      fontWeight="900" fontSize={Math.min(38,197/time.length)} letterSpacing="1"
      style={{fontVariantNumeric:"tabular-nums"}} textAnchor="middle">{time}</text>
    {Array.from({length:10},(_,i)=><rect key={i} x={75+i*10.6} y="52" width="8.4" height="5"
      rx="1.7" fill={i<active?light:"#51415d"}/>)}
    <g stroke={ink} strokeWidth="3">
      <rect x="26" y="2" width="22" height="12" rx="4" fill={gold}/>
      <path d="M10 26 4 18 13 10 20 19 M53 20 62 10 70 18 63 26" fill={rim}/>
      <circle cx="37" cy="41" r="32" fill={gold}/>
      <circle cx="37" cy="41" r="25" fill={deep}/>
      <circle cx="37" cy="41" r="21" fill={ink} stroke="none"/>
    </g>
    <g transform="translate(37 41)" strokeLinecap="round">
      {Array.from({length:12},(_,i)=><path key={i} transform={`rotate(${30*i})`}
        d={i%3?"M0 -19V-18":"M0 -20V-16"} stroke={i%3?light:"white"} strokeWidth={i%3?1.8:3}/>)}
      <path d="M-9 5 0 0" stroke="#fff" strokeWidth="4"/>
      <path d="M0 0V-14" transform={`rotate(${seconds*6})`} stroke={light} strokeWidth="4"/>
      <circle r="4.3" fill={gold} stroke={ink} strokeWidth="1.3"/>
    </g>
    <path d="M16 9 18 18 27 20 18 22 16 31 14 22 5 20 14 18Z M193 4 195 12 203 14 195 16 193 24 191 16 183 14 191 12Z" fill="white"/>
  </svg>;
});
