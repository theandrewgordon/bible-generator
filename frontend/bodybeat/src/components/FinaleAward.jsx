import { useId } from "react";

const ink="#130a38";
const star="M0 -34 10 -12 34 -9 16 8 21 32 0 20 -21 32 -16 8 -34 -9 -10 -12Z";

function Jewel({earned,paint,index}){
  return <g transform={`translate(${130+index*80} ${index===0||index===3?83:74})`}>
    <path d={star} stroke={ink} strokeWidth="9" fill={ink}/>
    <path d={star} stroke="#968be2" strokeWidth="2.5" fill="#322464"/>
    <path d="M-30 -8 -10 -12 0 -32 0 0 20 29 0 18 -20 29 0 0Z" fill="#473480"/>
    {earned&&<g className="won-jewel" style={{animationDelay:index*145+"ms"}}>
      <path d={star} transform="translate(0 3)" fill="#a43b11" stroke="#ac410c" strokeWidth="4"/>
      <path d={star} fill={paint} stroke="#fff3a5" strokeWidth="3"/>
      <path d="M0 0 -10 -12 0 -34Z M0 0 10 -12 34 -9Z M0 0 -16 8 -21 32Z" fill="#fff8ab"/>
      <path d="M0 0 16 8 21 32Z M0 0 -16 8 -34 -9Z" fill="#f68112"/>
      <path d="M0 0 0 20 21 32Z" fill="#ffb312"/>
      <path d="M0 -19 6 -6 20 -5 10 5 12 18 0 12 -12 18 -9 5 -20 -5 -6 -7Z" fill={paint}/>
      <path d="M-10 -22 -8 -12 2 -10 -8 -8 -10 2 -12 -8 -22 -10 -12 -12Z" fill="white"/>
    </g>}
  </g>;
}

export function FinaleAward({count}){
  const id="finale"+useId().replace(/[^a-z0-9]/gi,"");
  const gold=`url(#${id}gold)`,wing=`url(#${id}wing)`;
  const perfect=count===4;
  return <svg className="finale-award" viewBox="0 0 500 142" role="img"
    aria-label={`${count} of 4 stars${perfect?", perfect run":""}`} strokeLinejoin="round">
    <defs>
      <linearGradient id={id+"gold"} x2=".1" y2="1">
        <stop stopColor="#ffffdc"/><stop offset=".38" stopColor="#ffea57"/>
        <stop offset=".69" stopColor="#ffb309"/><stop offset="1" stopColor="#f26b13"/>
      </linearGradient>
      <linearGradient id={id+"wing"} x2=".2" y2="1">
        <stop stopColor="white"/><stop offset=".4" stopColor="#99faff"/>
        <stop offset=".8" stopColor="#5279ff"/><stop offset="1" stopColor="#b47aff"/>
      </linearGradient>
    </defs>
    {[false,true].map(flip=><g key={String(flip)} transform={flip?"translate(500 0) scale(-1 1)":undefined}>
      <path d="M114 61 Q48 52 6 17 Q9 48 38 65 L21 60 Q30 84 61 94 L47 94 Q64 118 111 116Z"
        fill={perfect?gold:wing} stroke={ink} strokeWidth="6"/>
      <path d="M12 28Q41 61 99 66L92 75Q25 58 12 28 M32 69Q60 79 90 83L94 90Q50 84 32 69 M59 99 93 101 100 108Q68 105 59 99" fill="white"/>
      <path d="M42 9 45 19 56 22 45 25 42 37 39 25 28 22 39 19Z M143 10 146 20 156 23 146 26 143 36 140 26 130 23 140 20Z" fill={perfect?"#fff37a":"#99ecff"}/>
      {perfect&&<path d="M88 10 92 21 103 25 92 29 88 40 84 29 73 25 84 21Z M28 102 31 109 38 112 31 115 28 122 25 115 18 112 25 109Z" fill="#ff89d7"/>}
    </g>)}
    <path d="M77 67 Q83 46 113 43 Q250 17 387 43 Q417 46 423 67 L408 112 Q402 133 372 129 Q250 113 128 129 Q98 133 92 112Z"
      fill="#4c2999" stroke={ink} strokeWidth="9"/>
    <path d="M77 63 Q83 42 113 39 Q250 13 387 39 Q417 42 423 63 L408 108 Q402 129 372 125 Q250 109 128 125 Q98 129 92 108Z"
      fill="#20114d" stroke={perfect?gold:wing} strokeWidth="5"/>
    {[0,1,2,3].map(i=><Jewel key={i} index={i} earned={i<count} paint={gold}/>)}
    <g transform="translate(250 26)">
      {perfect?<g className="won-jewel" style={{animationDelay:"610ms"}}>
        <path d="M-25 12 -35 -18 -13 -6 0 -24 13 -6 35 -18 25 12Z" fill={gold} stroke={ink} strokeWidth="4"/>
        <path d="M-25 9H25L22 16H-22Z" fill="#ffe667" stroke={ink} strokeWidth="2"/>
        <path d="M0 -15 9 -3 0 7 -9 -3Z" fill="#f83994" stroke="#fffbcc" strokeWidth="2"/>
        <path d="M0 -13V-3H-7Z" fill="#ffcae9"/>
      </g>:<path d="M-14 0 0 -14 14 0 0 14Z" fill={wing} stroke={ink} strokeWidth="3"/>}
    </g>
  </svg>;
}
