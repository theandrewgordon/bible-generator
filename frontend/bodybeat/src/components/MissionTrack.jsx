import { memo, useId } from "react";

const palettes={
  volcano:["#391448","#fd4832","#ffbd24","#fff780"],
  worship:["#532598","#dc71c5","#ffb690","#ffff99"],
  space:["#090e4a","#39238b","#448fff","#52ffed"]
};

function Horizon({theme}){
  if(theme==="volcano")return <>
    <circle cx="218" cy="22" r="15" fill="#ffed8b"/>
    <path d="M0 36 31 15 43 25 61 6 90 31 110 22 149 36 185 14 203 32 245 8 286 34V48H0Z" fill="#882355"/>
    <path d="M0 43 35 25 50 32 66 17 77 17 108 41 139 28 162 38 200 9 211 9 250 39 271 20 290 35V50H0Z" fill="#341336"/>
    <path d="M156 44 200 9H211L230 25 211 16 222 33 205 15 199 21 202 13Z M50 32 66 17H77L91 29 74 21 79 30 69 20Z" fill="#ff6625"/>
    <path d="M0 39 41 42 74 37 107 42 164 39 199 42 257 35 286 40V46H0Z" fill="#ff5531"/>
    <path d="M25 42 75 38 63 41 114 43 70 43Z M213 42 258 36 241 40 273 40Z" fill="#fff074"/>
  </>;
  if(theme==="worship")return <>
    <circle cx="192" cy="21" r="17" fill="#fffbbb"/>
    {[0,1,2,3,4,5].map(i=><path key={i} transform={`translate(${i*53-14} ${i%2?5:0})`}
      d="M0 37Q1 23 14 26C12 10 39 5 41 24Q55 19 60 37V52H0Z" fill="#fff1df"/>)}
    <path d="M0 28 Q18 15 31 35Q50 24 65 39Q90 21 103 35Q127 23 147 38Q179 15 202 38Q216 27 230 34Q258 14 286 33V48H0Z" fill="#bfa3ff"/>
    <path d="M0 42Q22 30 54 43Q88 30 130 43Q159 34 189 42Q211 31 239 41Q260 31 286 39V48H0Z" fill="#7e55d8"/>
  </>;
  return <>
    <path d="M0 40Q67 -8 126 20T284 3L284 23Q187 48 117 29T0 49Z" fill="#af4eff" opacity=".38"/>
    <g transform="translate(218 14) rotate(-19)">
      <circle r="13" fill="#ffb653"/>
      <path d="M-12 -4 H12 Q15 9 4 12Q-10 15 -13 1L10 0Z" fill="#ff6984"/>
      <path d="M-13 -4C-55 2 51 7 13 -4" fill="none" stroke="#fff4ac" strokeWidth="3"/>
    </g>
    <path d="M-5 44Q39 15 92 43L175 48Q227 24 287 33V50H0Z" fill="#181149" stroke="#92e6ff" strokeWidth="2"/>
  </>;
}

function Traveler({theme}){
  if(theme==="space")return <g stroke="#180e41" strokeWidth="1.6">
    <path d="M-8 -6Q-18 -12 -20 -5L-13 -1 -20 7Q-14 10 -6 5" fill="#ff4876"/>
    <path d="M-13 -4 Q2 -16 20 0Q2 15 -13 4Z" fill="#f6ffff"/>
    <path d="M9 -7Q16 -4 20 0Q14 5 9 6Z" fill="#ff4262"/>
    <circle r="5" fill="#18ceff"/><circle cx="-1" cy="-1" r="1.8" stroke="none" fill="white"/>
    <path d="M-13 -3 -26 0 -13 3Z" fill="#ffee55" stroke="#ff8235"/>
  </g>;
  if(theme==="worship")return <g stroke="#412373" strokeWidth="1.7">
    <path d="M-6 4Q-6 -12 10 -18Q9 -6 2 4Z" fill="#e3caff"/>
    <path d="M-10 1 -21 -4 -17 3 -22 9 -9 7Q6 17 15 -3L20 -5 15 -7Q12 -14 4 -6L1 -3Q-5 -14 -21 -17Q-17 -10 -13 -9L-17 -9Q-15 -3 -10 1Z" fill="#fffef6"/>
    <circle cx="11" cy="-6" r="1.3" fill="#291643" stroke="none"/>
    <path d="M15 -7 22 -5 14 -3Z" fill="#ffae23" stroke="none"/>
  </g>;
  return <>
    <path d="M-5 13Q-18 9 -20 -4L-11 0Q-20 -10 -16 -17Q-10 -8 -4 -9L-7 -17Q3 -16 10 -9Q22 6 8 13Z" fill="#ff5229" stroke="#461036" strokeWidth="2"/>
    <path d="M-12 -6Q-5 0 -1 -1L-3 -10Q15 -7 13 4Q8 15 -3 10Z" fill="#ffcf24"/>
    <path d="M3 -6 6 -1 12 0 8 4 8 9 3 6 -3 9 -2 3 -6 -1 0 -1Z" fill="#fffce2"/>
  </>;
}

export const MissionTrack=memo(function MissionTrack({theme,progress}){
  const id="journey"+useId().replace(/[^a-z0-9]/gi,"");
  const pct=Math.max(0,Math.min(100,Number(progress)||0));
  const [top,mid,bottom,light]=palettes[theme]||palettes.volcano;
  const x=26+2.32*pct;
  return <svg className="mission-track" viewBox="0 0 284 48" role="progressbar"
    aria-label="Mission progress" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100">
    <defs>
      <linearGradient id={id} x2="0" y2="1"><stop stopColor={top}/><stop offset=".64" stopColor={mid}/><stop offset="1" stopColor={bottom}/></linearGradient>
      <clipPath id={id+"clip"}><rect x="3" y="3" width="278" height="42" rx="21"/></clipPath>
    </defs>
    <rect x="2" y="2" width="280" height="44" rx="22" fill={`url(#${id})`} stroke={light} strokeWidth="3"/>
    <g clipPath={`url(#${id}clip)`}>
      <Horizon theme={theme}/>
      {[31,49,94,115,136,169,254,265].map((a,i)=><path key={a} transform={`translate(${a} ${8+i*7%11})`} d="M0 -4 1 -1 4 0 1 1 0 4 -1 1 -4 0 -1 -1Z" fill="white"/>)}
      <g strokeLinecap="round">
        <path d="M26 25H258" stroke="#160f3f" strokeWidth="10"/>
        <path d="M26 25H258" stroke="white" strokeDasharray="1 8" strokeWidth="3" opacity=".74"/>
        <path d={`M26 25H${x}`} stroke={light} strokeWidth="7"/>
        <path d={`M26 24H${x}`} stroke="white" strokeWidth="2"/>
      </g>
      {[25,50,75,100].map(n=><g key={n} transform={`translate(${26+2.32*n} 25)`}>
        <path d="M0 -11 3 -4 11 -3 5 2 7 10 0 6 -7 10 -5 2 -11 -3 -3 -4Z" fill={pct>=n?"#ffc827":"#281b53"} stroke={pct>=n?"#fffbd6":"#dfdbff"} strokeWidth="2" strokeLinejoin="round"/>
        {pct>=n&&<path d="M0 -9V0L-8 -2 -3 -3Z" fill="white"/>}
      </g>)}
      {pct<100 && <g transform={`translate(${x} 25)`} strokeLinejoin="round"><Traveler theme={theme}/></g>}
    </g>
  </svg>;
});
