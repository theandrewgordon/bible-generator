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
    const {gold,disk,step,sign,star}=api.visionCourt(0xdac6a2,0x457e90,1);
    const john=api.person(0x426992,0xffefda,1,{age:'elder',beard:true});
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
      route.forEach(([u,d],j)=>{
        const h=(j+1)*1.05;
        step(u,z+d,h,2.65,2.6);
        disk(u,h+.035,z+d,.68,.06,gold);
      });
      const y=(route.length+1)*1.05;
      step(x,z,y,5,4);disk(x,y+1,z-1,.16,2,gold);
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
      const lamp={x,y,z,flame,emblem,route};

      api.interact({x,y,z,r:2.1,vRange:.6,label:window.SQJourney?'Write to '+name:'Light lamp · '+name,available:()=>!flame.visible,
        use(){
          if(flame.visible)return;
          // Commit the message only after the family completes its illustration.
          const write=()=>{
          flame.visible=true;
          if(window.SQJourney){
            emblem.visible=true;
            const page=new api.THREE.Mesh(new api.THREE.BoxGeometry(1.25,.07,1.66),api.mat(0xffedbc));
            page.position.set(x,y+.12,z+.82);page.rotation.x=.29;api.add(page);
            for(let k=-2;k<=2;k++){const ink=new api.THREE.Mesh(new api.THREE.BoxGeometry(.95,.025,.04),api.mat(0x6c4322));ink.position.set(0,.045,k*.21);page.add(ink);}
          }
          api.task('lamps');api.bell(i);
          if(window.SQJourney)api.toast(name+' · '+text,5200);
          };
          if(api.storyPart?.('letter'+i,write))return;
          write();api.story([{title:name+' · Revelation '+ref,text:window.SQJourney?text+'  •  '+symbols[i][0]+' (Revelation '+symbols[i][1]+')':text}]);}});
      return lamp;
    });
    api.leaves(trail);
  },
  onPlay(api){
    if(!window.SQJourney||LEVEL.excursion)return;
    LEVEL.john.visible=false;
    LEVEL.cast=api.storyCast(['John','Reader 1','Reader 2','Reader 3'].map((name,i)=>({
      name,robe:[0x426992,0x874e42,0x418175,0x74408b][i],scarf:0xffefda,
      look:i?{beard:false}:{age:'elder',beard:true}
    })),{allowSwap:true});
  },
  playHint(){return window.SQJourney&&LEVEL.stops.some(s=>!s.flame.visible)?'Jump on the gold steps. Action at the lamp.':'';},
  update(api){for(const {flame,z,emblem} of LEVEL.stops)if(flame.visible){flame.scale.y=1.3+.22*Math.sin(6*api.time+z);if(emblem.visible)emblem.rotation.y=.24*Math.sin(api.time+z);}},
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
          { title: 'At His feet', text: 'John fell at Jesus’ feet as though dead. Jesus laid His right hand on John and told him not to fear.' },
          { title: 'Listen to Jesus', text: 'Jesus had died and was alive forever. He called His churches to listen, turn from sin and remain faithful even when it hurt.' },
          { text: 'He that hath an ear, let him hear what the Spirit saith unto the churches.', ref: 'Revelation 3:22' }
        ],()=>{this.returned=api.time;});
      }
      return this.returned!==undefined&&api.time-this.returned>1.5;
    }
  }
};
