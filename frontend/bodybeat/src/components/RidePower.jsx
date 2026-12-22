import {memo,useId} from "react";

const star="M0-15 4.8-5.8 16-4.6 7.6 3.2 10 14 0 8.6-10 14-7.6 3.2-16-4.6-4.8-5.8Z";
const glint="M0-8Q.6-.7 6 0Q.6.7 0 8Q-.6.7-6 0Q-.6-.7 0-8";
const palettes=[
  ["#fffddd","#ffde61","#c26119","#ffce59"],
  ["#9ffaff","#6252e7","#452087","#ad52ff"],
  ["#dcfffb","#26edd8","#0578a7","#51ffd2"],
  ["#fffab1","#ffce2e","#ff871d","#ffb61f"]
];

// The fourth move resets race.meter to zero while the power runs.
export const RidePower=memo(function RidePower({meter=0,power="",message="",secret=false,player=""}){
  const id="spark"+useId().replace(/[^a-z0-9]/gi,"");
  const paint=i=>"url(#"+id+i+")";
  const active=Boolean(power);
  const count=active?4:meter;
  const title=message||power||(secret?"Hidden skyway":"Power");
  const label=(player?player+" · ":"")+title;
  const status=active?power+" active":count+" of 4 moves to power up";
  return <div className={"ride-charge"+(active?" energized":"")} role="img"
    aria-label={[player,message||(!active&&secret?"Hidden skyway":""),status].filter(Boolean).join(", ")}>
    <b>{player&&title==="Power"?player:label}</b>
    <svg viewBox="0 0 224 54" aria-hidden="true">
      <defs>
        {palettes.map((colors,k)=><linearGradient key={k} id={id+k} x2="0" y2="1">
          {colors.map((color,i)=><stop key={i} offset={[0,.36,.78,1][i]} stopColor={color}/>)}
        </linearGradient>)}
        <radialGradient id={id+"halo"}>
          <stop stopColor="#fffaa2" stopOpacity=".86"/><stop offset="1" stopColor="#ff9822" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d="M178 18Q204 18 222 5Q221 17 209 23L217 21Q215 31 201 34L208 35Q199 46 180 43" fill={paint(0)} stroke="#301448" strokeWidth="2"/>
        <path d="M188 22Q204 21 217 12Q206 26 188 27M190 30 211 25Q204 32 190 34" fill="#fffaca"/>
        <rect x="23" y="7" width="170" height="40" rx="20" fill={paint(active?2:1)} stroke={paint(0)} strokeWidth="3"/>
        <rect x="24" y="11" width="165" height="32" rx="16" fill={active?"#083b61":"#1b123e"}/>
        <path d="M40 27H179" stroke={active?"#73ffdc":"#7964ad"} strokeWidth="3"/>
        {[0,1,2,3].map(i=>{
          const lit=i<count;
          return <g key={i} transform={"translate("+(66+i*35)+" 27)"}>
            <g className={lit?"star-lit":undefined}>
              {lit&&<circle r="23" fill={paint("halo")}/>}
              <path d={star} fill={lit?paint(3):"#382c69"} stroke={lit?"#fff9b6":"#a191d4"} strokeWidth="2"/>
              {lit&&<>
                <path d="M0-12V0L-12-4-4-5ZM0 0 7 11 0 6Z" fill="#fff6ab"/>
                <path d="M0 0 13-4 6 3 7 10Z" fill="#f18519"/>
                <path d={glint} transform="translate(-8 -7) scale(.72)" fill="white"/>
              </>}
            </g>
          </g>;
        })}
        <circle cx="26" cy="27" r="24" fill={paint(0)} stroke="#fff5b7" strokeWidth="1.5"/>
        <circle cx="26" cy="27" r="20" fill={paint(active?2:1)} stroke="#281041" strokeWidth="2"/>
        <path d="M30 9 12 30H23L19 45 40 23H29L34 9Z" fill={paint(0)} stroke="#351555" strokeWidth="2.5"/>
        <path d="M31 11 17 27H25L22 35 35 25H26Z" fill="#fffde4"/>
        <path d={glint} transform="translate(10 11)" fill="white"/>
        {active&&<path d={glint} transform="translate(187 10) scale(1.3)" fill="#fff"/>}
      </g>
    </svg>
  </div>;
});
