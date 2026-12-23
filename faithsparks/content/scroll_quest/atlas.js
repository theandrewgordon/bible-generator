// Miniature chapter islands. All story progress and locks come from the chapter links.
(function(){
  'use strict';
  const T=window.THREE;
  if(!T)return;
  const honey=0xffc85a,cream=0xffedba,wood=0x955137,bark=0x643826,
    red=0xd05739,clay=0xcd814c,wheat=0xf5b64c,green=0x569845,leaf=0x8cbc43,
    blue=0x297c91,slate=0x536074,stone=0xc5a382,sea=0x28c4c0,night=0x383554;
  const biomes=[
    null,[0x8fce5b,0x46754e],[0xe7bb6c,0xb97646],[0xf4c470,0xc58554],
    [0xb6c95f,0x788b48],[0xd6ad72,0xa96748],[0x9ec96a,0x598358],
    [0xc1b87c,0x8f7354],[0xa5cf77,0x608968]
  ];
  // One instanced draw for each type of solid used in a diorama.
  function shapes(){
    return {block:new T.BoxGeometry(),orb:new T.DodecahedronGeometry(1),post:new T.CylinderGeometry(1,1,1,12),
      peak:new T.ConeGeometry(1,1,8),cone:new T.CylinderGeometry(.75,1,1,12),
      ring:new T.TorusGeometry(1,.105,7,28),roof:new T.ConeGeometry(1,1,4)};
  }
  function craft(geo,material){
    const items={},dummy=new T.Object3D();
    function part(type,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
      (items[type]||(items[type]=[])).push([dummy.matrix.clone(),new T.Color(c)]);
    }
    function batch(){
      const root=new T.Group();
      for(const [k,rows] of Object.entries(items)){
        const mesh=new T.InstancedMesh(geo[k],material,rows.length);
        rows.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
        mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh);
      }
      return root;
    }
    return {part,batch};
  }
  function island(id,done,locked,geo,mat){
    const {part,batch}=craft(geo,mat);
    const box=(...v)=>part('block',...v),o=(...v)=>part('orb',...v),cone=(...v)=>part('cone',...v);
    const rod=(c,x,y,z,r,h)=>part('post',c,x,y,z,r,h,r);
    const peak=(c,x,y,z,r,h)=>part('peak',c,x,y,z,r,h,r);
    const ring=(c,x,y,z,r)=>part('ring',c,x,y,z,r,r,r);
    const [w,num]=id.split('-').map(Number),[turf,bank]=biomes[w];
    const sand=0xf3d895;
    const hill=(x,z,r,h,c=stone)=>o(c,x,.07,z,r,h,r*.88);
    function tree(x,z,s=1,c=green){
      rod(wood,x,s,z,.17*s,2*s);
      for(const d of [-1,1])box(wood,x+d*.32*s,1.35*s,z,.14*s,1.3*s,.14*s,0,0,-d*.65);
      for(const [dx,y,dz,r,t] of [[0,2.47,0,.91,c],[-.67,1.96,.03,.71,c],[.65,2,.08,.75,leaf],[0,2,.48,.68,c]]){
        o(t,x+dx*s,y*s,z+dz*s,r*s,r*.94*s,r*s);
      }
    }
    function palm(x,z,s=1){
      cone(wood,x,1.3*s,z,.18*s,2.6*s,.18*s);
      for(let i=0;i<7;i++){
        const a=i*.898;
        o(i%2?green:leaf,x+.61*s*Math.sin(a),2.54*s,z+.61*s*Math.cos(a),.32*s,.14*s,s,.28,a);
      }
      o(clay,x+.09*s,2.25*s,z+.16*s,.17*s,.18*s,.15*s);
    }
    function house(x,z,s=1,c=cream){
      box(c,x,s,z,s*2,s*2,s*1.8);
      box(sand,x,s*2,z,s*2.21,.19*s,s*2);
      box(bark,x,.61*s,z+.91*s,.63*s,1.22*s,.06*s);
      for(const side of [-1,1])box(blue,x+side*.68*s,1.39*s,z+.92*s,.34*s,.48*s,.06*s);
      for(const j of [-1,1])box(stone,x+j*s,2.19*s,z,.15*s,.32*s,1.84*s);
    }
    function tent(x,z,s,c){
      part('roof',c,x,s,z,1.82*s,2.05*s,1.82*s,0,.785);
      part('roof',bark,x,.48*s,z+.98*s,.57*s,s,.54*s,0,.785);
      rod(wood,x,1.25*s,z,.05*s,2.38*s);
    }
    function stalks(x,z,c=wheat){
      for(let j=-2;j<=2;j++){
        box(wheat,x+j*.08,.54,z,.05,1.05,.05,0,0,-j*.092);
        o(c,x+j*.165,1.1-.06*Math.abs(j),z,.107,.36,.11,0,0,-j*.12);
      }
      box(red,x,.46,z,.48,.105,.19);
    }
    function boat(x,z,s,sail=true){
      o(wood,x,.47*s,z,1.94*s,.62*s,.91*s);
      box(bark,x,.72*s,z,3.44*s,.18*s,1.44*s);
      if(!sail)return;
      rod(bark,x,1.93*s,z,.065*s,2.6*s);
      for(let j=0;j<9;j++)box(cream,x+.45*s, s*(1.11+j*.208),z+.15*s*Math.sin(j*.38),s*(1.93-.117*j),.225*s,.11*s);
      box(red,x-.3*s,3.11*s,z,.69*s,.28*s,.08*s);
    }
    function gate(x,z,s=1,c=stone){
      for(const d of [-1,1]){
        box(c,x+d*1.21*s,1.25*s,z,1.12*s,2.5*s,1.28*s);
        for(const k of [-1,1])box(sand,x+(d*1.21+k*.38)*s,2.64*s,z,.36*s,.43*s,1.3*s);
      }
      box(c,x,1.98*s,z,2.44*s,.62*s,1.03*s);
      box(bark,x,.82*s,z-.15*s,1.36*s,1.74*s,.62*s);
      for(const d of [-1,1])box(honey,x+d*.15*s,.9*s,z+.2*s,.09*s,.16*s,.1*s);
    }
    function table(x,z,s=1){
      for(const d of [-1,1])box(bark,x+1.05*s*d,.41*s,z,.14*s,.84*s,1*s);
      box(wood,x,.86*s,z,2.84*s,.2*s,1.21*s);
    }
    function bottle(x,z,y=0,s=1,c=clay){
      o(c,x,y+.47*s,z,.43*s,.5*s,.43*s);
      rod(c,x,y+.91*s,z,.17*s,.43*s);rod(bark,x,y+1.14*s,z,.21*s,.09*s);
    }
    function flame(x,y,z,s=1){
      o(0xeb5521,x,y+s*.44,z,s*.39,s*.52,s*.4);
      peak(0xff862e,x,y+s,z,.37*s,1.12*s);
      o(0xffdc44,x,y+s*.44,z+.24*s,s*.22,s*.41,s*.22);
    }
    function portico(x,z,s,trim=honey){
      box(stone,x,.16*s,z,4.25*s,.32*s,2.3*s);
      for(const i of [-1.53,-.64,.64,1.53]){
        rod(cream,x+i*s,1.38*s,z,.18*s,2.26*s);
        rod(trim,x+i*s,2.38*s,z,.26*s,.23*s);
      }
      box(trim,x,2.64*s,z,4.15*s,.31*s,2.24*s);
      part('roof',clay,x,3.11*s,z,3.05*s,.78*s,1.61*s,0,.785);
    }
    function scroll(x,z,y,s=1){
      box(cream,x,y,z,s*1.8,s*1.23,.15*s);
      for(const d of [-1,1])rod(sand,x+d*s*.88,y,z,.12*s,1.55*s);
      for(const i of [-1,0,1])box(wood,x,y+i*.25*s,z+.09*s,s*(i===-1?.81:1.09),.06*s,.045*s);
    }
    function animal(x,z,s=1,c=cream,face=slate){
      for(const a of [-1,1])for(const b of [-1,1])rod(face,x+s*a*.31,.24*s,z+b*.22*s,.076*s,.45*s);
      o(c,x,.57*s,z,.65*s,.45*s,.44*s);
      o(face,x+s*.43,.79*s,z+.23*s,.34*s,.31*s,.33*s);
      for(const a of [-1,1]){
        o(face,x+s*(.43+a*.32),.92*s,z+.24*s,.13*s,.1*s,.1*s);
        o(0x181528,x+s*(.43+a*.13),.84*s,z+.536*s,.044*s,.053*s,.043*s);
      }
    }
    function cross(x,y,z,s){box(bark,x,y+1.49*s,z,.22*s,3*s,.21*s);box(bark,x,y+2.18*s,z,1.72*s,.22*s,.2*s);}
    function boatWater(){o(0x55d9da,0,.1,-.88,3.2,.24,1.66);}
    function cave(){
      for(let j=0;j<9;j++){
        const a=j*Math.PI/8;
        o(j%2?stone:slate,1.36*Math.cos(a),1.83*Math.sin(a),-1,.68,.81,1.07);
      }
      o(0x3b3141,0,.04,-1.52,1.3,2,.43);
    }
    // Distinct strata at the water line and a trail of light on completed islands.
    const lagoon=[0,0x228e8b,0x378997,0x368ca7,0x399984,0x397584,0x138eac,0x2e919f,0x396d9a][w];
    rod(lagoon,0,-.787,0,4.98,.092);
    for(let i=0;i<39;i++){
      const a=i*6.28318/39,r=4.58+.15*Math.cos(a*7+num);
      box(i%3?0xa5f6df:0x69d2c7,r*Math.sin(a),-.709,r*Math.cos(a),.49,.036,.09,0,a);
    }
    for(let i=-4;i<=4;i++){
      const u=i*.79;
      o(done?0xffde79:locked?0x967059:0xe7af65,u,.134,1.67+.094*Math.sin(i),.39,.047,.42);
    }
    for(const side of [-1,1]){
      if(id==='1-1'){
        hill(2.55*side,-1.56,.86,1.97,0x548850);
        for(let k=-1;k<=1;k++)box(k?0x4ce6d0:0xcfffff,2.55*side+k*.167,.92,-.98,.17,1.65,.16,-.23);
        o(0x54dbe6,side*2.5,.14,-.48,.88,.091,.51);
      }else if(id==='3-2'||id==='8-10'||id==='7-4'){
        for(let k=0;k<4;k++)cone(id==='3-2'?0xc16732:0x645674,side*(2.4+.34*k),.37,-1.87+k*.57,.49,1.86-.38*k,.55);
      }else if(id==='5-7'){
        rod(0x108292,side*2.4,1.48,-.48,.206,2.84);
        for(const h of [.26,2.47,2.83])rod(honey,side*2.4,h,-.48,.29,.14);
        box(0xb12f6f,side*2.41,1.53,-.22,.36,1.63,.06);
      }
    }
    // A shaded shore lip and continuous walking strip, common to every chapter.
    cone(bank,0,-1,0,5.2,1.88,4.48);
    rod(turf,0,-.025,0,4.34,.24);
    o(sand,0,.075,1.58,4.12,.057,1.1);
    for(let i=0;i<18;i++){
      const a=i*2.4+num,t=4.35+.19*Math.cos(i*2.16);
      o(i%3?bank:stone,t*Math.cos(a),-.55,t*Math.sin(a),.53,.37+.16*Math.sin(i),.53);
    }
    for(let i=0;i<14;i++){
      const x=Math.sin(i*37+num)*3.47,z=Math.cos(i*7+w)*.64+.17;
      if(Math.abs(x)<1.52||id==='7-4')continue;
      peak(green,x,.23,z,.147,.47);o(i%2?cream:0xf99762,x,.46,z,.098,.095,.11);
    }
    switch(id){
      case '1-1':
        tree(0,-1.28,1.27);tree(-2.48,-1,.6);tree(2.24,-1,.71);animal(-1,.13,.68);
        for(let i=-2;i<=2;i++)o(red,i*.51,2.53+.4*Math.cos(i*2),-.14,.135,.14,.14);break;
      case '1-2':tree(-.73,-1,1.2);o(red,-.42,2.37,.17,.24,.26,.23);tree(1.68,-1.4,.82,0x488054);break;
      case '1-3':boat(0,-.94,1.37,false);house(0,-1,.73,clay);animal(-1.51,.13,.71);animal(1.4,.21,.66);break;
      case '1-4':
        for(let j=0;j<6;j++)for(let i=0;i<=30;i++){
          const a=i*Math.PI/30,r=2.88-j*.148;
          o([red,0xff9346,honey,leaf,0x56b2dc,0x8755bc][j],r*Math.cos(a),.13+r*Math.sin(a),-1.3,.17,.16,.13);
        }
        tree(-1.55,.08,.56);animal(1,-.22,.8);break;
      case '1-5':for(let i=0;i<6;i++){const d=3.6-.47*i;box(i%2?clay:stone,0,.41+.65*i,-.94,d,.68,d*.72,0,i*.13);}break;
      case '2-1':tent(0,-1,1.23,red);tent(2,-1.3,.67,sand);for(let i=-2;i<=2;i++)o(honey,i*1.02,3.15+.33*Math.sin(i*2),-1,.13,.23,.13);break;
      case '2-4':hill(0,-1,2.34,1.42);tree(-2.2,-1,.81);animal(.55,-.36,1);break;
      case '2-2':palm(-2.02,-1.16);rod(stone,0,.57,-.62,1,1.16);rod(blue,0,1.17,-.62,.74,.04);for(const d of [-1,1])rod(bark,d*.83,1.65,-.6,.082,1.79);box(wood,0,2.55,-.6,2.25,.17,.21);bottle(1.67,.12);break;
      case '2-3':hill(0,-1.41,1.78,1.2);for(let i=0;i<8;i++)box(sand,0,.2+.46*i,.16-i*.31,1.62,.21,.4);tree(2.1,-1,.7);break;
      case '2-5':for(const d of [-1,0,1]){cone(clay,d*1.62,1.4,-1,.86,2.8,.86);peak(sand,d*1.62,3,-1,.79,.61);}stalks(.8,.35);break;
      case '2-6':portico(0,-1,1,blue);stalks(-1.85,.21);stalks(1.85,.21);break;
      case '3-1':boatWater();for(let i=-6;i<=6;i++){const h=1.2+.39*Math.sin(i*4);rod(green,i*.43,h/2,-1.35,.052,h);o(bark,i*.43,h,-1.35,.08,.31,.09);}cone(wheat,0,.55,-.33,.71,.52,.47);break;
      case '3-2':hill(1,-1.73,1.53,1.82);tree(-.62,-.56,.68);for(let i=-1;i<=1;i++)flame(-.57+i*.47,1,.09,.94);break;
      case '3-9':palm(2,-1.57);house(-1,-1.66,.83);for(const i of [-1,1]){o(green,i*.77,.42,.17,.54,.38,.51);for(const d of [-1,1])o(0x273820,i*.77+d*.21,.68,.43,.095,.12,.099);}break;
      case '3-3':house(0,-1.67,1.48);for(const d of [-1,1])box(0x913426,d*.51,1,-.27,.12,2,.14);box(0x913426,0,1.94,-.26,1.14,.13,.16);animal(-2,0,.75);break;
      case '3-4':for(const d of [-1,1])for(let i=0;i<6;i++)o(i%2?blue:sea,d*(1.68+.15*Math.sin(i)),1,-2.65+i*.63,.62,2.1+.4*Math.cos(i),.68);break;
      case '3-5':tent(-1.6,-1,.82,cream);tent(1,-1.55,1.01,clay);for(let i=-7;i<8;i++)o(cream,i*.24,.2,.15+.41*Math.sin(i*6),.12,.093,.13);break;
      case '3-6':hill(0,-1.72,2.03,3.38,slate);for(const d of [-1,1]){box(stone,d*.45,.97,0,.81,1.63,.27);o(stone,d*.45,1.77,0,.408,.4,.145);}break;
      case '3-7':tent(0,-1.34,1.46,0x874357);box(sand,0,1,-.12,2.44,1.68,.15);for(let i=-2;i<=2;i++)rod(honey,i*.6,1.1,.01,.062,2.04);break;
      case '3-8':gate(0,-1,1.28);box(red,1.65,2,-.13,.11,2.42,.08);break;
      case '4-1':for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)stalks(i*1.05,-2+j*.96);tree(1.15,-2.41,.83);break;
      case '4-2':house(0,-2,1.34,slate);table(0,-.25,.89);bottle(0,-.18,.83,.79,honey);flame(0,1.74,-.13,.61);break;
      case '4-3':hill(0,-1.64,2.54,1.43,green);tree(-1.89,-1.59,.85);animal(-.55,.17,.83);animal(1,.11);break;
      case '4-4':cave();tree(2.53,-1,.52);break;
      case '4-5':tree(-1.77,-1,.8);animal(.2,-.7,1.39,stone,bark);bottle(-.07,-.78,1.28,.61);bottle(1.83,.13);break;
      case '4-6':portico(0,-1,1.16);break;
      case '5-1':house(-.8,-1.94,.98);bottle(.84,-.15,0,1.36);bottle(-.35,.15,0,.83,sand);break;
      case '5-2':hill(-.5,-1.25,2.08,2.54);tree(1.48,-.21,.82);break;
      case '5-3':boatWater();boat(-.76,-1.12,1.02);o(blue,1.41,.51,.02,1.22,.55,.52);o(slate,2.41,.91,-.1,.32,.61,.14,0,0,.46);break;
      case '5-4':scroll(0,-.86,1.37,1.76);tree(-2.2,-1.73,.71);break;
      case '5-5':gate(0,-1.47,1.12,slate);for(const i of [-1,0,1])flame(i*.63,.14,-.29,i?1.1:1.55);break;
      case '5-6':cave();animal(0,.21,1.32,wheat,bark);break;
      case '5-7':portico(0,-1.52,.98,0xbb5a84);box(0xaa3458,0,.21,.15,1.13,.13,2.6);break;
      case '5-8':gate(-.5,-1,1);for(let i=0;i<3;i++)box(stone,1.85,.24+i*.41,-.5,1.08,.41,1);break;
      case '6-1':tent(0,-1.59,1,wood);animal(1.41,0,.88);animal(-1.53,-.33,.75);o(honey,0,3,-1,.28,.57,.23);break;
      case '6-7':portico(0,-1.38,.77,stone);palm(-2,.1,.7);o(honey,0,2.95,-1,.14,.69,.16);o(honey,0,2.95,-1,.51,.14,.16);break;
      case '6-2':palm(-1.85,-1);palm(2,-1.51,.7);animal(-.13,-.39,1.29,stone,bark);break;
      case '6-4':boatWater();boat(.72,-1.53,.95);for(let i=0;i<6;i++)box(cream,-1.44+i*.26,.95,.1,.044,1.3,.06);for(let i=0;i<4;i++)box(cream,-.79,.38+i*.33,.1,1.42,.052,.06);break;
      case '6-3':house(0,-1.62,1.35);box(bark,0,2.87,-1.65,1.46,.05,1.18);for(let i=0;i<7;i++)box(wood,1.62,.23+i*.38,.25-i*.35,.66,.35,.46);break;
      case '6-5':table(0,-1.08,1.25);for(let i=-2;i<=2;i++)o(wheat,i*.55,1.42,-1.07,.28,.19,.49);for(const i of [-1,1])o(blue,i*.51,.37,.12,.58,.23,.22);break;
      case '6-6':boatWater();boat(0,-.91,1.1);for(const d of [-1,1])o(blue,2*d,.37,-.22,.8,.57,.47);break;
      case '7-1':tree(1.84,-1,1.11);animal(-.92,-.55,1.18,stone,bark);bottle(.31,.11);break;
      case '7-6':cave();tree(-2,-1.4,.9);house(1.7,-1.5,.72);break;
      case '7-2':tree(.14,-1.72,1.49);house(-2,-1.23,.72);break;
      case '7-3':house(0,-1.9,1.42);table(0,.11,.86);bottle(.62,.11,.84,.49);o(wheat,-.43,1,.11,.41,.15,.29);break;
      case '7-4':hill(0,-1.08,2.54,.92,slate);cross(0,.85,-1,1.03);for(const d of [-1,1])cross(1.43*d,.61,-1,.69);break;
      case '7-5':cave();part('post',sand,1.79,1.02,.05,.97,.44,.97,Math.PI/2);for(const d of [-1,1])o(cream,d*.87,.23,.14,.27,.18,.27);break;
      case '8-1':house(0,-1.28,1.06);for(let i=-2;i<=2;i++)flame(i*.65,2.54-.12*Math.abs(i),-1,.45);break;
      case '8-2':table(0,-.6);for(let i=-2;i<=2;i++)bottle(i*.52,-.57,1,.62,i%2?sand:clay);house(1.28,-2,.77);break;
      case '8-3':palm(1.86,-1.37);ring(bark,-1,.65,-.1,.56);box(wood,-.82,1,-.77,1.92,.6,1.16);scroll(-.7,-.29,1.91,.76);break;
      case '8-4':gate(0,-1.62,1.22);for(const d of [-1,1])box(wood,1+d*.42,1.86,-.58,.06,2.39,.07);cone(wheat,1,.7,-.42,.61,.6,.58);break;
      case '8-5':gate(0,-1);tree(-2.33,-.82,.68);break;
      case '8-6':gate(0,-1.1,1.04,slate);for(let i=-2;i<=2;i++)rod(night,i*.25,.97,-.6,.06,1.78);break;
      case '8-7':for(let i=0;i<5;i++)part('post',stone,0,.22+.34*i,-.86,2.52-i*.28,.35,1.61-i*.17);portico(0,-1, .68);break;
      case '8-8':boatWater();boat(-.84,-1.01,.85,false);box(wood,.41,1.42,-1,.16,2.95,.18,0,0,-.86);hill(2,-1,.83,1.4,slate);break;
      case '8-10':boatWater();for(let j=-3;j<=3;j++){rod(honey,j*.57,1,-1,.07,1.4);flame(j*.57,1.87,-1,.48);}break;
      case '8-14':portico(0,-1.7,.95);scroll(0,-.5,1.2,1.15);palm(-1.6,-1.25);break;
      case '8-11':portico(0,-1.7,.95);scroll(0,-.5,1.4,1.2);break;
      case '8-12':palm(-1.5,-1.5);palm(1.5,-1.5);ring(honey,0,.6,-.45,.56);break;
      case '8-13':gate(0,-1.65,1.15);for(let i=-2;i<=2;i++)flame(i*.36,2.85,-1.6,.42);break;
      case '8-9':tree(0,-1.29,1.46);for(let i=0;i<12;i++)o(i%2?honey:red,1.23*Math.cos(i*.524),3+.74*Math.sin(i*.524),.04,.14,.16,.14);break;
      default:throw Error('No miniature for '+id);
    }
    rod(wood,-2.96,1.09,.95,.064,2.13);
    box(done?honey:locked?slate:blue,-2.57,1.81,.95,.79,.61,.08);
    if(done){box(bark,-2.69,1.77,1,.29,.08,.04,0,0,-.75);box(bark,-2.46,1.83,1,.43,.08,.04,0,0,.84);}
    if(locked){box(cream,-2.56,1.77,1,.29,.2,.05);ring(cream,-2.56,1.91,1,.108);}
    const group=batch();group.name='island-'+id;return group;
  }

  const gap=10.6, coast=i=>Math.sin(i*.98)*1.25;
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  function path(x){
    const i=Math.floor(x/gap);
    return coast(i)+(coast(i+1)-coast(i))*clamp((x-i*gap-3.4)/(gap-6.8),0,1);
  }
  // A short walk on each world's first open bridge. No save, unlock or score
  // changes. Revisiting the map keeps the families together for this session.
  function families(links,note){
    const routes=[];
    let active=null,joy=0;
    for(let i=0;i<links.length-1;i++){
      const world=j=>links[j].dataset.id.split('-')[0];
      if((i&&world(i-1)===world(i))||world(i)!==world(i+1))continue;
      if(!links[i].classList.contains('done')||
          [i,i+1].some(j=>links[j].classList.contains('locked')||!links[j].hasAttribute('href')))continue;
      routes.push({start:i*gap,end:(i+1)*gap,home:false,tint:[red,blue,leaf,honey,clay,sea,night,wood][routes.length]});
    }
    function reset(){active=null;joy=0;note.hidden=true;}
    function tick(x,dt,still){
      joy=Math.max(0,joy-dt);
      if(active&&(x<active.start-2.7||x>active.end+2.7))reset();
      if(!active)active=routes.find(r=>Math.abs(r.start-x)<.92&&!r.home);
      if(active&&!active.home&&x>=active.end-.48){
        active.home=true;joy=still?0:1.2;
      }
      const r=active||routes.find(r=>!r.home&&Math.abs(x-r.end)<1.6);
      if(note.hidden!==!r)note.hidden=!r;
      if(r){
        const text=r.home?(routes.length===1?'Together!  ♥':'Together!  ♥  '+routes.filter(a=>a.home).length+' / '+routes.length+' families'):
          active?'Lead the lamb across  →':'←  A little lamb is waiting';
        if(text!==note.textContent)note.textContent=text;
      }
      return joy>0;
    }
    function draw(x,still){
      for(const r of routes){
        if(!r.lamb||!r.parent.visible)continue;
        const traveling=r===active&&!r.home,celebrate=r===active&&r.home?joy:0;
        const left=traveling?clamp(x-r.start-1.04,-1.12,gap-1.5):-1.04;
        const at=r.home?r.end-1.44:r.start+left;
        const onGrass=clamp((3.48-Math.abs(at-Math.round(at/gap)*gap))*1.5,0,1);
        const bounce=still||!traveling?0:Math.abs(Math.sin((left+1.04)*3.8))*.21;
        r.lamb.position.set(at,.17+bounce+Math.abs(Math.sin(celebrate*6))*.41,path(at)+1.62+onGrass*.73);
        r.lamb.rotation.y=r.home?-.98:1.13;
        r.ewe.position.set(r.end-2.53,.17+Math.abs(Math.sin(celebrate*6))*.19,path(r.end)+2.34);
        r.ewe.rotation.y=r.home?.91:-.93;
        r.heart.visible=r.home;
        r.heart.position.set(r.end-1.97,1.51+celebrate*.36,path(r.end)+2.19);
      }
    }
    return {routes,reset,tick,draw};
  }
  function wool(geo,mat,tint){
    const {part,batch}=craft(geo,mat);
    const puff=(c,x,y,z,w,h,d)=>part('orb',c,x,y,z,w,h,d);
    const white=0xfff9dd,dark=0x513535;
    puff(white,0,.51,0,.43,.38,.56);
    for(const s of [-1,1]){
      for(const z of [-.24,.21]){
        puff(white,s*.22,.55,z,.24,.26,.26);
        part('post',dark,s*.2,.16,z,.074,.32,.074);
      }
      puff(dark,s*.29,.73,.47,.16,.076,.098);
      puff(white,s*.12,.735,.693,.075,.099,.06);
      puff(night,s*.12,.732,.743,.044,.064,.04);
    }
    puff(white,0,.58,-.55,.16,.15,.18);
    part('post',tint,0,.49,.4,.26,.115,.26);
    puff(honey,0,.37,.607,.081,.09,.074);
    puff(dark,0,.69,.47,.278,.291,.27);
    puff(white,0,.948,.43,.27,.153,.253);
    return batch();
  }
  function landscape(canvas,links,flock){
    const renderer=new T.WebGLRenderer({canvas,antialias:true});
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-7,7,4,-4,.1,65);
    const geo=shapes(),mat=new T.MeshPhongMaterial({shininess:4});
    scene.background=new T.Color(0x48bfc4);
    scene.fog=new T.Fog(0x95e3dc,19,34);
    scene.add(new T.HemisphereLight(0xfff8ee,0xffddc3,.67));
    const sun=new T.DirectionalLight(0xfff4dc,.82);
    sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-11,right:11,top:10,bottom:-10,near:1,far:42});
    sun.shadow.bias=-.00045;sun.shadow.normalBias=.025;
    scene.add(sun,sun.target);
    const water=new T.Mesh(new T.PlaneGeometry(100,90),new T.MeshBasicMaterial({color:0x36afb9}));
    water.rotation.x=-Math.PI/2;water.position.y=-.77;scene.add(water);
    const model=craft(geo,mat),put=model.part;
    put('cone',blue,0,.63,0,.38,.74,.32);
    put('post',bark,0,.49,0,.36,.12,.31);
    put('orb',0xcd844b,0,1.19,0,.36,.38,.34);
    put('orb',bark,0,1.28,-.1,.4,.36,.32);
    put('post',wheat,0,1.49,0,.53,.085,.53);
    put('cone',honey,0,1.61,0,.35,.24,.35);
    put('post',red,0,1.56,0,.35,.09,.35);
    for(const d of [-1,1]){
      put('orb',0x251e23,.135*d,1.21,.31,.044,.064,.042);
      put('orb',cream,.32*d,.81,0,.13,.21,.145);
      put('orb',0xcd844b,.39*d,.64,.05,.102,.11,.1);
    }
    put('post',wood,.42,.86,.13,.047,1.62,.047);
    put('orb',honey,.42,1.69,.13,.087,.087,.087);
    const hero=model.batch(),feet=[-1,1].map(d=>{
      const boot=craft(geo,mat);boot.part('orb',bark,d*.16,.105,.04,.134,.107,.2);
      const foot=boot.batch();hero.add(foot);return foot;
    });
    scene.add(hero);
    // Tie the leap to distance along a bridge. The sea stays still at rest,
    // including on battery-powered devices and when the map is hidden.
    const shoal=[0xff8638,0x287ab4,0xe65853].map(color=>{
      const fish=craft(geo,mat),bit=fish.part;
      bit('orb',color,0,0,0,.36,.225,.153);
      bit('orb',cream,.07,-.086,0,.257,.139,.155);
      for(const d of [-1,1]){
        bit('orb',color,-.38,d*.092,0,.166,.078,.051,0,0,-d*.52);
        bit('orb',night,.207,.05,d*.127,.041,.045,.034);
      }
      bit('orb',color,-.065,.197,0,.14,.075,.041,0,0,-.6);
      const body=fish.batch();scene.add(body);
      return body;
    });
    const tiles=new Map();
    for(const r of flock.routes){
      r.parent=new T.Group();
      r.lamb=wool(geo,mat,r.tint);r.lamb.scale.setScalar(.69);
      r.ewe=wool(geo,mat,r.tint);
      const token=craft(geo,mat);
      for(const d of [-1,1])token.part('orb',0xff4648,.083*d,.08,0,.134,.13,.09);
      token.part('block',0xff4648,0,0,0,.281,.281,.116,0,0,Math.PI/4);
      r.heart=token.batch();r.heart.rotation.x=-.62;
      r.parent.add(r.lamb,r.ewe,r.heart);scene.add(r.parent);
    }
    function build(i){
      const a=links[i],root=island(a.dataset.id,a.classList.contains('done'),a.classList.contains('locked'),geo,mat);
      const {part,batch}=craft(geo,mat);
      if(i<links.length-1){
        const angle=-Math.atan2(coast(i+1)-coast(i),gap-6.8);
        for(let j=0;j<=12;j++){
          const u=3.4+j*(gap-6.8)/12,v=path(i*gap+u)-coast(i)+1.62;
          part('block',j%2?0xbd7142:0xda914d,u,.103,v,.293/Math.cos(angle),.12,1.32,0,angle);
          if(j%4===0)part('post',bark,u,-.12,v-.59,.085,1.4,.085);
        }
      }
      for(let j=0;j<73;j++){
        const u=Math.sin(j*153.6+i)*5.24,v=(j*7.39)%21-11;
        part('block',j%3?0x71dcd2:0xb9efe0,u,-.747,v,.16+j%6*.085,.01,.052);
      }
      for(let j=0;j<5;j++)part('orb',j%2?0x60ad90:0x508c86,j*1.56-4,-.82,-11-j%3,2.3,1.2+Math.sin(i+j)*.89,1.68);
      // Gilded rope over bridge planks. A distant, moving sail marks the current world.
      if(i<links.length-1){
        const color=a.classList.contains('done')?honey:cream;
        for(let k=0;k<12;k++){
          const u=3.4+(k+.5)*(gap-6.8)/12;
          part('block',color,u,.48-.134*Math.sin(Math.PI*((k%4)+.5)/4),path(i*gap+u)-coast(i)+1.01,.345,.053,.054);
        }
      }
      if(a.dataset.id!=='7-4'){
        const pennant=craft(geo,mat),f=pennant.part;
        f('orb',wood,0,0,0,.85,.23,.36);
        f('post',bark,0,.72,0,.043,1.52,.043);
        for(let k=0;k<7;k++)f('block',k%3?cream:clay,.254-.039*k,.36+k*.156,0,.66-.09*k,.157,.052);
        const sail=pennant.batch();root.userData.sail=sail;root.add(sail);
      }
      root.add(batch());root.position.set(i*gap,0,coast(i));scene.add(root);tiles.set(i,root);
    }
    let width,height;
    return (x,z,step,dir,still)=>{
      const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
      if(w!==width||h!==height){
        width=w;height=h;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));renderer.setSize(w,h,false);
        const scale=Math.max(4.25,5*h/w);
        camera.top=scale;camera.bottom=-scale;camera.right=scale*w/h;camera.left=-camera.right;camera.updateProjectionMatrix();
      }
      const mid=Math.round(x/gap),radius=Math.ceil(camera.right/gap)+1;
      for(const [i,obj] of tiles) obj.visible=Math.abs(i-mid)<=radius;
      for(let i=Math.max(mid-radius,0);i<=Math.min(mid+radius,links.length-1);i++)if(!tiles.has(i))build(i);
      for(const r of flock.routes)r.parent.visible=x>r.start-camera.right-2&&x<r.end+camera.right+2;
      for(const [i,obj] of tiles){
        const boat=obj.userData.sail;
        if(!boat||!obj.visible)continue;
        const phase=still?i:i+x*.68;
        boat.position.set(3.33+.8*Math.cos(phase*.54),-.62+.09*Math.sin(phase),-5.6);
        boat.rotation.z=.096*Math.sin(phase);boat.rotation.y=-.54;
      }
      flock.draw(x,still);
      const bridge=Math.floor(x/gap)*gap;
      shoal.forEach((body,j)=>{
        const u=(x-bridge-3.18-j*.52)/3.26;
        body.visible=!still&&u>0&&u<1;
        if(!body.visible)return;
        const at=bridge+4.01+2.58*u;
        body.position.set(at,-1.05+4*u*(1-u)*(1.92-j*.21),path(at)+3.07+j*.42);
        body.rotation.z=Math.atan2((1-2*u)*4.1,2.58);
      });
      const wIndex=Number(links[mid].dataset.id.split('-')[0]);
      // No continuous render loop at rest. The palette follows a world crossing.
      water.material.color.setHex([0,0x29b0ad,0x36969f,0x2a91ad,0x37a09a,0x347695,0x128caf,0x268d9a,0x4371a3][wIndex]);
      water.position.x=x;
      const v=path(x);
      hero.position.set(x,.16+Math.abs(step)*.09,v+1.62+z);hero.rotation.y=dir;
      feet[0].position.z=.19*step;feet[1].position.z=-.19*step;
      sun.position.set(x-7,13,6);sun.target.position.set(x,0,0);
      camera.position.set(x,11.6,v+14);camera.lookAt(x,.98,v+.2);
      renderer.render(scene,camera);
    };
  }
  function welcome(canvas,a){
    SQ.state.daylight={strength:{value:1},edge:{value:new T.Color(0xffdc9d)},amount:{value:0},clock:{value:0}};
    const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,3.2,-3.2,.1,50);
    const sun=new T.DirectionalLight(0xffefcc,.88);
    sun.position.set(-5,8,6);
    scene.add(sun,new T.HemisphereLight(0xfffaff,0xffd7bf,.8));
    const land=island(a.dataset.id,false,false,shapes(),new T.MeshPhongMaterial({shininess:5}));
    scene.add(land);
    const cast=[1,2,0,3,4].map((index,j)=>{
      const role=SQ.ROLES[index],g=SQ.traveler(role);
      g.scale.setScalar(.76);
      g.position.set((j-2)*1.35,.16,2.05-Math.abs(j-2)*.26);
      const shadow=new T.Mesh(new T.CircleGeometry(.52,24),new T.MeshBasicMaterial({color:0x243322,opacity:.24,transparent:true}));
      shadow.rotation.x=-Math.PI/2;shadow.position.copy(g.position);shadow.position.y=.152;
      land.add(g,shadow);
      return g;
    });
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let last=-100,w=0,h=0;
    function tick(now){
      requestAnimationFrame(tick);
      if(!canvas.clientWidth||document.getElementById('atlas-view').open||now-last<55)return;
      const changed=w!==canvas.clientWidth||h!==canvas.clientHeight;
      const still=motion.matches||document.documentElement.classList.contains('sq-still');
      if(!changed&&still)return;
      last=now;
      if(changed){
        w=canvas.clientWidth;h=canvas.clientHeight;
        renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(w,h,false);
        const scale=Math.max(3.88,5.35*h/w);
        camera.top=scale;camera.bottom=-scale;camera.right=scale*w/h;camera.left=-camera.right;
        camera.position.set(.3,6.7,14);camera.lookAt(0,.86,.24);camera.updateProjectionMatrix();
      }
      const t=still?0:now/1000;
      land.rotation.y=Math.sin(t*.38)*.108;land.position.y=Math.sin(t*1.4)*.055;
      cast.forEach((g,j)=>SQ.poseTraveler(g,null,t+j*1.4,'home'));
      renderer.render(scene,camera);
    }
    requestAnimationFrame(tick);
  }
  function connect(links,title,music,stopMusic,records,next,gentle=false){
    const get=id=>document.getElementById('atlas-'+id);
    const dialog=get('view'),canvas=get('sea'),open=get('open'),play=get('play');
    if(!window.WebGLRenderingContext||!dialog.showModal)return;
    open.hidden=false;
    const travel=get('world'),marker=get('marker');
    const flock=families(links,get('flock'));
    const stops=links.filter((a,i)=>!i||links[i-1].dataset.id.split('-')[0]!==a.dataset.id.split('-')[0]);
    stops.forEach(a=>{
      const n=a.dataset.id.split('-')[0],option=new Option('World '+n,n);
      option.disabled=a.classList.contains('locked');travel.add(option);
    });
    function jump(a){
      if(!a||a.classList.contains('locked'))return;
      clear();flock.reset();x=links.indexOf(a)*gap;z=0;dirty=true;describe(links.indexOf(a));canvas.focus();
    }
    travel.onchange=()=>jump(stops[travel.selectedIndex]);
    get('dest').hidden=!next;get('dest').onclick=()=>jump(next);
    try{welcome(document.getElementById('welcome'),next||links[0]);}
    catch(err){console.warn('Cast preview unavailable',err);document.getElementById('welcome').hidden=true;}
    let render,x,z,selected,target,last,frame,padTime=0,px=0,pz=0,dirty=true;
    const keys=new Set(),motion=matchMedia('(prefers-reduced-motion: reduce)');
    const reduceMotion=()=>motion.matches||(window.SQ?.reducedMotion?document.documentElement.classList.contains('sq-still'):gentle);
    const limit=i=>clamp(i,0,links.length-1);
    function describe(i){
      const previous=links[selected]?.dataset.id.split('-')[0];
      const world=links[i].dataset.id.split('-')[0];
      if(previous!==world&&get('music').getAttribute('aria-pressed')==='true'){
        stopMusic();music(world);
      }
      selected=i;
      const a=links[i],locked=a.classList.contains('locked');
      get('number').textContent='World '+a.dataset.id.split('-')[0]+'   •   '+(i+1)+' / '+links.length;
      get('name').textContent=title(a);
      get('task').textContent=locked?a.querySelector('.prog').textContent:a.querySelector('small').textContent;
      travel.value=world;
      const r=records[a.dataset.id]||{};
      marker.classList.toggle('goal',a===next);
      marker.textContent=(a===next?'Next adventure · ':locked?'Locked · ':'')+title(a);
      if(r.done)marker.textContent+=r.solemn?' · Remembered':' · ★ '+(r.stars||1)+' · Scroll '+(r.frags||0)+'/'+(r.fragTotal||0);
      if(a.dataset.mystery)marker.textContent+=' · ? Hidden doorway';
      play.disabled=locked||!a.hasAttribute('href');
      play.textContent=locked?'Locked':a.classList.contains('done')?'Replay':'Play';
      get('prev').disabled=!i;get('next').disabled=i===links.length-1;
    }
    function walk(d){
      target=limit((target===null?selected:target)+d);
      if(reduceMotion()){
        x=target*gap;target=null;z=0;dirty=true;
        flock.tick(x,0,true);describe(Math.round(x/gap));
      }
    }
    function enter(){
      const a=links[selected];
      if(!play.disabled&&a.hasAttribute('href')&&!a.classList.contains('locked')){
        dialog.close();a.click();
      }
    }
    function clear(){keys.clear();px=pz=0;target=null;}
    function update(now){
      if(!dialog.open)return;
      const dt=clamp((now-last)/1000,0,.065);last=now;
      if(now-padTime>100)px=pz=0;
      const pressed=(a,b)=>Number(keys.has(a)||keys.has(b));
      const dx=pressed('arrowright','d')-pressed('arrowleft','a')||px;
      const dz=pressed('arrowdown','s')-pressed('arrowup','w')||pz;
      if(dx||dz)target=null;
      const old=x,oz=z;
      const dist=target===null?dx*dt*6:clamp(target*gap-x,-dt*12,dt*12);
      x=clamp(x+dist,0,(links.length-1)*gap);
      const i=Math.round(x/gap),range=clamp((3.65-Math.abs(x-i*gap))*.85,0,.8);
      z=clamp(target===null?z+dz*dt*4:0,-range,range);
      if(target!==null&&Math.abs(target*gap-x)<.001)target=null;
      if(i!==selected)describe(i);
      const moving=old!==x||oz!==z;
      const still=reduceMotion(), happy=flock.tick(x,dt,still);
      if(moving||dirty||happy){
        render(x,z,moving&&!still?Math.sin(now*.018):0,moving?Math.atan2(x-old,z-oz):0,still);
        dirty=moving||happy;
      }
      frame=requestAnimationFrame(update);
    }
    window.addEventListener('resize',()=>dirty=true);
    window.addEventListener('blur',clear);
    dialog.addEventListener('close',()=>{cancelAnimationFrame(frame);clear();stopMusic();});
    get('back').onclick=()=>dialog.close();
    get('prev').onclick=()=>walk(-1);get('next').onclick=()=>walk(1);
    play.onclick=enter;
    get('music').onclick=()=>music(links[selected].dataset.id.split('-')[0]);
    let down=null;
    canvas.onpointerdown=e=>{down=e.clientX;canvas.setPointerCapture(e.pointerId);};
    canvas.onpointerup=e=>{
      if(down!==null&&Math.abs(e.clientX-down)>32)walk(Math.sign(down-e.clientX));
      down=null;
    };
    canvas.onpointercancel=()=>down=null;
    dialog.addEventListener('keydown',e=>{
      const k=e.key.toLowerCase();
      if(e.target===travel)return;
      if(k==='g'&&!e.repeat&&get('arcade')&&!get('arcade').hidden)get('arcade').click();
      if(k==='n')jump(next);
      if(['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d'].includes(k)){
        e.preventDefault();keys.add(k);canvas.focus();
      }else if(k==='x'&&!e.repeat)get('music').click();
      else if(k==='backspace'){e.preventDefault();dialog.close();}
      else if((k==='enter'||k===' ')&&e.target===canvas){e.preventDefault();if(!e.repeat)enter();}
      else if(k==='['||k===']'){e.preventDefault();if(!e.repeat)walk(k==='['?-1:1);}
    });
    window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
    window.SQAtlas.pad=(st,was)=>{
      if(st.start&&!was.start&&get('arcade')&&!get('arcade').hidden)return get('arcade').click();
      if(st.back&&!was.back)return dialog.close();
      if(st.a&&!was.a)return enter();
      if(st.music&&!was.music)get('music').click();
      if(st.atlas&&!was.atlas)jump(next);
      if(st.lt&&!was.lt)jump(stops[travel.selectedIndex-1]);
      if(st.rt&&!was.rt)jump(stops[travel.selectedIndex+1]);
      if(st.lb&&!was.lb)walk(-1);
      if(st.rb&&!was.rb)walk(1);
      if(st.left||st.right||st.up||st.down){
        px=Number(st.right)-Number(st.left);pz=Number(st.down)-Number(st.up);padTime=performance.now();
      }
    };
    window.SQAtlas.open=a=>{
      if(dialog.open||open.hidden)return;
      try{
        dialog.showModal();canvas.focus();
        if(!render)render=landscape(canvas,links,flock);
        clear();flock.reset();describe(limit(links.indexOf(a)));x=selected*gap;z=0;dirty=true;
        last=performance.now();update(last);
      }catch(error){
        dialog.close();open.hidden=true;console.warn('3D map unavailable',error);
      }
    };
  }
  window.SQAtlas={connect,get active(){return document.getElementById('atlas-view')?.open;},
    miniature:id=>island(id,false,false,shapes(),new T.MeshPhongMaterial())};
})();
