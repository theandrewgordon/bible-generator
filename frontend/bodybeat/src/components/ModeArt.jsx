import {useId} from "react";
import {Bot} from "./ActionBanner";

const ink="#120d38";
const scenes={
  dance:["#260e74","#eb46cd",<>
    <path d="M14 0 60 0 124 85 69 85Z M167 0 126 0 52 85 111 85Z" fill="#adfaff" opacity=".3"/>
    <path d="M0 71H180V100H0Z" fill="#462297"/>
    <path d="M0 79H180M0 91H180M90 71V100M62 71 41 100M118 71 139 100M32 71 0 95M148 71 180 95" fill="none" stroke="#eb9aff" strokeWidth="2"/>
    {[0,1].map(i=><g key={i} transform={`translate(${i?138:8} 35)`}>
      <rect width="34" height="50" rx="6" fill={ink} stroke="#a687ff" strokeWidth="2"/>
      <circle cx="17" cy="32" r="12" stroke={i?"#ff53ba":"#25f6ff"} strokeWidth="4"/>
      <circle cx="17" cy="32" r="5" fill="white"/>
      <circle cx="17" cy="10" r="5" fill="#ffdf57"/>
    </g>)}
    <g transform="translate(33 0) rotate(-10 57 50)"><Bot move="hands"/></g>
  </>],
  match:["#002574","#5133aa",<>
    <path d="M0 77 180 17 M0 88 180 28" stroke="#8a7afa" strokeWidth="3"/>
    {[[28,66,22,"#ffe251"],[148,37,24,"#ff4e9e"],[86,45,37,"#0df7fe"]].map(([x,y,r,color])=>
      <g key={x} transform={`translate(${x} ${y})`}>
        <circle r={r+5} fill={ink} stroke={color} strokeWidth="2"/>
        <circle r={r-2} fill={ink} stroke={color} strokeWidth="6"/>
        <circle r={r-7} fill={color} fillOpacity=".36"/>
        <path d="M-4 -4 0 -13 4 -4 13 -2 6 4 8 12 0 8 -8 12 -6 4 -13 -2Z" fill="white"/>
      </g>)}
    <path d="M87 102Q86 88 77 80L66 67Q64 59 72 60L81 67V34Q86 25 91 34V56Q96 49 102 56Q109 51 113 60Q122 56 123 68L121 83 116 104Z" fill="white" stroke={ink} strokeWidth="4"/>
    <path d="M91 55V65M102 56V66M113 60V69" stroke="#797ac7" strokeWidth="3" strokeLinecap="round"/>
    <path d="M86 18V9 M69 25 60 14 M103 25 112 14" stroke="#ffdf36" strokeWidth="5" strokeLinecap="round"/>
  </>],
  freeze:["#1244ab","#7bffff",<>
    <path d="M0 87 23 38 42 68 63 45 104 84 132 40 160 69 180 42V100H0Z" fill="#85b1ff"/>
    <path d="M0 88 36 79 83 88 145 74 180 82V100H0Z" fill="#dbffff"/>
    {[28,146].map((x,i)=><g key={x} transform={`translate(${x} ${i?39:32})`}>
      {Array.from({length:6},(_,n)=><path key={n} transform={`rotate(${n*60})`} d="M0 0V-23M-6 -17 0 -11 6 -17" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round"/>)}
    </g>)}
    <path d="M63 53Q40 37 40 55L61 73M115 55Q148 39 139 60L117 74" fill={ink}/>
    <ellipse cx="90" cy="55" rx="34" ry="42" fill={ink}/>
    <path d="M90 40C67 9 45 72 90 70C135 72 113 9 90 40" fill="white"/>
    <ellipse cx="90" cy="77" rx="22" ry="16" fill="#f6ffff"/>
    <path d="M61 61Q91 73 119 61L122 71 112 74 125 90 111 95 101 76Q74 78 59 71Z" fill="#ff4492" stroke={ink} strokeWidth="2"/>
    <path d="M76 44V48M104 44V48" stroke={ink} strokeWidth="6" strokeLinecap="round"/>
    <path d="M81 51 90 47 99 51 90 58Z" fill="#ffa624"/>
    <ellipse cx="73" cy="94" rx="12" ry="5" fill="#ffae33"/><ellipse cx="107" cy="94" rx="12" ry="5" fill="#ffae33"/>
  </>],
  lava:["#5a104e","#ff8930",<>
    <circle cx="93" cy="53" r="39" fill="#ffac24"/>
    <path d="M0 61 26 38 59 64 128 68 157 42 180 64V100H0Z" fill="#8e2444"/>
    <path d="M8 87 73 34H106L170 90Z" fill="#30123d"/>
    <path d="M34 67 73 34H106L154 76 106 50 116 72 91 54 68 82 75 53Z" fill="#ff501b"/>
    <path d="M70 36Q61 16 43 20Q61 10 79 30Q68 12 87 4Q81 17 94 27Q105 5 134 16Q116 18 108 38L92 46Z" fill="#fff368"/>
    <path d="M0 71Q32 93 61 79T127 83T180 70V100H0Z" fill="#ff5816"/>
    <path d="M0 79Q32 99 61 85T127 89T180 78" fill="none" stroke="#ffd635" strokeWidth="5"/>
    <path d="M28 49V20M17 31 28 20 39 31M152 49V20M141 31 152 20 163 31" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
  </>],
  praise:["#8842d6","#ffb781",<>
    {Array.from({length:14},(_,i)=><path key={i} transform={`rotate(${i*360/14} 90 56)`} d="M90 56 77 -48H103Z" fill="#ffda7c" opacity=".4"/>)}
    <circle cx="90" cy="54" r="41" fill="#ffe36a"/>
    <path d="M0 65Q17 42 38 70Q72 58 85 95Q102 64 127 75Q148 43 180 56V100H0Z" fill="#fff1f6"/>
    <path d="M0 78Q16 62 41 83Q59 75 85 99Q117 77 131 86Q165 58 180 80V100H0Z" fill="#e8baff"/>
    <path d="M83 51Q100 15 139 10Q135 26 121 30L130 30Q123 45 101 51Z" fill="#cee6ff" stroke="#45288a" strokeWidth="3"/>
    <path d="M60 67 76 53Q49 42 40 10Q80 13 97 44Q116 29 126 46L138 51 122 54Q103 83 79 73L56 91 58 80 39 81Z" fill="white" stroke="#45288a" strokeWidth="3"/>
    <path d="M49 22Q66 32 79 48L62 41Z M55 79 80 63 68 76Z" fill="#b7a2fc"/>
    <circle cx="116" cy="47" r="3" fill={ink}/>
    <path d="M124 46 138 51 122 54Z" fill="#f58a11"/>
  </>]
};
export const modeColors={dance:"#ff90ee",match:"#2febff",freeze:"#a3edff",lava:"#ffa14e",praise:"#ffe37c"};

export function ModeArt({mode}){
  const id="stage"+mode+useId().replace(/[^a-z0-9]/gi,"");
  const [top,bottom,art]=scenes[mode];
  return <svg className="mode-art" viewBox="0 0 180 100" aria-hidden="true">
    <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor={top}/><stop offset="1" stopColor={bottom}/></linearGradient></defs>
    <rect width="180" height="100" fill={`url(#${id})`}/>
    {art}
    <path d="M13 5 15 12 22 14 15 16 13 23 11 16 4 14 11 12Z M160 66 162 74 170 76 162 78 160 86 158 78 150 76 158 74Z" fill="white"/>
  </svg>;
}
