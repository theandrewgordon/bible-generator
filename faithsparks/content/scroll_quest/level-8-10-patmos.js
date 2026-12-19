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
  groundColor(x,z){return Math.abs(x-2*Math.sin(z*.16))<3.5?0xd7bd89:0x618c79;},
  build(api){
    const {gold,disk,step,sign,star}=api.visionCourt(0xdac6a2,0x457e90,1);
    const john=api.person(0x426992,0xffefda,1,{age:'elder',beard:true});
    john.position.set(-3,0,45);api.add(john);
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
      const x=i%2?5:-5,z=39-i*11,y=1.05;
      step(x,z,y,5,4);disk(x,y+1,z-1,.16,2,gold);
      for(const h of [.15,1.95])disk(x,y+h,z-1,.62,.25,gold);
      const flame=star(x,y+2.65,z-1,.5,0xffb423);flame.visible=false;
      sign(x,y+3.9,z-1,name,'Revelation '+ref);
      trail.push([x*.4,z+3],[x,z,2],[x*.4,z-3]);
      const lamp={x,z,flame};
      api.interact({x,y,z,r:2.1,vRange:.6,label:window.SQJourney?'Write to '+name:'Light lamp · '+name,available:()=>!flame.visible,
        use(){flame.visible=true;
          if(window.SQJourney){
            const page=new api.THREE.Mesh(new api.THREE.BoxGeometry(1.25,.07,1.66),api.mat(0xffedbc));
            page.position.set(x,y+.12,z+.82);page.rotation.x=.29;api.add(page);
            for(let k=-2;k<=2;k++){const ink=new api.THREE.Mesh(new api.THREE.BoxGeometry(.95,.025,.04),api.mat(0x6c4322));ink.position.set(0,.045,k*.21);page.add(ink);}
          }
          api.task('lamps');api.bell(i);api.story([{title:name+' · Revelation '+ref,text}]);}});
      return lamp;
    });
    api.leaves(trail);
  },
  update(api){for(const {flame,z} of LEVEL.stops)if(flame.visible)flame.scale.y=1.3+.22*Math.sin(6*api.time+z);},
  objective(){const s=LEVEL.stops.find(s=>!s.flame.visible);return s?[s.x,2,s.z]:null;},

  finale: {
    beacon:[0,2,-38],
    message:'Gather at the Bible. Jump onto the green stand for the reading.',
    inZone(p){return Math.hypot(p.pos.x,p.pos.z+38)<5.8;},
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
