import { memo, useId } from "react";

const digits = {
  2:"M59 46 Q61 33 76 33 Q92 33 92 45 Q92 53 82 59 L73 64 H91 L89 73 H55 L56 65 L77 50 Q85 43 76 42 Q70 41 69 48 Z",
  3:"M59 44 Q62 32 77 33 Q94 33 92 44 Q91 50 85 52 Q93 54 90 63 Q87 75 71 74 Q55 74 56 62 L67 61 Q67 66 73 65 Q80 65 80 60 Q81 56 69 57 L70 49 Q82 50 82 45 Q82 41 76 41 Q71 41 70 46 Z",
  4:"M76 33 H90 L86 56 H92 L90 65 H84 L83 73 H72 L73 65 H54 L55 56 Z M75 56 L77 45 L67 56 Z"
};

// One independent set of paint IDs per player, including identical streaks.
export const ComboBadge=memo(function ComboBadge({multiplier,player}){
  const id="combo"+player+useId().replace(/[^a-zA-Z0-9]/g,"");
  if(!digits[multiplier])return null;
  const crown=multiplier===4;
  const [light,mid,deep]=crown?["#ffbfff","#c054ff","#6324d5"]:
    multiplier===3?["#bcffff","#26e6ff","#1459df"]:["#fff58c","#ff9c18","#ed3021"];
  const gold="url(#"+id+"gold)",fire="url(#"+id+"fire)",face="url(#"+id+"face)";
  const ink="#150c35";
  return <svg key={multiplier} className="combo-badge" viewBox="0 0 180 106" role="img"
    aria-label={`Player ${player}, ${multiplier} times combo`}>
    <defs>
      <linearGradient id={id+"gold"} x2="0" y2="1">
        <stop stopColor="#ffffdd"/><stop offset=".32" stopColor="#ffdf50"/>
        <stop offset=".64" stopColor="#ed7115"/><stop offset="1" stopColor="#ffe875"/>
      </linearGradient>
      <linearGradient id={id+"fire"} x2="0" y2="1">
        <stop stopColor={light}/><stop offset=".54" stopColor={mid}/><stop offset="1" stopColor={deep}/>
      </linearGradient>
      <linearGradient id={id+"face"} x2="0" y2="1">
        <stop stopColor="white"/><stop offset=".53" stopColor="#fffbe8"/>
        <stop offset=".54" stopColor={light}/><stop offset="1" stopColor={mid}/>
      </linearGradient>
    </defs>
    <g strokeLinejoin="round">
      {[-1,1].map(s=><g key={s} transform={s===1?"translate(180 0) scale(-1 1)":undefined}>
        {multiplier>=3?<g>
          <path d="M55 35 Q28 34 4 16 Q5 35 18 43 L9 41 Q13 54 28 61 L20 60 Q28 76 53 78 Z" fill={crown?gold:fire} stroke={ink} strokeWidth="5"/>
          <path d="M52 40 Q24 37 8 23 Q17 40 49 49 M49 54 L16 46 Q25 58 50 63 M48 67 L28 65 Q35 72 49 73" fill="#ffffef"/>
          <path d="M18 43 L46 50 M28 61 L47 64" stroke={ink} strokeWidth="2"/>
        </g>:<path d="M51 32 L22 24 Q37 43 26 47 L17 42 Q18 63 50 77Z" fill={fire} stroke={ink} strokeWidth="4"/>}
        <path d="M46 61 Q30 47 38 22 Q49 35 57 31 L70 14 L75 50Z" fill={fire} stroke={ink} strokeWidth="3"/>
        <path d="M42 31 L56 39 L45 49Z" fill={light}/>
      </g>)}
      <path d="M36 50 Q36 24 90 24 Q144 24 144 50 L139 71 Q135 84 90 96 Q45 84 41 71 Z" fill={ink} stroke={ink} strokeWidth="7"/>
      <path d="M36 50 Q36 24 90 24 Q144 24 144 50 L139 71 Q135 84 90 96 Q45 84 41 71 Z" fill={fire} stroke={crown?gold:light} strokeWidth="3"/>
      <path d="M41 51 Q41 29 90 29 Q139 29 139 51 L134 69 Q130 80 90 89 Q50 80 46 69Z" fill={ink}/>
      {crown?<g>
        <path d="M66 28 L58 7 L78 17 L90 2 L102 17 L122 7 L114 28 Q90 21 66 28Z" fill={gold} stroke={ink} strokeWidth="3"/>
        <path d="M90 7 L97 16 L90 23 L83 16Z" fill={deep} stroke="#fffcba" strokeWidth="2"/>
        <path d="M90 9 V16 H85Z" fill={light}/>
      </g>:<path d="M76 27 Q70 18 80 10 L82 17 Q89 13 88 2 Q100 7 100 18 L104 13 Q110 22 102 27 Q90 23 76 27Z" fill={fire} stroke={ink} strokeWidth="3"/>}
      <g fill={face} stroke={deep} strokeWidth="1.5" fillRule="evenodd">
        <path d={digits[multiplier]}/>
        <path d="M102 41 L111 50 L122 40 L129 47 L118 57 L126 66 L118 73 L110 64 L99 74 L92 67 L103 57 L95 48Z"/>
      </g>
      <path d="M81 88 L90 81 L99 88 L90 98Z" fill={gold} stroke={ink} strokeWidth="2"/>
      <path d="M81 88 L90 81 V88Z" fill="white"/>
      <path d="M45 25 L47 35 L56 37 L47 39 L45 49 L43 39 L34 37 L43 35 Z M140 58 L142 65 L149 67 L142 69 L140 76 L138 69 L131 67 L138 65Z" fill="white"/>
    </g>
  </svg>;
});
