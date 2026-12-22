// Save IDs remain stable. The original Tree of Life still has the key 8-9.
const LEVEL = {
  id: '8-10',
  world: 'World 8-9',
  title: 'The Seven Lampstands',
  bibleConnection: { passage: 'Revelation 1–3', text: 'Jesus told John to write to seven real churches. The lampstands represent those churches. Jesus knew their suffering and called them to repent and trust Him.' },
  time: 'sunset', trails: true, leafIcon: '⭐', leafShape: 'star', leafColor: 0xffcf55,
  spawn: [0,48], bounds: {minX:-20,maxX:20,minZ:-45,maxZ:53},
  startMessage: 'Stand beside each lampstand and write the message for its church.',
  intro: [{ text: 'I am he that liveth, and was dead; and, behold, I am alive for evermore, Amen; and have the keys of hell and of death.', ref: 'Revelation 1:18' }],
  introStory: [
    { title: 'In our game', text: 'Walk the island trail. Light seven model lamps to read a message at each stop.' }
  ],
  tasks: [
    { id: 'lamps', icon: '🕯️', label: 'Light the seven model lamps', total: 7 }
  ],
  memoryVerse: { text: 'I am he that liveth, and was dead; and, behold, I am alive for evermore, Amen; and have the keys of hell and of death.', ref: 'Revelation 1:18' },
  ending: {
    verse: { text: 'He that hath an ear, let him hear what the Spirit saith unto the churches.', ref: 'Revelation 3:22' },
    message: 'Jesus had died and was alive forever. He called His churches to listen, turn from sin and remain faithful even when it hurt.'
  },
  quiz: [
    { q: 'Where was John?', ref: 'Revelation 1:9', options: ['Patmos', 'Rome', 'Bethlehem'], answer: 0, explain: 'John was on the island of Patmos because of his witness to Jesus.' },
    { q: 'What did the seven lampstands mean?', ref: 'Revelation 1:20', options: ['Seven kings', 'Seven churches', 'Seven ships'], answer: 1, explain: 'Jesus explained the picture to John.' },
    { q: 'Who had died and was alive for ever?', ref: 'Revelation 1:18', options: ['John', 'Paul', 'Jesus'], answer: 2, explain: 'The risen Jesus told John not to be afraid.' }
  ],
  music: { bpm: 84, notes: [62, 65, 69, 72, 69, 65, 67, 69, 62, 65, 69, 74, 72, 69, 65, 62], bass: [38, 45, 45, 43, 38, 45, 48, 41] },
  terrain(){return 0;},
  groundColor(x,z){return Math.abs(x-2*Math.sin(z*.16))<3.5?0xe0c28c:Math.abs(x)>8?0x8c8176:0xafa07d;},
  build(api){
    const court=api.visionCourt(0xdac6a2,0x457e90,1);
    const {gold,disk,step,sign,star}=court;
    const live=LEVEL.liveOpening;
    const john=api.storyPerson(0x426992,0xffefda,1,{age:'elder',beard:true});
    john.position.set(-3,0,45);api.add(john);LEVEL.john=john;
    const trail=[];
    LEVEL.stops=[
      ['Ephesus','2:4–5','They had left their first love. Jesus told them to repent and do what they did at first.'],
      ['Smyrna','2:9–10','Jesus knew their suffering. Even if they had to die, He called them to be faithful.'],
      ['Pergamos','2:13–16','They held on to Jesus’ name, but some followed false teaching. Jesus told them to repent.'],
      ['Thyatira','2:19–20','Jesus knew their love and service. He warned them about a teacher who led people into sin.'],
      ['Sardis','3:1–3','They seemed alive, but Jesus said they were dead. He called them to wake up and repent.'],
      ['Philadelphia','3:8–11','They had little strength, yet kept His word. Jesus told them to hold on.'],
      ['Laodicea','3:16–19','They thought they needed nothing. Jesus corrects those He loves. He told them to repent.']
    ].map(([name,ref,text],i)=>{
      const x=i%2?5:-5,z=39-i*11;
      // Approach each letter by a different route up the island terraces.
      const route=window.SQJourney&&!LEVEL.excursion?[
        [],[[2,4]],[[1,5],[-2,3]],[[0,4],[3,4]],
        [[3,5],[0,4],[-3,4]],[[-2,6],[1,5],[4,4]],
        [[4,6],[1,5],[-2,4],[-5,4]]
      ][i]:[];
      const landings=route.map(([u,d],j)=>{
        const h=(j+1)*1.05;
        const pad=step(u,z+d,h,2.95,2.88);
        const mark=disk(u,h+.035,z+d,.68,.06,i===2?0xfff8ee:gold);
        return {x:u,y:h,z:z+d,pad,mark};
      });
      const y=(route.length+1)*1.05;
      const top=step(x,z,y,5,4);disk(x,y+1,z-1,.16,2,gold);
      for(const h of [.15,1.95])disk(x,y+h,z-1,.62,.25,gold);
      const flame=star(x,y+2.65,z-1,.5,0xffb423);flame.visible=false;
      sign(x,y+3.9,z-1,name,'Revelation '+ref);
      trail.push([x*.4,z+3],[x,z,2],[x*.4,z-3]);
      // Each letter leaves its own illustration beside the written page.
      const emblem=new api.THREE.Group();
      emblem.position.set(x+Math.sign(x)*1.55,y+.2,z-.9);
      const shape=(geo,c,u,v,w=0)=>{
        const m=new api.THREE.Mesh(geo,api.mat(c));m.position.set(u,v,w);emblem.add(m);return m;
      };
      const tile=(u,v,width,height,c,w=0)=>shape(new api.THREE.BoxGeometry(width,height,.16),c,u,v,w);
      const white=0xfff8de,wood=0x82452b;
      const symbols=[
        ['Tree of life','2:7',()=>{
          tile(0,.76,.19,1.45,wood);
          for(let j=-1;j<=1;j++){
            shape(new api.THREE.SphereGeometry(.48,10,8),0x65a55c,j*.38,1.66-j*j*.24);
            shape(new api.THREE.SphereGeometry(.14,8,6),0xd85739,j*.4,1.6-j*j*.28,.45);
          }
        }],
        ['Crown of life','2:10',()=>{
          shape(new api.THREE.CylinderGeometry(.74,.59,.43,14),gold,0,.86);
          for(let j=0;j<7;j++)shape(new api.THREE.ConeGeometry(.19,.47,6),gold,.59*Math.sin(j*.898),1.27,.59*Math.cos(j*.898));
        }],
        ['White stone','2:17',()=>shape(new api.THREE.DodecahedronGeometry(.79,1),white,0,1).scale.set(1,.8,.45)],
        ['Morning star','2:28',()=>{for(let j=0;j<4;j++)tile(0,1.2,.17,1.75,gold).rotation.z=j*Math.PI/4;}],
        ['White clothes','3:5',()=>{
          tile(0,.87,.94,1.41,white);for(const d of [-1,1])tile(.62*d,1.16,.35,.92,white).rotation.z=d*.55;
          tile(0,.91,.97,.13,gold,.12);
        }],
        ['Open door','3:8',()=>{
          for(const d of [-1,1])tile(.65*d,.93,.19,1.86,wood);
          tile(0,1.89,1.52,.19,wood);tile(-.81,.9,1.08,1.76,0xba7641,.5).rotation.y=1.03;
        }],
        ['Lukewarm water','3:16',()=>{
          shape(new api.THREE.CylinderGeometry(.62,.36,1.1,14),0xb15f39,0,.69);
          shape(new api.THREE.CylinderGeometry(.54,.54,.06,14),0x4aa7be,0,1.25);
        }]
      ];
      if(window.SQJourney){symbols[i][2]();emblem.visible=false;api.add(emblem);}
      const lamp={x,y,z,flame,emblem,route,top,landings,name,ref,text,i,progress:0};

      lamp.write=()=>{
        if(flame.visible)return;
        flame.visible=true;
        if(live){
          emblem.visible=true;
          const page=new api.THREE.Mesh(new api.THREE.BoxGeometry(1.25,.07,1.66),api.mat(0xffedbc));
          page.position.set(x,y+.12,z+.82);page.rotation.x=.29;api.add(page);
          for(let k=-2;k<=2;k++){
            const ink=new api.THREE.Mesh(new api.THREE.BoxGeometry(.95,.025,.04),api.mat(0x6c4322));
            ink.position.set(0,.045,k*.21);page.add(ink);
          }
        }
        api.task('lamps');api.bell(i);
        if(live){
          api.puff(x,y+2,z-1,gold,9);
          if(i===0)api.narrate('Jesus promised the tree of life to those who overcome.','Ephesus · Revelation 2:7');
          else api.narrate(text,name+' · Revelation '+ref);
        }else api.story([{title:name+' · Revelation '+ref,text}]);
      };
      if(!live||i===0||i===4||i===6)api.interact({x,y,z,r:2.25,vRange:.6,priority:9,
        label:live?['Begin the first letter','','','','Sound the wake-up call','','Knock at the door'][i]:'Light lamp · '+name,
        available:p=>!flame.visible&&(!live||(LEVEL.next()===lamp&&p.onGround&&!lamp.returning)),
        use(){
          if(!live){lamp.write();return;}
          if(i===0){
            lamp.returning=true;LEVEL.first.mark.visible=true;
            api.narrate('They had left their first love. Jesus told them to remember, repent and do what they did at first.','Ephesus · Revelation 2:4–5');
            api.toast('Jump back to the glowing heart!',2800);return;
          }
          if(i===4){
            LEVEL.chime=api.time;
            for(const m of LEVEL.bells)m.visible=true;
          }
          if(i===6)LEVEL.doorOpen=api.time;
          lamp.write();
        }});
      return lamp;
    });
    api.leaves(trail);
    if(live)buildLetters(api,court);
  },
  onPlay(api){
    if(!window.SQJourney||LEVEL.excursion)return;
    LEVEL.john.visible=false;
    LEVEL.cast=api.visionReaders();
    api.story([{scene:'among',title:'A voice like a trumpet',text:'On Patmos, John turned and saw seven golden lampstands. Among them stood one like the Son of man. His face shone like the sun. He told John to write to seven churches.',retelling:'Revelation 1:9–16'},
      {scene:'hand',title:'Do not be afraid',text:'John fell at his feet as if dead. Jesus laid his right hand on John. He had died and was alive forever. The lampstands were the seven churches.',retelling:'Revelation 1:17–20'}],()=>{
      LEVEL.vision.visible=false;LEVEL.john.visible=false;
      api.narrate('Jump and write as John. The island paths are for our game. Jesus alone gives the promises.','Revelation 1–3');
    });
  },
  playHint(){return window.SQJourney&&LEVEL.stops.some(s=>!s.flame.visible)?'Jump on the gold steps. Action at the lamp.':'';},
  update(api){if(LEVEL.liveOpening)updateLetters(api);for(const {flame,z,emblem} of LEVEL.stops)if(flame.visible){flame.scale.y=1.3+.22*Math.sin(6*api.time+z);if(emblem.visible)emblem.rotation.y=.24*Math.sin(api.time+z);}},
  objective(){const s=LEVEL.stops.find(s=>!s.flame.visible);return s?[s.x,s.y+1,s.z]:null;},

  finale: {
    beacon:[0,2,-38],
    message:'Jump onto any Bible page for the reading. Your first landing counts.',
    inZone(p){return Math.hypot(p.pos.x,p.pos.z+38)<5.8;},
    onStart(){ LEVEL.cast?.end(); },
    onUpdate(api,t){
      if(t>.4&&!this.read){
        this.read=true;
        api.story([
          { title: 'Listen to Jesus', text: 'Jesus had died and was alive forever. He called His churches to listen, turn from sin and remain faithful even when it hurt.' },
          { text: 'He that hath an ear, let him hear what the Spirit saith unto the churches.', ref: 'Revelation 3:22' }
        ],()=>{this.returned=api.time;});
      }
      return this.returned!==undefined&&api.time-this.returned>1.5;
    }
  }
};


// Seven messages on one continuous trail. Landing progress belongs to
// the team. Another reader can always take the next step after a fall.
if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  LEVEL.liveOpening=true;LEVEL.props=false;
  LEVEL.startMessage='';
  LEVEL.tasks[0].label='Write to the seven churches';
  LEVEL.next=()=>LEVEL.stops.find(l=>!l.flame.visible);
  LEVEL.playHint=()=>{
    const l=LEVEL.next();
    if(!l)return 'Jump onto the Bible beyond the lamps.';
    if(l.returning)return 'Ephesus · Jump back to the heart';
    return l.name+' · '+['Action at the first lamp','Climb to the crown','Choose the white stones','Chase the morning star','Action to sound the bell','Pass through the open door','Action to knock'][l.i];
  };
  LEVEL.objective=()=>{
    const l=LEVEL.next();
    if(!l)return null;
    const t=l.returning?LEVEL.first:l.landings[l.progress]||l;
    return [t.x,t.y+1.2,t.z];
  };
  LEVEL.readingShot=(_,page)=>({
    among:[.19,1.42,45.67,8.14,.31,-.23],hand:[-.32,1.02,45.94,5.91,.25,-.42]
  })[page.scene];
  LEVEL.animateReading=(api,page,t)=>{
    if(!['among','hand'].includes(page.scene))return;
    const near=page.scene==='hand',vision=LEVEL.vision;
    vision.visible=true;
    const m=LEVEL.cast.actors[0].mesh;
    api.readingPose(m,{place:[near?-1.98:-1.55,near?46.49:46.6,2.01],
      headPitch:near?.38:-.32,expression:'wonder'});
    if(near){m.position.y=.44;m.rotateX(1.44);}
    api.readingPose(LEVEL.voice,{place:[.51,45.53,-.54],talking:true,lean:near?.28:0,grip:near?[[-.65,.74,.54],[.42,1,.31]]:[[-.55,1.45,.38],[.44,1,.28]]});
  };
}
function buildLetters(api,{bar,disk,star,step,gold}){
  const T=api.THREE,L=LEVEL;
  const group=L.vision=new T.Group();api.add(group);group.visible=false;
  const voice=L.voice=api.storyPerson(0xfff8ed,0xfffcf8,1.19,{hair:0xfffdf4,beard:true,register:false});
  group.add(voice);
  const band=new T.Mesh(new T.CylinderGeometry(.435,.48,.17,20),api.mat(gold));
  band.position.y=1.07;voice.add(band);
  for(let j=0;j<7;j++){
    const a=(j-3)*.6,x=.5+3.55*Math.sin(a),z=45.45-2.86*Math.cos(a);
    group.add(disk(x,.82,z,.107,1.64,gold),disk(x,1.63,z,.33,.17,gold),
      star(x,1.98,z,.26,0xffe693),star(-.36+.15*(j%4),1.68+.2*Math.floor(j/4),46.08,.095,0xffd76d));
  }
  const heart=new T.Group();api.add(heart);heart.position.set(-2.1,2.02,42.68);heart.visible=false;
  for(const dir of [-1,1]){
    const m=new T.Mesh(new T.SphereGeometry(.34,10,8),api.mat(0xff6174));m.position.set(.24*dir,.17,0);heart.add(m);
  }
  const tip=new T.Mesh(new T.ConeGeometry(.59,.73,8),api.mat(0xff6174));tip.rotation.z=Math.PI;tip.position.y=-.14;heart.add(tip);
  L.first={x:-2.1,y:.86,z:42.68,pad:step(-2.1,42.68,.86,3.14,2.81),mark:heart};
  const [,,stone,dawn,wake,open,last]=L.stops;
  const crown=L.stops[1];
  for(let j=-1;j<=1;j++)bar(5+j*.4,3.42-j*j*.14,crown.z+.66,.16,.39,.16,gold);
  // The ochre route leads alongside the correct stones and lets a missed
  // jump recover in place. There is no penalty for choosing it.
  stone.other=stone.landings.map(p=>{
    const x=p.x-3.52;
    const pad=step(x,p.z,p.y,2.95,2.88);disk(x,p.y+.04,p.z,.7,.08,0x9f5634);return pad;
  });
  dawn.star=star(0,0,0,.56,0xffea86);
  L.bells=wake.landings.map(p=>{
    const m=new T.Mesh(new T.CylinderGeometry(.14,.43,.51,12),api.mat(gold));
    m.position.set(p.x,p.y+1.14,p.z);api.add(m);m.visible=false;return m;
  });
  const gate=open.landings[1];
  for(const d of [-1,1])bar(gate.x,gate.y+1.51,gate.z+d*1.56,.31,3.02,.24,0x286661);
  bar(gate.x,gate.y+3.1,gate.z,.5,.35,3.51,gold);
  const door=L.door=new T.Group();door.position.set(last.x+.12,last.y,last.z-1.67);api.add(door);
  const wood=new T.Mesh(new T.BoxGeometry(1.63,2.51,.19),api.texMat(0x906044,'wood'));
  wood.position.set(.81,1.26,0);door.add(wood);
  door.add(disk(1.35,1.16,.17,.13,.1,gold));
  L.returnTrail=[[-2.26,-30.22,4.52],[1.36,-32.44,3.82],[4.31,-35.12,2.64],[1.11,-37.83,1.56]].map(([x,z,h])=>{
    const pad=step(x,z,h,2.78,2.81);star(x,h+.81,z,.28);return pad;
  });
}
function updateLetters(api){
  const L=LEVEL,l=L.next(),ps=api.activePlayers();
  const on=pad=>ps.some(p=>p.onGround&&p.standingOn===pad.platform);
  const dawn=L.stops[3],s=dawn.landings[dawn.progress]||dawn;
  dawn.star.visible=l===dawn;
  if(dawn.star.visible)dawn.star.position.set(s.x,s.y+1.21+.13*Math.sin(4*api.time),s.z);
  if(L.chime!=null)for(const [i,b] of L.bells.entries()){
    b.rotation.z=Math.sin((api.time-L.chime)*9+i)*Math.max(0,1-.4*(api.time-L.chime));
  }
  if(L.doorOpen!=null)L.door.rotation.y=Math.min(1.54,(api.time-L.doorOpen)*2.1);
  if(!l){
    for(const b of L.returnTrail)if(!b.hit&&on(b)){
      b.hit=true;api.bell(2);if(L.returnTrail.every(t=>t.hit))api.teamDiscovery('letters','Seven letters sent');
    }
    return;
  }
  if(l.returning){
    if(on(L.first.pad)){L.first.mark.visible=false;l.write();}
    return;
  }
  const next=l.landings[l.progress];
  if(next&&on(next.pad)){
    if(!l.progress){
      const preview=['','Faithful even to death. Jesus promised a crown of life.','Jesus promised a white stone with a new name.','Jesus promised the morning star.','Wake up! Strengthen what remains.','Jesus set an open door before them. No one could shut it.','Jesus said he stood at the door and knocked.'];
      const refs=['','2:10','2:17','2:28','3:2','3:8','3:20'];
      api.narrate(preview[l.i],l.name+' · Revelation '+refs[l.i]);
    }
    next.mark.material=api.mat(0x56d39d);
    l.progress++;api.bell(l.progress);
    api.puff(next.x,next.y,next.z,0x9fffd7,4);
  }
  if(l.i===2&&l.other.some(on)&&!l.hint){
    api.toast('Look for both white stones!',2000);l.hint=true;
  }
  if(![1,2,3,5].includes(l.i)||!on(l.top))return;
  if(l.progress===l.landings.length){l.write();return;}
  if(!l.reminder||api.time-l.reminder>3){
    l.reminder=api.time;api.toast('Follow the arrow to the next step first.',2200);
  }
}
