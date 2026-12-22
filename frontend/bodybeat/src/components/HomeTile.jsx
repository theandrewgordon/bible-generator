import {memo,useId} from "react";

const tiles={
  camera:["Hands-free play","#1779b4","#182875","#65faff"],
  quest:["Ride campaign & practice","#9949cd","#432197","#ffbee8"],
  sky:["Adventures · 7 worlds","#037f90","#02496c","#80ffe5"],
  duo:["Play together","#cf386e","#791f67","#ffc48f"],
  music:["Choose music","#6244ce","#30217e","#beacff"]
};
const shine="M0-7Q1-1 6 0Q1 1 0 7Q-1 1-6 0Q-1-1 0-7";
const ink="#1b1447";

function Camera(){
  return <g>
    <g fill="none" stroke="#b7ffff" strokeWidth="3">
      <path d="M-28-9V-19H-18M18-19H28V-9M-28 9V19H-18M18 19H28V9"/>
      <path d="M-23-3Q-23-8-18-8M23-3Q23-8 18-8"/>
    </g>
    <rect x="-17" y="-14" width="34" height="29" rx="9" fill="#78eaff"/>
    <rect x="-17" y="-15" width="34" height="25" rx="9" fill="#efffff"/>
    <rect x="-13" y="-10" width="26" height="17" rx="6" fill="#182355"/>
    <path d="M0-15V-20"/><circle cy="-21" r="4" fill="#ffda60"/>
    <path d="M-8-1Q-6-7-4-1M4-1Q6-7 8-1" stroke="#60fff1" fill="none" strokeWidth="2.7"/>
    <path d="M-4 14H4L10 21H-10Z" fill="#47cfff"/>
    <path d="M-14 1H-11M11 1H14" stroke="#ff7cb0"/>
  </g>;
}

function Kingdom(){
  return <g>
    <path d="M0-17V-26L13-23 1-19" fill="#ffe269" strokeWidth="1.8"/>
    <path d="M-10 18V-6H10V18" fill="#fff3c7"/>
    <path d="M-13-6 0-21 13-6Z" fill="#ff5595"/>
    {[-17,17].map(x=><g key={x} transform={"translate("+x+" 0)"}>
      <path d="M-6 18V1H6V18" fill="#ffd0da"/>
      <path d="M-9 1 0-13 9 1Z" fill="#7be7ff"/>
      <path d="M0 7V10"/>
    </g>)}
    <path d="M-6 18V11A6 6 0 0 1 6 11V18Z" fill="#943685"/>
    <path d="M-27 18H27L23 23H-23Z" fill="#ffd559"/>
    <path d="M0-2V1"/>
  </g>;
}

function Balloon(){
  return <g transform="rotate(10)">
    <path d="M-8 8-5 19H5L8 8" fill="none"/>
    <path d="M-8 14H8L6 23H-6Z" fill="#ffb04b"/>
    <path d="M-7 11C-24-3-24-24 0-24S24-3 7 11Z" fill="#ff654c"/>
    <path d="M-3 10C-13-12-7-23 0-23S13-12 3 10Z" fill="#ffde62" strokeWidth="1.4"/>
    <path d="M-17-2Q0 7 17-2" fill="none" stroke="#fff1c8" strokeWidth="3"/>
    <path d="M-13-12-9-17" stroke="#fffad7" strokeWidth="3"/>
  </g>;
}

function Friends(){
  return <g>
    {[-1,1].map(side=><g key={side} transform={"translate("+side*13+" "+(side*3)+") rotate("+side*10+")"}>
      <path d="M-13-6-14-19-3-12Q0-13 4-12L14-19 13-6C24 22-24 22-13-6Z" fill={side<0?"#ffcc54":"#62e5eb"}/>
      <ellipse cy="5" rx="10" ry="7" fill="#fff5db" stroke="none"/>
      <path d="M-7-2V0M7-2V0M-3 5Q0 9 3 5" fill="none"/>
    </g>)}
    <path d="M0-7C-16-16-6-25 0-19 6-25 16-16 0-7Z" fill="#ff649e" strokeWidth="2"/>
  </g>;
}

function Headphones(){
  return <g transform="rotate(-9)">
    <path d="M-20 7V-1A20 20 0 0 1 20-1V7" strokeWidth="10" fill="none"/>
    <path d="M-20 7V-1A20 20 0 0 1 20-1V7" stroke="#ffce62" strokeWidth="5" fill="none"/>
    {[-1,1].map(i=><g key={i} transform={"translate("+i*19+" 9) rotate("+(-i*10)+")"}>
      <rect x="-7" y="-12" width="14" height="24" rx="6" fill="#ff67b4"/>
      <path d="M-2-7V3" stroke="#ffd4ef" strokeWidth="3"/>
    </g>)}
    <path d="M-3-7 9-10V-3L2-1V9A6 5 0 1 1-3 4Z" fill="#8ffff7" strokeWidth="1.6"/>
  </g>;
}
const artwork={camera:Camera,quest:Kingdom,sky:Balloon,duo:Friends,music:Headphones};

function Scene({kind,color}){
  if(kind==="camera")return <g fill="none" stroke={color} strokeWidth="3" opacity=".58">
    {[14,24,34].map(r=><circle key={r} cx="441" cy="31" r={r}/>)}
    <path d="M391 31H415M441 6V14M441 48V56M466 31H478"/>
  </g>;
  if(kind==="quest")return <g fill="none" strokeWidth="6">
    {["#ff68ab","#ffe476","#87feca","#6ad6ff"].map((c,i)=>
      <path key={c} d={"M382 65Q424 "+(-21+14*i)+" 478 41"} stroke={c}/>)}
    <path d="M375 57Q371 50 381 50Q385 40 394 48Q407 47 406 57" fill="#fff0ff"/>
  </g>;
  if(kind==="sky")return <g>
    <circle cx="428" cy="24" r="15" fill="#ffdf73"/>
    <path d="M374 58 411 14 445 54 462 29 478 54Z" fill="#54d9cd"/>
    <path d="M398 30 411 14 425 31 414 27 410 33 407 26Z" fill="white"/>
    <path d="M392 59 433 32 463 59Z" fill="#12819a"/>
  </g>;
  if(kind==="duo")return <g fill={color}>
    {[0,1,2].map(i=><path key={i} d="M0 12C-29-6-11-20 0-10 11-20 29-6 0 12Z"
      transform={["translate(399 47) rotate(-15) scale(.55)","translate(417 20) rotate(12) scale(.74)","translate(465 44) rotate(18) scale(.5)"][i]}/>)}
  </g>;
  return <g>
    {[9,17,28,18,39,26,43,29,17,25,36,24,13,23].map((h,i)=>
      <rect key={i} x={368+i*8} y={59-h} width="5" height={h} rx="2" fill={["#40dfeb","#f97db8","#ffd55c"][i%3]} opacity=".75"/>)}
    <path d="M380 13 397 8V14L385 18V29A6 5 0 1 1 380 24Z" fill="#faf0ff"/>
  </g>;
}

export const HomeTile=memo(function HomeTile({kind}){
  const id="tile"+useId().replace(/[^a-z0-9]/gi,"");
  const [label,light,dark,color]=tiles[kind];
  const Icon=artwork[kind];
  return <svg className="home-tile" viewBox="0 0 480 64" role="img" aria-label={label}>
    <defs>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={light}/><stop offset=".8" stopColor={dark}/><stop offset="1" stopColor={dark}/>
      </linearGradient>
      <clipPath id={id+"clip"}><rect x="3" y="3" width="474" height="54" rx="20"/></clipPath>
    </defs>
    <rect x="2" y="6" width="476" height="57" rx="20" fill={dark} stroke={ink} strokeWidth="2"/>
    <rect x="2" y="2" width="476" height="56" rx="20" fill={"url(#"+id+")"} stroke={color} strokeWidth="3"/>
    <g clipPath={"url(#"+id+"clip)"}>
      <path d="M0 0H480V10L0 35Z" fill="#fff" opacity=".09"/>
      <path d="M0 0H94L67 64H0Z" fill={color} opacity=".26"/>
      <path d="M85 1 58 59" stroke="white" opacity=".28" strokeWidth="3"/>
      <Scene kind={kind} color={color}/>
      <path d="M14 7H464" stroke="white" strokeWidth="2" opacity=".3"/>
    </g>
    <g transform="translate(46 31)" stroke={ink} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <Icon/>
    </g>
    <path d={shine} fill="#fff" transform="translate(17 15) scale(.8)"/>
    <path d={shine} fill={color} transform="translate(74 44)"/>
    <circle cx="442" cy="31" r="16" fill={ink} stroke={color} strokeWidth="2"/>
    <path d="M439 24 446 31 439 38" stroke="#fff" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    <text x="232" y="39" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize={kind==="quest"?23.5:25} fontWeight="bold" fill="white" paintOrder="stroke" stroke={ink} strokeWidth="2.5">{label}</text>
  </svg>;
});
