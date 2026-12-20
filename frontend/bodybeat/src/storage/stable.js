// Art positions stay fixed even when the unlock order changes.
export const mounts=[
  {name:"Rainbow",stars:0,art:0,color:"#ffbdff"},
  {name:"Blossom",stars:0,art:9,color:"#deb2ff",season:"Spring"},
  {name:"Lollipop",stars:30,art:1,color:"#ff85cd"},
  {name:"Pinkbell",stars:40,art:13,color:"#ff8acd"},
  {name:"Heart",stars:50,art:5,color:"#ff9fc2"},
  {name:"Snowflake",stars:70,art:2,color:"#78e8ff"},
  {name:"Sunny",stars:80,art:10,color:"#ffdf76",season:"Summer"},
  {name:"Clover",stars:90,art:14,color:"#6affb9"},
  {name:"Cherries",stars:100,art:6,color:"#ff758d"},
  {name:"Maple",stars:120,art:11,color:"#ffa977",season:"Autumn"},
  {name:"Flame",stars:130,art:4,color:"#ff785e"},
  {name:"Fawn",stars:160,art:7,color:"#ffcd83"},
  {name:"Holly",stars:180,art:12,color:"#fae6f3",season:"Winter"},
  {name:"Aurora",stars:190,art:8,color:"#66ffe1",secret:true},
  {name:"Midnight",stars:220,art:3,color:"#c397ff"}
];
export function stable(player){
  const stars=player.rideStars||0;
  const available=m=>m.stars<=stars||player.legacyMounts?.includes(m.name);
  const selected=mounts.find(m=>m.name===player.mount&&available(m));
  const next=mounts.find(m=>!available(m));
  return {stars,chosen:selected||mounts[0],next:next?.secret?{...next,name:"Mystery rider"}:next,available};
}

export function riderAt(family,lane=0){
  if(lane===1&&family.second!==family.turn&&family.players[family.second])
    return family.players[family.second];
  return family.players[(family.turn+lane)%family.players.length];
}
export function selectMount(family,lane,name){
  const player=riderAt(family,lane);
  if(!mounts.some(m=>m.name===name&&stable(player).available(m)))return family;
  return {...family,players:family.players.map(p=>p===player?{...p,mount:name}:p)};
}

// Old shared totals cannot be attributed to individual siblings. Preserve
// the last shared checkpoint once for existing profiles only.
export function splitStable(family){
  if(!Object.hasOwn(family,"rideStars")&&!Object.hasOwn(family,"mount"))return family;
  const {rideStars=0,mount,players,...rest}=family;
  const legacyMounts=["Lollipop","Snowflake","Midnight","Flame"].filter((_,i)=>rideStars>=(i+1)*10);
  return {...rest,players:players.map(p=>({rideStars,mount,legacyMounts,...p}))};
}
