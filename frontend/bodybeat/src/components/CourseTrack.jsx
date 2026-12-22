import {memo,useId} from "react";

// Each silhouette fits a 36-unit square, with high contrast at HUD size.
function Marker({world}){
  switch(world){
    case 0:return <g transform="rotate(-18)">
      <path d="M-18-11-12-11-6-4H12Q24 0 12 4H-12Z" fill="#ebfbff"/>
      <path d="M-6-4-12-15H-5L8-4M6 2-6 15H-13L-6 2" fill="#37dbff"/>
      <path d="M6-4H11L14 0H6Z" fill="#2050a8" stroke="none"/>
    </g>;
    case 1:return <g>
      <path d="M-14-5-5-16H6L15-5 0 17Z" fill="#ff4827"/>
      <path d="M-13-5-5-15 0-5 6-15 14-5Z" fill="#ffe074" stroke="none"/>
      <path d="M-6-5H6L0 14Z" fill="#ffaf30" stroke="none"/>
      <path d="M-10-6-5-12" stroke="#fff"/>
    </g>;
    case 2:return <g>
      <path d="M0-17C-13-17-23 16 0 16S13-17 0-17Z" fill="#eeffac"/>
      <g fill="#45924e" stroke="none"><circle cx="-4" cy="-6" r="4"/><circle cx="6" cy="1" r="4"/><circle cx="-4" cy="8" r="3.5"/></g>
      <path d="M-9-2-6-8" stroke="white"/>
    </g>;
    case 3:return <g>
      <path d="M-16 0V-7Q-16-15-9-15H9Q16-15 16-7V0" fill="#ff9143"/>
      <path d="M-15-1H15V13H-15Z" fill="#c24b1a"/>
      <path d="M-11-11V10M11-11V10M-15 0H15" stroke="#ffdc49" strokeWidth="4"/>
      <rect x="-4" y="-3" width="8" height="10" rx="2" fill="#fff18b"/>
    </g>;
    case 4:return <g>
      <path d="M-7 15Q-26-3-13-8Q-10-16-5-12Q0-20 5-12Q11-16 13-8Q26-3 7 15Z" fill="#f66bcd"/>
      <path d="M-12-6-3 9-5-10M12-6 3 9 5-10" fill="none" stroke="#ffd7fc"/>
      <circle cy="6" r="9" fill="#bcfaff"/><circle cx="-3" cy="3" r="3" stroke="none" fill="white"/>
    </g>;
    case 8:return <g fill="#ffcc78"><ellipse cy="7" rx="11" ry="9"/>
      {[-15,-5,5,15].map(x=><ellipse key={x} cx={x} cy={Math.abs(x)>10?-4:-11} rx="4" ry="5"/>)}</g>;
    case 5:return <g>
      <path d="M-15 8A15 15 0 0 1 15 8" strokeWidth="10" stroke="#ff609e" fill="none"/>
      <path d="M-15 8A15 15 0 0 1 15 8" strokeWidth="5" stroke="#ffde4f" fill="none"/>
      <path d="M-11 8A11 11 0 0 1 11 8" strokeWidth="4" stroke="#49faff" fill="none"/>
      <path d="M-19 13Q-24 6-17 6Q-13 0-9 6Q-3 6-6 13ZM6 13Q3 6 9 6Q13 0 17 6Q24 6 19 13Z" fill="white"/>
    </g>;
    default:return <g transform="rotate(48)">
      <path d="M-8 1-15 14 0 10 15 14 8 1" fill="#ff4789"/>
      <path d="M-7 10Q-11-6 0-18Q11-6 7 10Z" fill="#f4faff"/>
      <circle cy="-2" r="4.5" fill="#16dcff"/><path d="M-4 11 0 19 4 11" fill="#ffb337"/>
    </g>;
  }
}

export const CourseTrack=memo(function CourseTrack({world,color,value,max}){
  const id="route"+useId().replace(/[^a-z0-9]/gi,"");
  const progress=Math.max(0,Math.min(value,max));
  const x=30+326*progress/max;
  return <svg className="course-track" viewBox="0 0 416 56" role="progressbar" aria-label="Course progress"
    aria-valuemin={0} aria-valuenow={progress} aria-valuemax={max}>
    <defs>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="26" x2={x}><stop stopColor="#8553ff"/><stop offset=".55" stopColor={color}/><stop offset="1" stopColor="#fffacc"/></linearGradient>
      <radialGradient id={id+"orb"} cx=".38" cy=".25" r=".8"><stop stopColor={color}/><stop offset=".67" stopColor="#422b8a"/><stop offset="1" stopColor="#180e47"/></radialGradient>
    </defs>
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M26 29H386" stroke="#7663ad" strokeWidth="18"/>
      <path d="M26 29H386" stroke="#211745" strokeWidth="14"/>
      <path d="M26 29H386" stroke="#a99ede" strokeWidth="3.5" strokeDasharray="1 11"/>
      <path d={"M26 29H"+x} stroke={"url(#"+id+")"} strokeWidth="12"/>
      <path d={"M26 26H"+x} stroke="#fff" strokeOpacity=".52" strokeWidth="2"/>
      {(max===300?[1/3,2/3]:[.25,.5,.75]).map(part=>
        <path key={part} transform={"translate("+(30+326*part)+" 29)"} d="M0-11 8 0 0 11-8 0Z"
          fill={progress>=max*part?"#ffe254":"#574a94"} stroke={progress>=max*part?"#fffed5":"#c0b9eb"} strokeWidth="3"/>)}
      <path d="M378 46H400" stroke={color} strokeWidth="6"/>
      <g transform="translate(386 5) rotate(-9)">
        <path d="M0 41V0" stroke="#ffdc70" strokeWidth="5"/>
        <path d="M2 3H26V23H2Z" fill="white" stroke="#181130" strokeWidth="2"/>
        <path d="M2 3H10V13H18V3H26V13H18V23H10V13H2Z" fill="#181130"/>
      </g>
      <g transform={"translate("+x+" 28)"}>
        <circle r="27" fill={color} opacity=".28"/>
        <circle r="23" fill={"url(#"+id+"orb)"} stroke="#fff4b5" strokeWidth="3"/>
        <g stroke="#201238" strokeWidth="2.3"><Marker world={world}/></g>
        <path d="M-18-25Q-17-17-10-16Q-17-15-18-7Q-19-15-26-16Q-19-17-18-25" fill="white"/>
      </g>
    </g>
  </svg>;
});
