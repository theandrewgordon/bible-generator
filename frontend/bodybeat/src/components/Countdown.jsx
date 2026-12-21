import { useId } from "react";

// Outlined lettering keeps the start cue identical on the TV and phone.
const glyphs={
  3:"M-42 -31Q-37 -63 3 -63Q45 -63 44 -30Q44 -10 26 -4Q48 2 43 29Q38 62 -6 62Q-46 62 -47 27L-17 22Q-16 37 0 36Q14 36 14 23Q14 10 -15 13L-13 -12Q14 -10 14 -25Q14 -37 2 -37Q-10 -37 -12 -26Z",
  2:"M-45 -27Q-40 -63 5 -63Q46 -63 45 -28Q45 -4 13 14L-14 31H41L37 59H-49L-45 32L1 -4Q23 -20 12 -33Q-4 -45 -15 -21Z",
  1:"M-37 -36L-2 -60H27L17 32H39L36 59H-44L-41 32H-16L-9 -22L-28 -10Z",
  "GO!":"M-37 -14Q-39 -26 -50 -25Q-68 -24 -67 4Q-66 30 -43 22L-42 13H-55L-53 -4H-21L-25 33Q-37 43 -58 42Q-94 41 -89 -3Q-84 -45 -49 -44Q-19 -44 -17 -20Z M-13 0Q-8 -46 26 -44Q60 -42 53 1Q47 44 15 42Q-19 41 -13 0Z M9 0Q6 24 18 23Q30 23 32 0Q35 -25 23 -25Q12 -25 9 0Z M67 -43H92L78 11H61Z M60 20H80L76 40H56Z"
};

export function Countdown({step}){
  const id="count"+useId().replace(/[^a-z0-9]/gi,"");
  const go=step==="GO!";
  const accent=go?"#56ffb0":"#ffcb42";
  const ink="#100932";
  return <svg className="countdown-num" viewBox="-200 -125 400 250" role="img" aria-label={String(step)}>
    <defs>
      <linearGradient id={id+"type"} x2="0" y2="1">
        <stop stopColor="#fff"/><stop offset=".42" stopColor={go?"#baffd0":"#fff797"}/>
        <stop offset=".44" stopColor={accent}/><stop offset=".9" stopColor={go?"#0ce6b1":"#ff9d17"}/>
        <stop offset="1" stopColor={accent}/>
      </linearGradient>
      <linearGradient id={id+"rim"} x2="1" y2=".2">
        <stop stopColor="#09efff"/><stop offset=".5" stopColor="#caa8ff"/><stop offset="1" stopColor="#ff4e9e"/>
      </linearGradient>
      <radialGradient id={id+"disc"}>
        <stop stopColor="#50279b"/><stop offset=".8" stopColor="#24134b"/><stop offset="1" stopColor="#0f0932"/>
      </radialGradient>
    </defs>
    <g strokeLinejoin="round" strokeLinecap="round">
      {[-1,1].map(side=>{
        const color=side<0?"#20ecff":"#ff469b";
        return <g key={side} transform={`scale(${side} 1)`}>
          <g className="count-rays" fill={color}>
            <path d="M106 -30 193 -55 160 -26 180 -25 119 2 176 14 149 21 168 48 107 24Z" stroke={ink} strokeWidth="6"/>
            <path d="M119 -21 174 -43 141 -21 158 -22 122 -8Z M128 8 161 15 142 17 156 37 122 19Z" fill="white"/>
            <path d="M126 -74 144 -98 136 -66Z M156 48 185 76 149 61Z"/>
            <path d="M166 -91 170 -79 181 -75 170 -71 166 -58 162 -71 151 -75 162 -79Z" fill={accent}/>
          </g>
        </g>;
      })}
      <path d="M-107 2A107 107 0 0 1 107 2" fill="none" stroke={ink} strokeWidth="24"/>
      <path d="M-107 2A107 107 0 0 1 107 2" fill="none" stroke={`url(#${id}rim)`} strokeWidth="12"/>
      <circle r="98" fill={ink} stroke={ink} strokeWidth="5"/>
      <circle r="92" fill={`url(#${id}disc)`} stroke={`url(#${id}rim)`} strokeWidth="5"/>
      {[70,76,82].map(r=><circle key={r} r={r} stroke="#b690fe" strokeOpacity=".21" fill="none" strokeWidth="2"/>)}
      {[-1,1].map(side=><g key={side} transform={`scale(${side} 1)`}>
        <rect x="93" y="-32" width="35" height="77" rx="16" fill={side<0?"#14dafe":"#f52b89"} stroke={ink} strokeWidth="6"/>
        <rect x="96" y="-25" width="11" height="63" rx="5" fill="#39206e" stroke={ink} strokeWidth="3"/>
        <path d="M115 -20Q120 -16 119 -6" fill="none" stroke="white" strokeWidth="5"/>
        <path d="M53 -68 57 -56 69 -52 57 -48 53 -36 49 -48 37 -52 49 -56Z" fill="white"/>
      </g>)}
      <g className="count-letter" fillRule="evenodd">
        <path d={glyphs[step]} transform="translate(0 6)" stroke={ink} strokeWidth="14" fill={ink}/>
        <path d={glyphs[step]} transform="translate(0 5)" stroke={go?"#007f8c":"#c44a13"} strokeWidth="5"/>
        <path d={glyphs[step]} fill={`url(#${id}type)`} stroke="#fffee9" strokeWidth="3"/>
      </g>
      {[0,1,2].map(n=><path key={n} transform={`translate(${(n-1)*32} ${n===1?97:91})`}
        d="M0 -15 5 -5 16 -4 8 4 10 15 0 10 -10 15 -8 4 -16 -4 -5 -5Z"
        fill={go||n<=3-step?accent:"#3b286d"} stroke={ink} strokeWidth="4"/>)}
    </g>
  </svg>;
}
