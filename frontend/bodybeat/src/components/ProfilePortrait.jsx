import { memo, useId } from "react";

// The family picker keeps slot IDs even when filtering out the first dancer.
const portraits=[
  ["lab","#385ee4","#363654","#171731","#646185"],
  ["horse","#9036ce","#bf88ff","#753fa9","#653089"],
  ["unicorn","#008897","#fffaff","#b0f4f4","#1ad4c0"],
  ["lion","#eb532a","#ffcb4f","#e58224","#ad3828"],
  ["panda","#22a57a","#fffdf5","#deddf7","#24213b"],
  ["cat","#dd428a","#ffac78","#f57650","#c54a3c"],
  ["bear","#406aca","#c38455","#8f4c37","#743d2e"],
  ["bunny","#d15571","#fff3f9","#eac7ea","#f98faf"]
];
const ink="#170f36";
export const ProfilePortrait=memo(function ProfilePortrait({slot}){
  const id="pal"+slot+useId().replace(/[^a-z0-9]/gi,"");
  const [kind,bg,light,dark,accent]=portraits[slot]||portraits[0];
  const pony=kind==="horse"||kind==="unicorn";
  const mane=kind==="unicorn";
  const muzzle=kind==="lab"?"#686581":pony?(mane?"#efccf9":"#f7cefa"):"#fff0d9";
  return <svg className="profile-portrait" viewBox="0 0 112 112" aria-hidden="true">
    <defs>
      <linearGradient id={id} x2=".15" y2="1">
        <stop stopColor={light}/><stop offset="1" stopColor={dark}/>
      </linearGradient>
      <linearGradient id={id+"rim"} x2="0" y2="1">
        <stop stopColor="#ffffda"/><stop offset=".4" stopColor="#ffdc54"/>
        <stop offset=".78" stopColor="#ff8d25"/><stop offset="1" stopColor="#ffeb86"/>
      </linearGradient>
    </defs>
    <g stroke={ink} strokeWidth="3" strokeLinejoin="round">
      <circle cx="56" cy="59" r="51" fill={`url(#${id}rim)`}/>
      <circle cx="56" cy="59" r="45" fill={bg}/>
      <path d="M15 69Q54 37 97 69Q58 133 15 69" fill="#170941" opacity=".23" stroke="none"/>
      {kind==="lion"&&Array.from({length:10},(_,i)=>
        <circle key={i} transform={`rotate(${36*i} 56 60)`} cx="56" cy="27" r="14" fill={accent} stroke="#6d213b" strokeWidth="1.8"/>)}
      {[-1,1].map(s=><g key={s} transform={`translate(56 0) scale(${s} 1)`}>
        {kind==="lab"?<path d="M15 38Q48 25 43 77Q38 93 24 77Z" fill={dark}/>:
          pony||kind==="cat"?<>
            <path d="M9 39Q18 19 31 16L29 54Z" fill={light}/>
            <path d="M16 38L28 24 25 42Z" fill="#fa8eae" stroke="none"/>
          </>:kind==="bunny"?<>
            <path d="M5 38C-4 -7 39 -12 23 45Z" fill={light}/>
            <path d="M11 37Q9 12 20 10Q25 14 17 38Z" fill={accent} stroke="none"/>
          </>:<>
            <circle cx="25" cy="36" r="13" fill={kind==="panda"?accent:light}/>
            <circle cx="25" cy="36" r="7" fill="#f999a3" stroke="none"/>
          </>}
      </g>)}
      <path d={pony?"M29 59Q25 30 56 30Q87 30 83 59L75 83Q56 101 37 83Z":
        "M22 64Q23 29 56 29T90 64Q92 91 56 92Q20 91 22 64Z"} fill={`url(#${id})`}/>
      {pony&&<>
        <path d="M51 40Q55 55 51 73H61Q56 53 65 38" fill="white" stroke="none"/>
        <path d="M30 52Q29 28 53 24Q76 21 81 45L70 39Q62 48 47 47L53 39Q39 51 30 52Z" fill={accent}/>
        <path d="M35 44Q49 19 73 34Q54 30 35 44" fill={mane?"#a1ffff":"#ee9aff"} stroke="none"/>
        {mane&&<path d="M49 32 58 3 64 32Q56 36 49 32Z" fill="#ffde50" strokeWidth="2.4"/>}
        {mane&&<path d="M53 22 61 18M51 29 62 25" stroke="#df8435" strokeWidth="2"/>}
      </>}
      {kind==="cat"&&<path d="M40 36 46 48 48 33 55 46 60 33 64 47 71 36Q55 28 40 36" fill={accent} stroke="none"/>}
      {[-1,1].map(s=><g key={s} transform={`translate(56 0) scale(${s} 1)`}>
        {kind==="panda"&&<ellipse cx="15" cy="59" rx="12" ry="14" fill={accent} stroke="none"/>}
        {kind==="lab"&&<path d="M10 48Q15 44 21 48" fill="none" stroke="#9593ad" strokeLinecap="round"/>}
        <ellipse cx="15" cy="59" rx="6.5" ry="8" fill={ink} stroke={kind==="lab"?"#9992ca":ink} strokeWidth="1.5"/>
        <ellipse cx="15" cy="63" rx="4" ry="2.6" fill={mane?"#54dadf":"#a47854"} stroke="none"/>
        <circle cx={s===1?13:17} cy="56" r="3" fill="white" stroke="none"/>
        <ellipse cx="23" cy="70" rx="5.5" ry="3" fill="#ff89ab" stroke="none"/>
      </g>)}
      <ellipse cx="56" cy={pony?80:77} rx={pony?21:17} ry={pony?14:12} fill={muzzle} strokeWidth={pony?2.5:0}/>
      {pony?<path d="M45 77l2 -2M65 75l2 2M50 84q6 6 12 0" fill="none" strokeLinecap="round"/>:<>
        <path d="M49 79Q56 82 63 79Q64 94 56 94Q48 94 49 79" fill="#ff82a3" strokeWidth="2"/>
        <path d="M44 77Q51 84 56 75Q61 84 68 77" strokeLinecap="round" fill="none"/>
        <path d="M49 71Q56 67 63 71Q56 82 49 71" fill={ink}/>
        <path d="M52 71H56" stroke="#fff" strokeWidth="1.6" strokeLinecap="round"/>
      </>}
      {kind==="cat"&&<path d="M33 74 14 71M33 78 16 83M79 74 98 71M79 78 96 83" strokeLinecap="round" strokeWidth="2.5"/>}
      <path d="M94 18 97 29 108 32 97 35 94 46 91 35 80 32 91 29Z" fill="#fffcbb" stroke="none"/>
    </g>
  </svg>;
});
