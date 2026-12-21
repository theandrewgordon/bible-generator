import {memo,useId} from "react";

const ink="#140f3d";
const covers={
  "volcano-dash":["#4c167b","#ff7137",<>
    <circle cx="67" cy="39" r="25" fill="#ffda53"/>
    <path d="M0 79 21 58 33 68 68 45 100 71V100H0" fill="#9a244c"/>
    <path d="M-5 97 36 38H58L104 100H0" fill="#341749"/>
    <path d="M10 79 36 38H58L87 78 58 55 63 74 48 50 29 84 36 56Z" fill="#ff542b"/>
    <path d="M34 40Q25 26 15 27Q34 20 42 36Q35 13 46 7L51 32Q66 15 79 24Q62 27 57 40L46 47Z" fill="#fff148"/>
    <path d="M0 89 27 85 66 93 100 84V100H0" fill="#fa482c"/>
  </>],
  "joyful-praise":["#417efb","#ffa1df",<>
    {Array.from({length:12},(_,i)=><path key={i} d="M45 18 50 -1 55 18Z" transform={`rotate(${30*i} 50 45)`} fill="#fff4ae"/>)}
    <circle cx="50" cy="45" r="25" fill="#ffda35" stroke="#fff194" strokeWidth="4"/>
    <path d="M36 43q4 -8 8 0m12 0q4 -8 8 0M43 51Q50 60 57 51" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round"/>
    <path d="M0 66Q8 50 24 59Q35 57 40 75Q50 69 58 76Q64 55 80 62Q90 46 100 58V100H0" fill="#fffcf3"/>
    <path d="M0 77Q17 63 37 83Q57 73 67 86Q84 68 100 78V100H0" fill="#e2bcff"/>
  </>],
  "jungle-sprint":["#01435e","#72f59a",<>
    {[0,1,2,3].map(i=><path key={i} transform={`rotate(${i*90} 50 50)`} d="M0 0Q40 0 40 32L21 21 29 39 10 22 13 47Q0 38 0 0" fill="#0aa976"/>)}
    <path d="M23 89V42Q20 7 58 19L62 38Q64 79 23 89Z" fill={ink}/>
    <path d="M33 80Q29 35 52 35Q68 62 33 80" fill="#fffad8"/>
    <path d="M47 20Q94 10 92 55L44 41Z" fill="#ffd039" stroke={ink} strokeWidth="3"/>
    <path d="M66 21Q93 22 90 53L75 48Z" fill="#ff6731"/>
    <circle cx="37" cy="32" r="8" fill="#63eeff"/><circle cx="38" cy="32" r="5" fill={ink}/><circle cx="40" cy="30" r="2" fill="white"/>
  </>],
  "kingdom-groove":["#6825b4","#ff92b4",<>
    <circle cx="50" cy="53" r="35" fill="#ffcb70"/>
    {[22,50,78].map((x,i)=><g key={x} transform={`translate(${x} ${i===1?0:18})`}>
      <path d="M0 24V5L18 10 0 16" fill="#ff3c7b" stroke="#fff4a7" strokeWidth="2"/>
      <path d="M-11 37H11V86H-11Z" fill="#fff0da"/><path d="M0 15 17 41H-17Z" fill="#8c44d7" stroke="#ffde77" strokeWidth="2"/>
      <rect x="-4" y="47" width="8" height="13" rx="4" fill="#58307e"/>
    </g>)}
    <path d="M0 83 24 75H76L100 83V100H0" fill="#ed9cbd"/><path d="M39 98V82A11 11 0 0 1 61 82V98" fill="#672184"/>
  </>],
  roller:["#301497","#ff4fa1",<>
    <path d="M0 31 100 9V15L0 44ZM0 74 100 45V53L0 87Z" fill="#ff83d0"/>
    <g transform="rotate(-13 50 50)" stroke={ink} strokeWidth="4" strokeLinejoin="round">
      <path d="M23 16H54L57 46Q89 48 85 70H19Z" fill="#5bebff"/>
      <path d="M21 30H53L57 46 74 52 62 56 43 44 21 46Z" fill="#ffeb49" stroke="none"/>
      <path d="M20 65H85V72H20Z" fill="white"/>
      {[33,72].map(x=><circle key={x} cx={x} cy="80" r="10" fill="#ff439b"/>)}
      <path d="M43 26H54M44 35H55M46 44H56" strokeLinecap="round"/>
    </g>
  </>],
  coral:["#152296","#22e8ce",<>
    <circle cx="67" cy="34" r="21" fill="#fff6ac"/>
    <path d="M0 75Q21 76 31 44Q53 1 88 47Q46 35 60 67Q70 76 100 60V100H0" fill="#0e68cb" stroke="#abfff9" strokeWidth="5"/>
    <path d="M0 84Q36 75 43 42Q38 93 100 70V100H0" fill="#10cdce"/>
    <path d="M0 94Q40 76 58 88T100 80V100H0" fill="#b9ffef"/>
    <path d="M13 47Q30 40 34 25Q47 12 59 20" fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 10"/>
  </>],
  pixel:["#4521ab","#ff6692",<>
    <path d="M0 84H12V75H24V84H76V75H88V84H100V100H0Z" fill="#271a65"/>
    <path d="M25 13H37V24H63V13H75V24H66V34H83V45H92V69H81V57H74V70H26V57H19V69H8V45H17V34H34V24H25Z" fill="#96ff57" stroke={ink} strokeWidth="3"/>
    <path d="M29 41H40V52H29ZM60 41H71V52H60ZM38 58H62V64H38Z" fill={ink}/>
  </>],
  orbit:["#171661","#8051e9",<>
    <g transform="rotate(-23 50 50)">
      <circle cx="50" cy="50" r="31" fill="#ffa457"/>
      <path d="M20 43H80Q84 65 65 77Q28 91 20 43" fill="#ff578c"/>
      <path d="M27 31H73M25 68H75" stroke="#ffda92" strokeWidth="5"/>
      <path d="M20 42C-50 72 150 72 80 42" fill="none" stroke="#94ffff" strokeWidth="7"/>
    </g><circle cx="78" cy="17" r="7" fill="#c5faff"/>
  </>],
  "disco-medusae":["#180c55","#397be8",<>
    {[25,37,50,63,75].map((x,i)=><path key={x} d={`M${x} 48q-13 12 0 22t-2 ${i%2?12:20}`} stroke={i%2?"#ff8ee6":"#5ffaff"} fill="none" strokeWidth="6" strokeLinecap="round"/>)}
    <path d="M14 50A36 36 0 0 1 86 50Q80 63 68 53Q58 64 50 54Q41 64 32 53Q20 63 14 50" fill="#ff77ce" stroke="#ffd1ff" strokeWidth="4"/>
    <path d="M26 34Q32 22 47 21" stroke="white" strokeWidth="5" fill="none" strokeLinecap="round"/>
    <path d="M35 40v4m30 -4v4M45 45q5 7 10 0" stroke={ink} strokeWidth="5" strokeLinecap="round" fill="none"/>
  </>],
  "pinball-spring":["#a81668","#371477",<>
    {[26,74].map(x=><g key={x}><circle cx={x} cy="26" r="17" fill="#ff455b" stroke="#ffdc56" strokeWidth="5"/><circle cx={x} cy="26" r="7" fill="#fffac5"/></g>)}
    <path d="M13 68 40 85M87 68 60 85" stroke="#1adeff" strokeWidth="14" strokeLinecap="round"/>
    <path d="M77 41 59 64 42 47Z" fill="#ffe971"/>
    <circle cx="47" cy="57" r="15" fill="#abd9ff" stroke={ink} strokeWidth="3"/><circle cx="42" cy="52" r="6" fill="white"/>
  </>],
  music:["#421385","#fd3dae",<>
    <rect x="19" y="12" width="62" height="77" rx="28" fill="#ffac2f" stroke="#fff6ac" strokeWidth="4"/>
    <rect x="26" y="20" width="48" height="64" rx="22" fill={ink} stroke="#57eeff" strokeWidth="4"/>
    <path d="M40 54V36L61 31V49M40 40L61 35" fill="none" stroke="#fff580" strokeWidth="5"/>
    <ellipse cx="36" cy="54" rx="7" ry="5" fill="#fff580"/><ellipse cx="57" cy="49" rx="7" ry="5" fill="#fff580"/>
    <path d="M21 66H79V88H21Z" fill="#29ceda" stroke={ink} strokeWidth="3"/>
    <path d="M31 77H69" stroke={ink} strokeWidth="10" strokeDasharray="4 4"/>
  </>]
};

export const TrackCover=memo(function TrackCover({track}){
  const id="album"+useId().replace(/[^a-z0-9]/gi,"");
  const [top,bottom,art]=covers[track]||covers.music;
  return <svg className="track-cover" viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <linearGradient id={id} x2="0" y2="1"><stop stopColor={top}/><stop offset="1" stopColor={bottom}/></linearGradient>
      <clipPath id={id+"clip"}><rect width="100" height="100" rx="17"/></clipPath>
    </defs>
    <g clipPath={`url(#${id}clip)`}>
      <rect width="100" height="100" fill={`url(#${id})`}/>
      {art}
      <path d="M14 8 16 15 23 17 16 19 14 26 12 19 5 17 12 15Z M84 59 86 67 94 69 86 71 84 79 82 71 74 69 82 67Z" fill="#fffde3"/>
      <rect x="1" y="1" width="98" height="98" rx="16" stroke="white" strokeOpacity=".35" strokeWidth="2" fill="none"/>
    </g>
  </svg>;
});
