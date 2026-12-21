import { memo, useId } from "react";

const ink="#100b32";

export function Mascot({bunny,fur,light}){
  return <g transform="translate(47 49)" stroke={ink} strokeWidth="3.2" strokeLinejoin="round">
    <path d="M-30 2C-33 -38 33 -38 30 2" fill="none" strokeWidth="10"/>
    <path d="M-30 2C-33 -38 33 -38 30 2" fill="none" stroke="#ffda52" strokeWidth="4"/>
    {[-1,1].map(s=><g key={s} transform={`scale(${s} 1)`}>
      {bunny?<g>
        <path d="M4 -13C0 -56 40 -56 20 -10Z" fill={fur}/>
        <path d="M10 -17Q10 -35 19 -38Q24 -36 15 -16Z" fill="#ffeff8" stroke="none"/>
      </g>:<g>
        <path d="M5 -18 26 -37Q30 -21 22 -5Z" fill={fur}/>
        <path d="M13 -17 23 -29 20 -11Z" fill="#363574" stroke="none"/>
      </g>}
    </g>)}
    <path d={bunny?"M-26 3C-26 -30 26 -30 26 3Q31 28 0 28Q-31 28 -26 3Z":
      "M-24 -1Q-23 -20 0 -20T24 -1L31 8 22 9 26 15 0 29 -26 15 -22 9 -31 8Z"} fill={fur}/>
    <g stroke="none">
      <path d={bunny?"M-23 10Q-16 4 -7 8Q0 4 7 8Q16 4 23 10Q21 25 0 26Q-21 25 -23 10Z":
        "M-24 6Q-11 4 0 12Q11 4 24 6L17 10 21 14 0 26 -21 14 -17 10Z"} fill="#fff9ef"/>
      <path d="M-7 -16 -2 -9 1 -15 5 -10 9 -15Q2 -19 -7 -16Z" fill={light}/>
    </g>
    {[-1,1].map(s=><g key={s} transform={`scale(${s} 1)`}>
      <rect x="24" y="-8" width="13" height="23" rx="6" fill="#ffb428"/>
      <path d="M30 -3V5" stroke="#fff9a9" strokeLinecap="round" strokeWidth="4"/>
      <ellipse cx="10" cy="1" rx="4.5" ry="6" fill={ink} stroke="none"/>
      <circle cx="9" cy="-.8" r="1.95" fill="white" stroke="none"/>
      <ellipse cx="16" cy="10" rx="4" ry="2.4" fill="#ff89a5" stroke="none"/>
      <path d="M0 11Q4 17 8 12" strokeWidth="2.2" strokeLinecap="round" fill="none"/>
    </g>)}
    <path d="M-4 8Q0 6 4 8L0 12Z" strokeWidth="1.5" fill={ink}/>
  </g>;
}

export const ScoreBadge=memo(function ScoreBadge({player,score,duet,stars}){
  const id="score"+player+useId().replace(/[^a-z0-9]/gi,"");
  const right=player===2;
  const [light,mid,deep]=right?["#ffe1fd","#ff60a9","#a31f91"]:["#d5ffff","#13e3fc","#1166cf"];
  const label=duet?"P"+player:stars?"STARS":"SCORE";
  const points=String(score);
  const rim=`url(#${id})`;
  return <svg className="score-badge" viewBox="0 0 248 88" role="img"
    aria-label={`Player ${player}, ${score} ${stars?"stars":"points"}`}>
    <defs>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={light}/><stop offset=".47" stopColor={mid}/>
        <stop offset=".82" stopColor={deep}/><stop offset="1" stopColor={mid}/>
      </linearGradient>
    </defs>
    <g transform={right?"translate(248 0) scale(-1 1)":undefined} strokeLinejoin="round">
      <path d="M46 15H216L244 44 216 77H46Z" fill={rim} stroke={ink} strokeWidth="6"/>
      <path d="M49 22H213L234 44 212 70H49Z" fill={ink} stroke={light} strokeWidth="2"/>
      <path d="M82 21 90 8H159L166 21 158 32H91Z" fill={mid} stroke={ink} strokeWidth="3"/>
      <path d="M168 18H215L205 21H170Z" fill="white"/>
      <path d="M204 31 220 34 228 48 219 60 202 61 190 47Z" fill={deep}/>
      <path d="M209 29 215 40 228 42 219 51 221 64 209 58 197 64 199 51 190 42 203 40Z" fill="#ffbc1e" stroke="#fff4a6" strokeWidth="2"/>
      <path d="M209 31V48L193 43 204 41Z" fill="white"/>
      <path d="M209 48 218 51 220 62 209 57Z" fill="#ec7216"/>
      <Mascot bunny={right} fur={rim} light={light}/>
      <path d="M78 3 80 12 89 15 80 17 78 26 76 17 67 15 76 12Z" fill="white"/>
    </g>
    <g textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="900">
      <text x="124" y="26" fontSize="17" fill={ink}>{label}</text>
      <text x={right?114:134} y="63" fill="white" fontSize={Math.min(36,160/points.length)}
        style={{fontVariantNumeric:"tabular-nums"}}>{points}</text>
    </g>
  </svg>;
});
