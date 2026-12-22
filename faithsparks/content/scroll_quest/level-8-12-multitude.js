// Save IDs remain stable. The original Tree of Life still has the key 8-9.
const LEVEL = {
  id: '8-12',
  world: 'World 8-11',
  title: 'From Every Nation',
  bibleConnection: { passage: 'Revelation 6–7', text: 'John saw people from every nation standing before God and the Lamb. They came through terrible suffering. They held palm branches and praised God for saving them.' },
  time: 'day', trails: true, leafIcon: '⭐', leafShape: 'star', leafColor: 0xffcf55,
  spawn: [0,48], bounds: {minX:-20,maxX:20,minZ:-45,maxZ:53},
  startMessage: 'Follow the palms and listen. Who are the people in white?',
  intro: [{ text: 'And cried with a loud voice, saying, Salvation to our God which sitteth upon the throne, and unto the Lamb.', ref: 'Revelation 7:10' }],
  introStory: [
    { title: 'In our game', text: 'Jump on the gold stones to turn the channels. Listen by the palms. The streams remind us of the living waters in John’s vision.' }
  ],
  tasks: [
    { id: 'water', icon: '💧', label: 'Fill three palm gardens', total: 3 }
  ],
  memoryVerse: { text: 'And cried with a loud voice, saying, Salvation to our God which sitteth upon the throne, and unto the Lamb.', ref: 'Revelation 7:10' },
  ending: {
    verse: { text: 'For the Lamb which is in the midst of the throne shall feed them, and shall lead them unto living fountains of waters: and God shall wipe away all tears from their eyes.', ref: 'Revelation 7:17' },
    message: 'They praised God and the Lamb for saving them. They would never again suffer hunger or thirst.'
  },
  quiz: [
    { q: 'Who stood before the throne?', ref: 'Revelation 7:9', options: ['People from every nation', 'Only sailors', 'Only kings'], answer: 0, explain: 'No one could count the crowd.' },
    { q: 'What did they hold?', ref: 'Revelation 7:9', options: ['Swords', 'Palm branches', 'Coins'], answer: 1, explain: 'They wore white robes and held palms.' },
    { q: 'Who leads them to living water?', ref: 'Revelation 7:17', options: ['A gardener', 'John', 'The Lamb'], answer: 2, explain: 'God wipes away their tears.' }
  ],
  music: { bpm: 108, notes: [60, 64, 67, 72, 76, 72, 67, 64, 65, 69, 72, 77, 76, 72, 69, 67], bass: [36, 43, 52, 43, 41, 48, 52, 45] },
  terrain(){return 0;},
  groundColor(x,z){return Math.abs(x-2*Math.sin(z*.16))<3.5?0xe1c998:0x64a980;},
  build(api){
    const court=api.visionCourt(0xd3bb85,0x479766,1);
    const {bar,disk,sign,gold,step}=court;
    // The loose stone follows the first eligible leaf. Keep its sign beside the path.
    const trail=[[-9,43]],blue=0x44d9fc;
    LEVEL.gardens=[34,6,-22].map((z,i)=>{
      const dir=i%2?-1:1, garden={z,full:false};
      bar(-6*dir,.055,z,7,.1,.48,blue);
      const stream=bar(0,.06,z,5,.1,.48,0x947348);
      const pool=disk(7*dir,.06,z,2.4,.1,0xc8a771);
      for(const a of [-1,1]){
        if(!LEVEL.liveOpening)api.tree(7*dir+2*a,z-3,1.1,0x42805e);
        const person=api.person(0xfffaf2,0xece2cc,.95,{beard:a===1});
        person.position.set(7*dir+a,0,z-2);api.add(person);
        bar(7*dir+a*1.6,1.65,z-2,.07,2,.07,0x558e46);
        for(let k=-2;k<=2;k++)bar(7*dir+a*1.6+k*.17,2.6,z-2,.2,1.1,.12,0x76ad46).rotation.z=-k*.32;
      }
      if(window.SQJourney){
        const lines=[
          ['The multitude','People from every nation, tribe, people and language stood before the throne and the Lamb. They wore white and carried palm branches.'],
          ['The elder’s question','An elder asked who they were. John answered that the elder knew. These people had come out of great tribulation. Their robes were washed white in the blood of the Lamb.'],
          ['The Lamb will shepherd them','They will never hunger or thirst again. The Lamb will lead them to living water. God will wipe away every tear.']
        ];
        const [title,text]=lines[i];sign(0,3,z-3,title,i===1?'Answer the elder':'Follow the palms');
        garden.x=7*dir;
        // The model stream illustrates the promise. The game cannot change the vision.
        garden.stones=[[-3,3],[0,3],[3,3]].slice(0,i+1).map(([u,d],j)=>{
          const x=(u+1.5*(2-i))*dir,v=z+d+(j===1&&i===2?2:0),h=.9+j*.95;
          step(x,v,h,2.6,2.6);
          const top=disk(x,h+.04,v,1.14,.08,gold);
          const gate=bar(x,.2,z,2.9,.2,.45,0x774921);
          gate.rotation.y=Math.PI/2;
          return {x,z:v,h,gate,top,open:false};
        });
        api.interact({x:garden.x,z,r:2.65,priority:4,label:i===1?'Answer the elder':'Listen · '+title,
          available:()=>!garden.full&&api.taskCount('water')===i&&garden.stones.every(s=>s.open),
          use(){if(garden.full)return;garden.full=true;pool.material=stream.material=api.mat(blue);
            api.task('water');
            if(LEVEL.liveOpening){
              const pages=[{scene:['palms','elder','water'][i],title,text,retelling:['Revelation 7:9–12','Revelation 7:13–14','Revelation 7:15–17'][i]}];
              if(i===1){
                pages[0].text='An elder asked who the people in white were and where they had come from. John answered, “Sir, thou knowest.”';
                pages.push({scene:'robes',title:'Their robes were white',text:'They came out of great tribulation. They washed their robes and made them white in the blood of the Lamb.',retelling:'Revelation 7:14'});
              }
              api.story(pages,()=>{
                if(i===0)api.narrate('They cried out that salvation belonged to God and to the Lamb. Angels, elders and the four living creatures worshiped God.','Revelation 7:10–12');
                if(i===1)LEVEL.shepherd.visible=true;
                if(i===2)api.narrate('The Lamb will lead them to living fountains of water. God will wipe away every tear.','Revelation 7:17');
              });
            }else api.story([{art:'🌿',title,text}]);}});
        trail.push([garden.x,z]);return garden;
      }
      sign(0,3,z-3,'Turn the channels','Blue must reach the palms');
      for(let k=0;k<7;k++)trail.push([dir*(k-3),z+12-k*4]);
      garden.wheels=[-1,1].map((a,j)=>{
        const x=dir*a*2.5;
        disk(x,.11,z,1.56,.18,gold);
        const pipe=bar(x,.23,z,3,.14,.5,blue);
        pipe.rotation.y=Math.PI/2;
        const wheel={x,z,pipe};
        api.interact({x,y:0,z,r:2,label:'Turn water channel',available:()=>!garden.full,
          use(){
            pipe.rotation.y=pipe.rotation.y?0:Math.PI/2;
            const [left,right]=garden.wheels;
            stream.material=left.pipe.rotation.y?garden.dry:pipe.material;
            garden.full=!left.pipe.rotation.y&&!right.pipe.rotation.y;
            api.bell(garden.full?6:j+1);
            if(garden.full){pool.material=pipe.material;api.task('water');api.toast('The stream reaches the palms!',1800);}
          }});
        return wheel;
      });
      garden.dry=stream.material;
      return garden;
    });
    api.leaves(trail);
    if(LEVEL.liveOpening)buildMultitude(api,court);
  },
  update(api){
    if(!window.SQJourney)return;
    if(LEVEL.liveOpening)moveMultitude(api);
    const g=LEVEL.gardens.find(v=>!v.full);
    if(!g)return;
    for(const s of g.stones){
      if(s.open||!api.activePlayers().some(p=>p.onGround&&Math.abs(p.pos.y-s.h)<.2&&Math.hypot(p.pos.x-s.x,p.pos.z-s.z)<1.45))continue;
      s.open=true;s.gate.rotation.y=0;
      s.gate.material=s.top.material=api.mat(0x44d9fc);
      api.bell(2+g.stones.indexOf(s));api.puff(s.x,s.h+.2,s.z,0x44d9fc,10);
    }
  },
  playHint(){
    const g=LEVEL.gardens?.find(v=>!v.full);
    if(!g?.stones)return 'Cross the stream and jump onto the Bible.';
    if(LEVEL.liveOpening&&!LEVEL.passed)return 'Watch from the ridge · Jump across the cracks';
    if(LEVEL.liveOpening&&g===LEVEL.gardens[1]&&g.stones.every(s=>s.open))return 'Action · Answer the elder as John';
    return g.stones.some(s=>!s.open)?'Jump on each gold stone to turn the channels.':'Action beside the people in white.';
  },
  objective(){if(window.SQJourney){const g=LEVEL.gardens.find(v=>!v.full);
    const s=g?.stones.find(s=>!s.open);return s?[s.x,s.h+1,s.z]:g?[g.x,1,g.z]:null;}const w=LEVEL.gardens.find(g=>!g.full)?.wheels.find(w=>w.pipe.rotation.y);return w?[w.x,1,w.z]:null;},

  finale: {
    beacon:[0,2,-38],
    message:'Jump onto any Bible page for the reading. Your first landing counts.',
    inZone(p){return Math.hypot(p.pos.x,p.pos.z+38)<5.8;},
    onStart(){LEVEL.cast?.end();},
    onUpdate(api,t){
      if(t>.4&&!this.read){
        this.read=true;
        api.story([
          { title: 'What did they come through?', text: 'An elder told John that these people came out of great tribulation. They had suffered terribly. Their robes were made white in the blood of the Lamb.' },
          { title: 'No more hunger', text: 'They praised God and the Lamb for saving them. They would never again suffer hunger or thirst.' },
          { text: 'For the Lamb which is in the midst of the throne shall feed them, and shall lead them unto living fountains of waters: and God shall wipe away all tears from their eyes.', ref: 'Revelation 7:17' }
        ].slice(window.SQJourney?2:0),()=>{this.returned=api.time;});
      }
      return this.returned!==undefined&&api.time-this.returned>1.5;
    }
  }
};


if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  const l=LEVEL;
  l.liveOpening=true;l.props=false;l.spawn=[0,95];l.bounds.maxZ=102;
  l.startMessage='';
  l.onPlay=api=>{
    l.cast=api.visionReaders();
    api.story([{scene:'riders',title:'As the Lamb opened the seals',text:'John saw four horses. The rider on white rode out to conquer. The rider on red took peace away. The rider on black held scales. Death rode a pale horse, and Hell followed.',retelling:'Revelation 6:1–8'}],()=>{
      api.narrate('A voice named high prices for wheat and barley. People died by sword, hunger, death and wild beasts. In our game, follow the ridge to see what John saw next.','Revelation 6:5–8');
    });
  };
  l.readingShot=(api,p)=>({
    riders:[1.29,1.63,94.8,12.45,.23,2.64],palms:[6.4,1.44,30.84,10,.35,.36],
    elder:[-7.17,1.22,5.9,5.91,.32,.38],robes:[-6.64,1.65,3.87,9.16,.27,-.46],
    water:[7.01,1.1,-22.23,6.22,.26,-.23]
  })[p.scene];
  l.animateReading=(api,p,t)=>{
    if(p.scene==='riders')api.readingPose(l.cast.actors[0].mesh,{place:[-5.4,92.48,1.14],expression:'wonder'});
    if(p.scene==='riders')l.horses.forEach(({group,pace},i)=>{
      group.position.set(4.71-i*2.38,0,96.5-i*.98-Math.min(t,2.7)*.49);
      group.rotation.y=2.42;pace(t+i);
    });
    if(p.scene==='elder'){
      api.readingPose(l.elder,{place:[-7.91,5.42,1.16],talking:t<1.8,grip:[[-.52,1.42,.26],[.47,1,.29]]});
      api.readingPose(l.cast.actors[0].mesh,{place:[-6.41,6.37,-1.84],talking:t>=1.8});
    }
    if(p.scene==='water')l.shepherd.position.set(7.16,.2,-21.91);
  };
}
function buildMultitude(api,{bar,disk,star,gold}){
  const T=api.THREE,l=LEVEL;
  l.horses=[
    [[0xfff8de,0xd4c4ad,0xf9f6e9],0xebe8d6,0xf9c857],
    [[0xb54125,0x853223,0x6c2825],0x872f22,0xf27943],
    [[0x222233,0x2b2a34,0x141321],0x343345,0xa09ba7],
    [[0xc3c7a1,0x8d9077,0x9d9d7f],0x71806a,0x595b56]
  ].map(([c,r,s],i)=>{
    const a=api.visionRider(c,r,s);
    api.add(a.group);
    const prop=(shape,x,y,z,color)=>{
      const m=new T.Mesh(shape,api.mat(color));
      a.rider.add(m);m.position.set(x,y,z);return m;
    };
    if(i===0){
      prop(new T.CylinderGeometry(.47,.39,.24,12),0,1.78,.01,gold);
      prop(new T.TorusGeometry(.6,.052,6,14,Math.PI),.61,1.03,.52,0x99613b).rotation.z=1.57;
    }
    if(i===1){
      prop(new T.BoxGeometry(.14,1.33,.12),-.56,1.38,.54,0xd6e3ed).rotation.z=.13;
      prop(new T.BoxGeometry(.46,.1,.16),-.52,.96,.54,gold);
    }
    if(i===2){
      prop(new T.BoxGeometry(.96,.066,.066),.72,1.26,.66,gold);
      for(const d of [-1,1]){
        prop(new T.CylinderGeometry(.022,.022,.45,6),.72+d*.42,1.04,.66,gold);
        prop(new T.CylinderGeometry(.19,.08,.13,8),.72+d*.42,.81,.66,gold);
      }
    }
    return a;
  });
  // The viewpoint is above, not a fight with the riders. Either bank
  // remains walkable after a miss. Cracks are a jumping challenge only.
  const rocks=[[-1.6,90.2],[1.6,86.7],[4.2,83.1],[1.3,79.8],[-2.9,78.21],[-5.2,74.39],[-2.07,70.92],[2.22,69.8],[4.83,65.7],[.51,64.42],[-2.34,60.88],[.76,57.55],[3.12,53.91],[.39,50.21],[-3.14,47.5],[.39,44.82]];
  l.ridge=rocks.map(([x,z],i)=>{
    const h=[1,1.81,2.74,3.41,2.62,1.72,1.14,2.22,2.98,2.13,1.31,2.35,3.25,2.51,1.62,.91][i];
    const pad=api.box({x,z,w:2.94,d:2.86,h:i%3===2?.57:h,y:i%3===2?h-.57:0,tex:'stone',
      color:i<5?0x9a8263:i<10?0x795967:0x856e5b,house:false});
    if(i%3===2)disk(x,(h-.57)*.5,z,1.04,h-.57,0x66566b);
    const stone=star(x,h+.92,z,.22,0xffdf8c);
    return {x,z,h,pad,stone};
  });
  for(let i=0;i<4;i++){
    const z=65.36-4.1*i;
    api.mud({x:0,z,w:11.4,d:1.14,groundOnly:true});
    bar(0,.041,z,11.32,.07,.68,0x533e38).rotation.y=.046*(i%2?1:-1);
  }
  bar(-8.22,.93,70,3,1.86,2.43,0xd9c8a7);bar(-8.22,1.95,70,3.49,.24,2.83,gold);
  for(const x of [-9.24,-8.1,-7.04])bar(x,.71,71.31,.97,1.4,.18,0xfffdf3);
  // Two carved panels picture the dark sun and blood-red moon. Both
  // belong to the sixth seal. Neither is a collectible or a hazard.
  for(const d of [-1,1]){
    const x=d*7.06;
    for(const a of [-1,1])bar(x+a*1.98,2.65,49.6,.26,5.3,.32,0x91724b);
    bar(x,3.57,49.6,3.95,3.53,.24,0x293450);
    bar(x,5.41,49.6,4.76,.21,.47,gold);
    disk(x,3.57,49.78,1.38,.15,d<0?0xecad56:0x924f54).rotation.x=1.57;
    disk(x,3.57,49.91,1.19,.19,d<0?0x171522:0xb8432e).rotation.x=1.57;
    if(d<0)for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      bar(x+1.59*Math.sin(a),3.57+1.59*Math.cos(a),49.79,.07,.27,.12,gold).rotation.z=-a;
    }
  }
  l.elder=api.storyPerson(0xfff6db,0xe8b855,1.03,{age:'elder',beard:true,register:false});
  l.elder.position.set(-7.91,0,5.42);l.elder.rotation.y=1.1;api.add(l.elder);
  l.shepherd=api.animalMesh('lamb');l.shepherd.visible=false;api.add(l.shepherd);
  l.shepherd.scale.multiplyScalar(1.6);
  l.palms=[];
  for(const [i,g] of l.gardens.entries()){
    const rows=i===0?3:2;
    for(let k=0;k<rows;k++)for(let j=0;j<5;j++){
      const x=g.x+Math.sign(g.x)*2.14+1.59*(j-2)+.32*(k%2),z=g.z-4-k*1.83;
      const m=api.crowdPerson(i*9+k*5+j,0xfffdf6,[0xfdf8dc,0xfdfcf7,0xf0e7de][(j+k)%3],.92);
      m.position.set(x,0,z);m.rotation.y=-.21*(j-2);api.add(m);
      if(j%2===0){
        const plant=new T.Group();api.add(plant);plant.position.set(x-.46,1.03,z+.19);
        plant.add(bar(0,.59,0,.047,1.32,.047,0x708846));
        for(let f=-2;f<=2;f++){
          const leaf=bar(f*.115,1.27-.049*Math.abs(f),0,.144,.97,.066,0x568e4a);leaf.rotation.z=-f*.36;plant.add(leaf);
        }
        l.palms.push(plant);
      }
    }
  }
  const bends=[[[3.12,31],[-.46,28.38],[-4.56,26.18],[-.69,23.7],[3.14,21.12],[.24,17.58],[-2.94,14.38],[-.21,10.83]],
    [[-3.77,2.24],[-.02,-.09],[4.12,-2.11],[.92,-5.31],[-3.17,-6.79],[-.1,-9.46],[3.13,-11.67],[-.59,-14.51]],
    [[3.05,-24.77],[.39,-28.29],[-3.47,-30.04],[-.31,-33.63],[3.36,-36.11],[.26,-38.83]]];
  l.channels=bends.map((points,i)=>points.map(([x,z],j)=>{
    const h=[.82,1.61,2.45,1.92,2.79,2.14,1.43,.82][j];
    const pad=api.box({x,z,w:2.78,h:.34,d:2.58,y:h-.34,color:0x4493a3,house:false});
    const top=disk(x,h+.021,z,.81,.042,0x79e7ed);
    return {x,z,h,pad,top};
  }));
}
function moveMultitude(api){
  const l=LEVEL,ps=api.activePlayers();
  if(!ps.length)return;
  const z=Math.min(...ps.map(p=>p.pos.z));
  const on=b=>ps.some(p=>p.onGround&&p.standingOn===b.pad.platform);
  for(const [j,r] of l.horses.entries()){
    const t=(92-5.32*j-z)/13;
    r.group.visible=t>-.39&&t<1.51;
    if(!r.group.visible)continue;
    const d=j%2?1:-1;
    r.group.position.set(d*(7.81+Math.sin(t*2)*1.49),0,78.5-5.32*j+t*11.53);r.group.rotation.y=-d*.21;
    r.pace(api.time+j);
  }
  if(z<75&&!l.cry){
    l.cry=true;
    api.narrate('At the fifth seal, John saw those killed for God’s word beneath the altar. How long before justice? Each received a white robe and was told to rest a little longer.','Revelation 6:9–11');
  }
  if(z<60&&!l.shaking){
    l.shaking=true;
    api.narrate('At the sixth seal came a great earthquake. The sun turned black, the moon red as blood. People hid in terror. Who could stand?','Revelation 6:12–17');
  }
  if(z<46&&!l.passed){
    l.passed=true;api.narrate('Four angels held back the winds. John heard the number sealed from the tribes of Israel. Then he saw a crowd no one could count!','Revelation 7:1–9');
  }
  if(!SQ.state.gentleMotion)for(const [j,a] of l.palms.entries())a.rotation.z=.22*Math.sin(api.time*1.87+j*1.43);
  const count=api.taskCount('water');
  if(l.shepherd.visible){
    const f=Math.max(0,Math.min(1,(4.5-z)/22.17));
    l.shepherd.position.set(-6.11+f*13.23+Math.sin(f*Math.PI*3)*2.86,.14,2-f*24);
    l.shepherd.rotation.y=f>=1?-.34:Math.atan2(13.23+27*Math.cos(f*Math.PI*3),-24);
  }
  for(const [i,route] of [l.ridge,...l.channels].entries()){
    if(i>count)continue;
    for(const b of route)if(!b.hit&&on(b)){
      b.hit=true;api.bell(2);api.puff(b.x,b.h,b.z,0xaffffa,3);
      if(b.top)b.top.material=api.mat(0xe3ff9c);
      if(b.stone)b.stone.visible=false;
      if(route.every(v=>v.hit))api.teamDiscovery('witness'+i,['Over the ridge','Palm path','Across the stream','Fountain steps'][i]);
    }
  }
}
