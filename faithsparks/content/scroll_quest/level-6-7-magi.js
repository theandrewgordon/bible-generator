// Matthew 2. The caravan and beacon trail are play scenery, not a claim about
// how many travelers came or how they traveled. Registry key 6-7 stays stable.
const MAGI=window.MAGI={};
const LEVEL={
  id: '6-7',
  world: 'World 6-2',
  title: 'By Another Road',
  time: 'night', storyLevel:true, leafIcon:'⭐',leafColor:0xffdc66,leafShape:'round',
  spawn:[0,65],bounds:{minX:-19,maxX:19,minZ:-65,maxZ:70},
  approach:false,
  bibleConnection:{passage:'Matthew 2:1–12',text:'Wise men followed the star to worship Jesus. Herod wanted to kill Him. God warned them to go home another way. The camels and trail puzzles are for our game.'},
  startMessage:'📖 Story Level · You are the wise men. Ride a camel or walk through the golden arches.',
  intro:[{text:'When they saw the star, they rejoiced with exceeding great joy.',ref:'Matthew 2:10'}],
  introStory:[
    {art:'🌟',title:'A king has been born',text:'We saw His star in the east. Where is the child born King of the Jews? Let us go to Jerusalem and ask!',retelling:'Matthew 2:1–2'},
    {art:'🐪',title:'Play as the wise men',text:'Follow the golden arches together. Matthew names three gifts. He does not say how many travelers came.',retelling:'Matthew 2:1–11'}
  ],
  tasks:[
    {id:'trail',label:'Pass through the golden arches',icon:'🐪',total:3},
    {id:'court',label:'Ask about the King in Jerusalem',icon:'👑',total:1,lockedUntil:'trail'},
    {id:'star',label:'Follow the star across the rooftops',icon:'⭐',total:3,lockedUntil:'court'},
    {id:'worship',label:'Enter the house and worship Jesus',icon:'🏠',total:1,lockedUntil:'star'},
    {id:'gifts',label:'Open the three treasures',icon:'🎁',total:3,lockedUntil:'worship'},
    {id:'road',label:'Take the other road home',icon:'🌙',total:2,lockedUntil:'gifts'}
  ],
  memoryVerse: { text: 'When they saw the star, they rejoiced with exceeding great joy.', ref: 'Matthew 2:10' },
  quiz:[
    {q:'Where did the teachers say Christ would be born?',options:['Jerusalem','Bethlehem','Rome'],answer:1,ref:'Matthew 2:4–6'},
    {q:'What did the wise men give Jesus?',options:['Gold, frankincense and myrrh','Bread and fish','Three crowns'],answer:0,ref:'Matthew 2:11'},
    {q:'Why did they take another road?',options:['They got lost','Their camels ran away','God warned them in a dream'],answer:2,ref:'Matthew 2:12'}
  ],
  ending:{message:'The wise men worshipped Jesus and went home by another road. Now Joseph would receive a warning too.',verse:{text:'When they saw the star, they rejoiced with exceeding great joy.',ref:'Matthew 2:10'}},
  music:{bpm:86,notes:[65,68,72,75,77,75,72,68,67,70,74,72,68,67,65,0],bass:[41,48,46,43]},
  terrain(x,z){return z>19?Math.sin(x*.34)*Math.sin((z-19)*.24)*.49:0;},
  groundColor(x,z){
    if(z>19)return Math.abs(x-6*Math.sin((z-20)*.18))<3?0xffd991:0xdaaa71;
    if(z>-4)return Math.abs(x)<2.6?0x9d4b66:0xd5b28c;
    if(z<-34)return Math.abs(x+10)<3?0xecc993:0x927d68;
    return Math.abs(x)<5?0xe9bb81:0x958860;
  },
  onPlay(api){
    MAGI.cast=api.storyCast([
      {name:'Wise man · Jade',robe:0x098574,scarf:0xffd078,look:{skin:0x9f6442}},
      {name:'Wise man · Ruby',robe:0xb63848,scarf:0xffe8be,look:{skin:0xc18d61}},
      {name:'Wise man · Indigo',robe:0x5856bd,scarf:0xf9b348,look:{skin:0x854831}},
      {name:'Wise man · Gold',robe:0xe59c27,scarf:0x612c58}
    ],{afterPose(m){
      const bow=MAGI.stage===8&&api.time<MAGI.bowUntil;
      if(bow){m.rotation.y=Math.PI;m.position.y-=.22;}
      m.userData.storyActor.body.rotation.x=bow?.87:0;
    },companion:(i,p)=>i===1?[Math.max(-17,Math.min(17,p.pos.x+1.6)),Math.min(68,p.pos.z+1.35)]:null});
  },
  playHint(){return MAGI.hint;},
  build(api){
    const T=THREE,M=MAGI;
    Object.assign(M,{stage:0,given:new Set(),spots:[],arches:[],chests:[],camels:[],hint:'Ride or walk through the glowing arch.'});
    const add=(mesh,x,y,z,parent)=>{mesh.position.set(x,y,z);if(parent)parent.add(mesh);else api.add(mesh);return mesh;};
    function box(x,y,z,w,h,d,color,parent){
      return add(new T.Mesh(new T.BoxGeometry(w,h,d),api.mat(color)),x,y,z,parent);
    }
    const gold=0xffc74a,clay=0xbb784e,cream=0xffdfa2,blue=0x295272;
    function light(x,y,z,r=.2){
      return add(new T.Mesh(new T.SphereGeometry(r,12,8),new T.MeshBasicMaterial({color:0xffe894})),x,y,z);
    }
    function arch(x,z,w){
      const y=api.terrain(x,z);
      for(const d of [-1,1]){
        box(x+d*w,y+1.9,z,.66,4,.7,clay);box(x+d*w,y+3.7,z,1,.35,1,gold);
        box(x+d*w,y+.45,z,1,1,1,cream);light(x+d*w,y+4.6,z);
      }
      box(x,y+4.12,z,2*w+1,.44,.84,blue);box(x,y+4.4,z,2*w+1,.12,.95,gold);
      for(let j=-2;j<=2;j++)box(x+j*w*.32,y+3.75,z,.4,.4,.18,gold).rotation.z=.785;
    }
    for(const [x,z] of [[-5,51],[6,37],[0,23]]){arch(x,z,3.7);M.arches.push([x,z]);}
    for(const x of [-6,-2,2,6]){
      M.camels.push(api.follower({kind:'camel',x,z:60,waitForRider:true,call:false,ride:true,seat:1.45,rideSpeed:1.42,mesh:api.animalMesh('camel'),
        deliverTo:{x:0,z:17,r:6},parkAt:()=>[x<0?-10:10,0,15+Math.abs(x)*.6],onDeliver(){api.toast('The camels rest outside Jerusalem.',1800);}}));
    }
    for(const side of [-1,1]){
      for(let j=0;j<8;j++){
        const x=side*(14+j%2*2),z=6-j*5,h=2.5+j%3;
        api.box({x,z,w:5,d:4.9,h,color:j%2?0xcf9d78:0xae735c});
        box(x,h+.13,z,5.25,.27,5,cream);
        for(const k of [-1,1])box(x+k*1.2,1.58,z+2.47,.64,1,.1,blue);
        light(x,1.72,z+2.56);
      }
      for(let j=0;j<5;j++){
        const x=side*(12+2*(j%2)),z=24+j*9;
        box(x,1.7,z,.39,4.7,.39,clay);
        for(let k=0;k<6;k++){
          const a=k*Math.PI/3;
          const leaf=add(new T.Mesh(new T.SphereGeometry(1,8,5),api.mat(k%2?0x398a63:0x23694d)),x+Math.cos(a),4,z+Math.sin(a));
          leaf.scale.set(1.62,.23,.59);leaf.rotation.y=-a;
        }
      }
    }
    if(M.live){
      // Optional shared slalom. The star, worship and dream never depend on speed.
      M.bells=[[-9,45],[9,30],[0,19]].map(([x,z])=>{
        const group=add(new T.Group(),x,api.terrain(x,z)+1.5,z);
        const brass=add(new T.Mesh(new T.CylinderGeometry(.24,.54,.8,12),api.mat(gold)),0,0,0,group);
        add(new T.Mesh(new T.SphereGeometry(.21,9,6),brass.material),0,-.4,0,group);
        add(new T.Mesh(new T.TorusGeometry(.24,.065,6,10),brass.material),0,.5,0,group);
        return group;
      });
      api.leaves([[-7,48],[-9,45],[-5,42],[3,39],[8,34],[9,30],[5,26],[2,21]]);
      M.rung=0;
      // A sunken ford is slow to wade through. The windblown silk above
      // each ford can be caught on camel-back or on foot with the same jump.
      M.silk=[[-1.25,41],[5,26]].map(([x,z],i)=>{
        const y=api.terrain(x,z);
        api.mud({x,z,w:9,d:3.6,groundOnly:true,oval:true});
        const ford=add(new T.Mesh(new T.SphereGeometry(1,16,6),api.mat(0x9b643d)),x,y-.1,z);
        ford.scale.set(4.5,.32,1.8);
        const scarf=add(new T.Group(),x,y+2.8,z);
        for(let j=0;j<5;j++){
          const flap=box(-.88+j*.44,Math.sin(j*1.2)*.15,0,.5,.58,.1,j===0||j===4?gold:0x1febe0,scarf);
          flap.rotation.z=Math.cos(j*1.2)*.26;
        }
        return {x,y,z,scarf};
      });
    }
    // The same crown marks the wrong road after the dream.
    for(const x of [-4.5,4.5]){
      box(x,2.25,5,.12,4.5,.12,gold);
      box(x,3.15,5,1.65,2.1,.14,0x75213b);
      box(x,2.94,5.12,1.05,.39,.1,gold);
      for(const n of [-1,0,1])box(x+n*.42,3.23,5.12,.2,n?.47:.72,.12,gold);
    }
    // Palace faces the arriving caravan. The route continues around the dais.
    box(0,.08,6,8,.14,5,clay);box(0,.17,6,4,.04,5,0x95264b);
    box(0,1.58,4.5,2.1,3,.5,gold);box(0,1.58,4.8,1.8,2.7,.28,0x75213b);
    M.king=add(api.storyPerson(0x712454,gold,1.1,{beard:true}),0,.18,5.6);
    add(api.storyPerson(blue,cream,1,{beard:true}),-3,.16,6);
    add(api.storyPerson(0x9d5637,cream,1,{beard:true}),3,.16,6);
    arch(0,4,4.8);
    // An accessible staircase in both directions, with a running shortcut.
    M.steps=[[-4,-4,1],[-1,-8,2.1],[2,-12,3.2]];
    for(const [x,z,h] of M.steps)api.box({x,z,w:4.3,d:3.9,h,color:0xdaad84});
    for(const [x,z,h] of [[5,-16,2.2],[6,-20,1.1]])api.box({x,z,w:4.4,d:4,h,color:clay});
    // A cutaway house. The family appears on entry, after the visit to Jerusalem.
    M.home=add(new T.Group(),0,0,-29);
    const H=M.home;
    box(0,2,-3.3,11,4,.46,cream,H);box(0,.04,0,10.6,.08,6.4,0x934353,H);
    box(0,.1,0,9,.04,5.5,0xd3865a,H);
    for(const s of [-1,1]){
      box(5.25*s,1.8,-.8,.4,3.6,5,clay,H);
      box(s*3,2,-3,2,1.6,.08,blue,H);box(s*3,2,-2.92,.13,1.6,.1,gold,H);
      light(s*4.8,2.5,-27);
    }
    M.family=add(new T.Group(),0,.13,-1.65,H);M.family.visible=false;
    add(api.storyPerson(0x367dbc,0xffefcc,1,{register:false}),-.6,0,0,M.family);
    add(api.storyPerson(cream,0xfff2d6,.84,{age:'child',register:false}),.56,0,.2,M.family);
    M.view=api.camZone({minX:-6,maxX:6,minZ:-32,maxZ:-23,height:6.8,back:10,yaw:0,focus:[0,1,-29],pull:.59});
    const lamp=new T.PointLight(0xffd69d,2.35,9);add(lamp,0,3.1,-28.2);
    const gifts=['Gold','Frankincense','Myrrh'];
    gifts.forEach((name,i)=>{
      const x=(i-1)*3.35,z=-27.7,c=add(new T.Group(),x,.12,z);
      box(0,.28,0,1.1,.55,.78,clay,c);box(0,.32,.4,.2,.45,.06,gold,c);
      const lid=box(0,.61,0,1.17,.16,.85,gold,c);
      const treasure=add(new T.Mesh(new T.OctahedronGeometry(.34),api.mat([gold,0xfff7ec,0xb53b34][i])),0,.9,0,c);
      treasure.visible=false;M.chests.push({name,x,z,lid,treasure});
    });
    // The star appears again as the wise men leave Herod.
    const star=M.star=add(new T.Group(),0,5,-4);
    for(let i=0;i<4;i++){
      const ray=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:i%2?gold:0xfffcc1}));
      ray.scale.set(.2,i%2?.89:1.5,.18);ray.rotation.z=i*Math.PI/4;star.add(ray);
    }
    const ring=M.ring=add(new T.Mesh(new T.TorusGeometry(1.22,.085,8,36),new T.MeshBasicMaterial({color:0xffdf63})),0,0,0);
    ring.rotation.x=Math.PI/2;
    // Returning east by the lower pass. The palace road is a gentle redirection.
    for(const x of [-10,10]){
      arch(x,-41,3.2);
      for(let i=0;i<4;i++)light(x+(i%2?1:-1),.28,-36-i*1.45,.13);
    }
    for(let j=0;j<6;j++){
      const x=-5+j*2.35,z=-46-j*2.15;
      api.box({x,z,w:3.25,d:3.05,h:1+Math.min(j,5-j)*.92,color:0xca8b59});
    }
    if(M.live){
      // Find a route through two forks. Both have a permanent, safe way
      // back. Guessing wrong never takes a life or resets the previous fork.
      M.turn=0;M.redirect=0;
      M.forks=[[-2.65,-48.15,1.92,1],[4.4,-54.6,1.92,-1]].map(([x,z,y,d])=>{
        const alt=x+5.2*d;
        api.box({x:alt,z,w:3.12,d:3.05,h:y,color:0xba815d});
        const lamp=add(new T.Group(),x,y+.13,z);
        const glow=new T.MeshBasicMaterial({color:0xffeb98});
        const moon=new T.Mesh(new T.TorusGeometry(.52,.14,6,18,Math.PI*1.54),glow);
        moon.rotation.z=Math.PI*.73;moon.position.set(0,1.45,-1.16);lamp.add(moon);
        for(const k of [-1,1])box(k*1.36,.27,-1.21,.26,.74,.32,cream,lamp);
        const banner=add(new T.Group(),alt,y,z);
        box(0,.8,-1,.14,1.6,.14,gold,banner);
        box(0,1.37,-1,1.85,1.35,.15,0x75213b,banner);
        box(0,1.15,-.85,1,.24,.12,gold,banner);
        for(const k of [-1,0,1])box(.4*k,1.33,-.85,.2,k?.38:.72,.12,gold,banner);
        lamp.visible=banner.visible=false;
        return {x,y,z,alt,lamp,moon,banner};
      });
      M.way=()=>{
        let n=M.turn;
        const point=M.forks[n];
        if(!point)return;
        if(api.near(point.alt,point.z,1.7).some(p=>p.onGround&&p.pos.y>1.6)&&M.redirect<api.time){
          api.toast('That crown belongs to Herod. Jump across to the moon!',2200);M.redirect=api.time+2.8;
        }
        if(api.near(point.x,point.z,1.85).some(p=>p.onGround&&Math.abs(p.pos.y-point.y)<.25)){
          point.moon.visible=false;M.turn++;api.bell(3+M.turn);api.puff(point.x,point.y+1,point.z,gold,8);
          if(!n)api.toast('Keep going. Take the next moon path too!',1700);
        }
      };
    }
    for(const [x,z,h] of [[12,44,1.1],[14,41,2.3],[16,38,3.5],[-8,-13,1.2],[-10,-16,2.4],[11,-50,1.2],[13,-53,2.4]])api.box({x,z,w:3,d:3,h,color:clay});
    for(const [x,z,h] of [[16,38,3.5],[-10,-16,2.4],[13,-53,2.4]])api.fragment({x,z,y:api.terrain(x,z)+h+1.2});
    function station(stage,x,z,label,go,available=()=>true){
      const it=api.interact({x,z,y:.1,r:1.85,vRange:1.8,priority:35,sceneAction:true,label,
        available:()=>M.stage===stage&&available(),can:()=>api.canEnterSection()||'Gather on foot. Hop off the camel first.',
        use(p){if(M.stage===stage&&available()&&api.canEnterSection())go(p);}});
      M.spots.push(it);
    }
    if(M.live){
      M.court=0;
      station(3,0,8,'Ask where the King was born',()=>{
        M.court=1;
        api.narrate('Jerusalem was troubled. Herod called the chief priests and scribes to ask where the Christ would be born. Ask the teacher on the left.','Matthew 2:3–4');
      },()=>M.court===0);
      station(3,-3,6,'Hear the prophecy',()=>{
        M.court=2;
        api.narrate('Bethlehem in Judea! The prophet wrote that a ruler would come from there to shepherd Israel. Herod wants a private word on the right.','Matthew 2:5–7');
        M.king.position.set(3.2,.18,3.6);
      },()=>M.court===1);
      station(3,3.2,3,'Listen to Herod in secret',()=>{
        M.stage=4;api.task('court');api.checkpoint({x:0,z:3,label:'Jerusalem'});
        api.narrate('Herod asked when the star appeared. He wanted them to report back so he too could worship. He was lying. The wise men saw the star again and rejoiced!','Matthew 2:7–10, 13');
      },()=>M.court===2);
    }else station(3,0,8,'Ask where the King was born',()=>{
      M.stage=4;api.task('court');api.checkpoint({x:0,z:10,label:'Jerusalem'});
      api.story([
        {art:'👑',title:'A troubled king',text:'Herod was troubled. He called the chief priests and scribes. Where would Christ be born?',retelling:'Matthew 2:3–4'},
        {art:'📜',title:'Bethlehem',text:'The teachers read the prophecy. From Bethlehem would come a ruler to shepherd Israel.',retelling:'Matthew 2:5–6'},
        {art:'🕯️',title:'A secret meeting',text:'Herod asked when the star appeared. He told the wise men to report back so he could worship too. He was lying.',retelling:'Matthew 2:7–8, 13'}
      ],()=>api.toast('The star is ahead! Jump onto each glowing roof.',3000));
    });
    station(7,0,-25,'Enter and worship Jesus',()=>{
      if(!api.enterSection({minX:-4.65,maxX:4.65,minZ:-29.15,maxZ:-25.5},[0,.14,-26],'The house in Bethlehem'))return;
      M.stage=8;M.bowUntil=api.time+1.65;LEVEL.sceneActionsOnly=true;M.family.visible=true;api.task('worship');
      api.story([{art:'✨',title:'The child and His mother',text:'Inside the house they saw Jesus with Mary, His mother. They fell down and worshipped Him.',retelling:'Matthew 2:11'}],()=>api.toast('Open the treasures together.',2500));
    });
    M.chests.forEach(({name,x,z,lid,treasure},i)=>station(8,x,z,'Offer '+name.toLowerCase(),()=>{
      M.given.add(i);lid.rotation.x=-1.4;lid.position.z=-.42;treasure.visible=true;
      api.task('gifts');api.sfx('page');api.toast(name,1200);
      if(M.given.size<3)return;
      M.stage=9;
      api.story([{art:'🌙',title:'A warning in a dream',text:'God warned the wise men not to return to Herod. They went home by another road.',retelling:'Matthew 2:12'},
        {art:'🧭',title:'Which road?',text:'For our game, the purple banners mark Herod’s court. Follow the moons through the hills instead.'}],()=>{
        api.enterSection(null,[0,0,-35],'Another road');LEVEL.sceneActionsOnly=false;
      });
    },()=>!M.given.has(i)));
    box(10,3,-40.5,1.65,2.1,.14,0x75213b);box(10,2.79,-40.38,1.05,.39,.1,gold);
    for(const n of [-1,0,1])box(10+n*.42,3.08,-40.38,.2,n?.47:.72,.12,gold);
    M.target=()=>{
      if(M.stage<3){const [x,z]=M.arches[M.stage];return [x,api.terrain(x,z),z];}
      if(M.stage===3)return M.court===1?[-3,0,6]:M.court===2?[3.2,0,3]:[0,0,8];
      if(M.stage<7){const [x,z,y]=M.steps[M.stage-4];return [x,y,z];}
      if(M.stage===7)return [0,0,-25];
      if(M.stage===8){const c=M.chests.find((_,i)=>!M.given.has(i));return [c.x,.15,c.z];}
      if(M.stage===9)return [-10,0,-41];
      if(M.stage===10){
        const fork=M.forks?.[M.turn];
        if(fork)return [fork.x,fork.y,fork.z];
        return [6.75,1,-56.75];
      }
      return null;
    };
  },
  objective(){const t=MAGI.target();return t&&[t[0],t[1]+1.3,t[2]];},
  update(api,dt){
    const M=MAGI,s=M.stage;
    if(s===10)M.way?.();
    for(const a of M.forks||[])a.lamp.visible=a.banner.visible=s===9||s===10;
    const t=M.target();
    const priorHint=M.hint;
    if(M.bells&&s<=3){
      for(const a of M.silk){
        if(!a.scarf.visible)continue;
        a.scarf.position.y=a.y+2.83+.23*Math.sin(api.time*3);
        a.scarf.rotation.y=.34*Math.sin(api.time*2);
        const p=api.near(a.x,a.z,1.85).find(p=>!p.onGround&&p.pos.y>a.y+.85);
        if(!p)continue;
        a.scarf.visible=false;api.bell(6);api.servant(p,2);api.puff(a.x,a.y+2.5,a.z,0x4de8c9,6);
        if(M.silk.every(a=>!a.scarf.visible)){
          api.teamDiscovery('magi-silk','Wind riders');api.toast('Both silks! Wind riders.',1800);
        }else api.toast('Wind riders · Jump for the other silk!',1800);
      }
      for(const bell of M.bells){
        if(!bell.visible)continue;
        const p=api.near(bell.position.x,bell.position.z,2)[0];
        if(!p)continue;
        bell.visible=false;M.rung++;api.sfx('coin');
        api.puff(bell.position.x,1.6,bell.position.z,0xffdd71,7);
        if(M.rung===3){
          api.activePlayers().forEach(q=>api.servant(q,4));
          api.toast('Caravan bells · All three! A bonus for everyone.',2500);
        }else api.toast('Caravan bells · '+M.rung+'/3',1400);
      }
    }
    M.star.visible=s>=4&&s<=8;M.ring.visible=!!t;
    if(!t)return;
    const [x,y,z]=t;
    M.ring.position.set(x,y+.18,z);
    M.star.position.set(s>=7?0:x,(s>=7?5.6:y+3.5)+.18*Math.sin(api.time*2),s>=7?-30:z);
    const near=api.activePlayers().some(p=>Math.hypot(p.pos.x-x,p.pos.z-z)<(s<3?3.35:1.73)&&
      (s<3||(p.onGround&&Math.abs(p.pos.y-y)<.48)));
    if(s===9&&api.near(10,-41,3).length&&!(M.redirect>api.time)){
      M.redirect=api.time+4;api.toast('That road goes to Herod. Try the other arch!',2800);
    }
    if(near&&(s<3||s>=4&&s<7||s===9||(s===10&&(!M.forks||M.turn===2)))){
      M.stage++;api.task(s<3?'trail':s<7?'star':'road');api.sfx('page');SQ.state.objectiveTimer=0;
      if(s===6)api.checkpoint({x:6,z:-23,label:'Bethlehem'});
      if(s===10){M.cast?.end();M.ring.visible=false;api.toast('Your travelers are back. Jump onto the Bible together!',3200);}
    }
    M.hint=M.stage<3?'Ride or walk through the glowing arch.':M.stage===3?'Meet Herod on foot.':M.stage<7?'Jump onto the glowing roof.':M.stage===7?'Go into the house under the star.':M.stage===8?'Open each treasure.':M.stage===9?'Avoid the purple banner. Take the left pass.':M.stage===10?'Climb the pass to the golden circle.':'';
    if(M.live&&M.stage<3)M.hint='Through the arches! Jump for blue silk over the mud.';
    if(M.live&&M.stage===3&&M.court)M.hint=M.court===1?'Ask the teacher on the left.':'Meet Herod behind the purple banner on the right.';
    if(M.live&&M.stage===10&&M.turn<2)M.hint='Jump to the moons. Avoid Herod’s crowns. '+M.turn+'/2';
    if(priorHint!==M.hint)api.refreshHUD();
  },
  finale:{message:'Jump onto a Bible page at the end of the pass.',beacon:[7,2,-61],inZone:p=>Math.hypot(p.pos.x-7,p.pos.z+61)<5}
};

MAGI.live=!!window.SQJourney&&!LEVEL.excursion;
