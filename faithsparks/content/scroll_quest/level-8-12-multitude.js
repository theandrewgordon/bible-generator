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
    const {bar,disk,sign,gold,step}=api.visionCourt(0xd3bb85,0x479766,1);
    // The loose stone follows the first eligible leaf. Keep its sign beside the path.
    const trail=[[-9,43]],blue=0x44d9fc;
    LEVEL.gardens=[34,6,-22].map((z,i)=>{
      const dir=i%2?-1:1, garden={z,full:false};
      bar(-6*dir,.055,z,7,.1,.48,blue);
      const stream=bar(0,.06,z,5,.1,.48,0x947348);
      const pool=disk(7*dir,.06,z,2.4,.1,0xc8a771);
      for(const a of [-1,1]){
        api.tree(7*dir+2*a,z-3,1.1,0x42805e);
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
        const [title,text]=lines[i];sign(0,3,z-3,title,'Jump on the gold stones');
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
            api.task('water');api.story([{art:'🌿',title,text}]);}});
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
  },
  update(api){
    if(!window.SQJourney)return;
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
    if(!g?.stones)return '';
    return g.stones.some(s=>!s.open)?'Jump on each gold stone to turn the channels.':'Action beside the people in white.';
  },
  objective(){if(window.SQJourney){const g=LEVEL.gardens.find(v=>!v.full);
    const s=g?.stones.find(s=>!s.open);return s?[s.x,s.h+1,s.z]:g?[g.x,1,g.z]:null;}const w=LEVEL.gardens.find(g=>!g.full)?.wheels.find(w=>w.pipe.rotation.y);return w?[w.x,1,w.z]:null;},

  finale: {
    beacon:[0,2,-38],
    message:'Jump onto any Bible page for the reading. Your first landing counts.',
    inZone(p){return Math.hypot(p.pos.x,p.pos.z+38)<5.8;},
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
