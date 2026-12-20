export function pose(x=.5, size=.1) {
  const lm=Array.from({length:33},()=>({x:1-x,y:.5,visibility:0}));
  const place=(i,dx,y)=>lm[i]={x:1-x-dx*size,y,visibility:.95};
  place(0,0,.32);
  for(const [i,side] of [[11,-1],[12,1]]){
    place(i,side,.46);place(i+4,side,.46-size*2.7);place(i+16,side,.9);
  }
  return lm;
}
