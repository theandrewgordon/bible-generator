// Save IDs remain stable. The original Tree of Life still has the key 8-9.
const LEVEL = {
  id: '8-11',
  world: 'World 8-10',
  title: 'Worthy Is the Lamb',
  bibleConnection: { passage: 'Revelation 4–5', text: 'John saw a Lamb standing as though He had been slain. Jesus died for our sins and lives. He alone was worthy to take the scroll and open its seven seals.' },
  time: 'night', trails: true, leafIcon: '⭐', leafShape: 'star', leafColor: 0xffcf55,
  spawn: [0,48], bounds: {minX:-20,maxX:20,minZ:-45,maxZ:53},
  startMessage: 'Jump onto the numbered steps in the order shown. Follow the blue light.',
  intro: [{ text: 'Saying with a loud voice, Worthy is the Lamb that was slain to receive power, and riches, and wisdom, and strength, and honour, and glory, and blessing.', ref: 'Revelation 5:12' }],
  introStory: [
    { title: 'In our game', text: 'Echo two songs on the gold steps. The music helps us remember the worship John heard. Only the Lamb opens the scroll.' }
  ],
  tasks: [
    { id: 'song', icon: '🎵', label: 'Echo both songs on the steps', total: 2 }
  ],
  memoryVerse: { text: 'Saying with a loud voice, Worthy is the Lamb that was slain to receive power, and riches, and wisdom, and strength, and honour, and glory, and blessing.', ref: 'Revelation 5:12' },
  ending: {
    verse: { text: 'And they sung a new song, saying, Thou art worthy to take the book, and to open the seals thereof: for thou wast slain, and hast redeemed us to God by thy blood out of every kindred, and tongue, and people, and nation;', ref: 'Revelation 5:9' },
    message: 'The Lamb took the scroll. Heaven sang because Jesus had been killed and had bought people for God with His blood.'
  },
  quiz: [
    { q: 'How many seals were on the scroll?', ref: 'Revelation 5:1', options: ['Seven', 'Three', 'Twelve'], answer: 0, explain: 'John saw seven seals.' },
    { q: 'Why did John weep?', ref: 'Revelation 5:4', options: ['He lost a harp', 'No one was found worthy to open the scroll', 'He missed a note'], answer: 1, explain: 'Then an elder told him to stop weeping.' },
    { q: 'Who took the scroll?', ref: 'Revelation 5:6–9', options: ['John', 'An angel', 'The Lamb'], answer: 2, explain: 'The Lamb was slain and redeemed people by His blood.' }
  ],
  music: { bpm: 88, notes: [65, 69, 72, 77, 72, 69, 67, 65, 70, 74, 77, 79, 77, 74, 72, 69], bass: [41, 48, 48, 43, 46, 53, 53, 48] },
  terrain(){return 0;},
  groundColor(x,z){return Math.abs(x-2*Math.sin(z*.16))<3.5?0xc7dce4:0x7785a9;},
  build(api){
    const court=api.visionCourt(0xe6cea1,0x90639f,-1);
    const {bar,disk,sign,step,gold,arch}=court;
    const live=window.SQJourney&&!LEVEL.excursion;
    const trail=live?[[-6.6,45],[-6.6,40],[-6.6,35],[-6.6,30],[-5.31,29],[7,23],[7,19],[7,15],[6,11],[3,9],[-6.47,3],[-6.47,-2],[-6.47,-7],[-3.6,-10]]:[];
    if(live)buildThrone(api,court);
    LEVEL.songs=[[1,2,3],[3,1,2,3]].map((notes,i)=>{
      const z=27-i*40;
      if(!live)arch(0,z-7,10,6);
      if(live&&i===1)notes=[3,2,1,2,3,1];
      sign(0,4.5,z-5,live?(i?'Worthy is the Lamb':'Creator of all'):'Echo song '+(i+1),notes.join('   ·   '));
      if(!live)for(let k=0;k<9;k++)trail.push([Math.sin(k)*2,z+18-4*k]);
      const pads=[-3.6,0,3.6].map((x,j)=>{
        const height=live&&i===1?[.85,1.9,.85][j]:.85;
        step(x,z,height,3.25,3.25);
        sign(x,height+1.5,z-1.45,String(j+1));
        const pad=disk(x,height+.03,z,1.45,.075,gold);pad.material=pad.material.clone();return pad;
      });
      return {notes,pads,z,at:0,down:new Set()};
    });
    if(live){
      const pads=[-2,1,3,0,-3].map((x,j)=>{
        const z=-23-j*3,h=.9+j*.97;
        step(x,z,h,2.8,2.7);
        const pad=disk(x,h+.03,z,1.22,.075,gold);
        pad.material=pad.material.clone();
        return pad;
      });
      LEVEL.songs.push({notes:[1,2,3,4,5],pads,z:-23,at:0,down:new Set()});
    }
    if(!live){
      bar(0,4,-41,6,2.8,.3,0xffedc4);
      for(const y of [2.6,5.4])bar(0,y,-41,6.6,.34,.45,gold);
      for(let i=-3;i<=3;i++)disk(i*.78,4,-40.72,.31,.25,0xa23a46).rotation.x=Math.PI/2;
    }
    api.leaves(trail);
  },
  update(api){
    if(LEVEL.liveOpening)playThrone(api);
    for(const s of LEVEL.songs){
      // Striking a later note early cannot skip the elder or earn song credit.
      if(LEVEL.liveOpening&&s!==LEVEL.songs[0]&&!LEVEL.heard)continue;
      if(s===LEVEL.songs[2]&&LEVEL.songs[1].at<LEVEL.songs[1].notes.length)continue;
      if(s.at===s.notes.length)continue;
      const down=new Set();
      s.pads.forEach((pad,j)=>{
        const n=j+1;
        const player=api.activePlayers().find(p=>p.onGround&&Math.abs(p.pos.y-(pad.position.y-.03))<.24&&Math.hypot(p.pos.x-pad.position.x,p.pos.z-pad.position.z)<1.58);
        if(player){
          down.add(n);
          if(!s.down.has(n)&&s.at<s.notes.length){
            if(n===s.notes[s.at]){
              if(LEVEL.liveOpening){
                if(s.singer!=null&&s.singer!==player.slot)api.teamDiscovery('duet','A song together');
                s.singer=player.slot;
              }
              api.bell(Math.min(7,2*j));api.puff(pad.position.x,pad.position.y+.3,pad.position.z,0xffd650,6);s.at++;
              if(s.at===s.notes.length){
                api.task('song');
                if(LEVEL.liveOpening&&s===LEVEL.songs[0]){
                  api.narrate('John saw a scroll with seven seals in the right hand of the one on the throne. No one could open it. John wept.','Revelation 5:1–4');
                }else api.toast(s===LEVEL.songs[0]?'The Lord made all things! · Revelation 4:11':'Worthy is the Lamb! · Revelation 5:12',3400);
              }
            }else{api.toast('Next blue step · '+s.notes[s.at],1100);}
          }
        }
      });
      s.down=down;
      s.pads.forEach((pad,j)=>pad.material.color.setHex(s.at===s.notes.length?0x65cf97:s.notes[s.at]===j+1?0x54eaff:0xefbb5f));
    }
  },
  isComplete(api){return api.taskDone('song')&&(!window.SQJourney||LEVEL.excursion||!!LEVEL.heard);},
  playHint(){
    if(window.SQJourney&&!LEVEL.excursion&&!LEVEL.heard&&LEVEL.songs[0].at===3)return 'Action by the elder beneath the scroll.';
    if(LEVEL.liveOpening&&LEVEL.songs[0].at===0)return 'Seven lamps or the trail on the left · Jump on blue';
    const s=LEVEL.songs?.find(s=>s.at<s.notes.length);return s?'Jump on blue · '+s.notes.slice(s.at).join(' → '):'';},
  objective(){
    if(window.SQJourney&&!LEVEL.excursion&&!LEVEL.heard&&LEVEL.songs[0].at===3)return [-2.65,2,7.32];
    const s=LEVEL.songs.find(s=>s.at<s.notes.length);if(!s)return null;
    const {x,y,z}=s.pads[s.notes[s.at]-1].position;
    return [x,y+1,z];},

  finale: {
    beacon:[0,2,-38],
    message:'Jump onto any Bible page for the reading. Your first landing counts.',
    inZone(p){return Math.hypot(p.pos.x,p.pos.z+38)<5.8;},
    onStart(){LEVEL.cast?.end();},
    onUpdate(api,t){
      if(t>.4&&!this.read){
        this.read=true;
        api.story([
          ...(!LEVEL.heard?[{title:'Do not weep',text:'An elder told John that the Lion of Judah had overcome. When John looked, he saw a Lamb standing, bearing the marks of death.'}]:[]),
          { title: 'A new song', text: 'The Lamb took the scroll. Heaven sang because Jesus had been killed and had bought people for God with His blood.' },
          { text: 'And they sung a new song, saying, Thou art worthy to take the book, and to open the seals thereof: for thou wast slain, and hast redeemed us to God by thy blood out of every kindred, and tongue, and people, and nation;', ref: 'Revelation 5:9' }
        ],()=>{this.returned=api.time;});
      }
      return this.returned!==undefined&&api.time-this.returned>1.5;
    }
  }
};

if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  LEVEL.liveOpening=true;LEVEL.props=false;
  LEVEL.onPlay=api=>{
    LEVEL.cast=api.visionReaders();
    api.narrate('John saw a throne, a rainbow like an emerald, seven burning lamps and a sea like glass. The elders worshiped the Creator. Echo their song in our game.','Revelation 4:2–6,10–11');
  };
  LEVEL.readingShot=(_,p)=>({
    elder:[-2.58,1.12,7.42,5.44,.32,-.25],reveal:[.15,2.75,5.21,8.9,.28,.16]
  })[p.scene];
  LEVEL.animateReading=(api,page,t)=>{
    if(!['elder','reveal'].includes(page.scene))return;
    for(const m of LEVEL.nearElder)m.visible=false;
    const speak=page.scene==='elder',l=LEVEL,j=l.cast.actors[0].mesh;
    api.readingPose(j,{place:speak?[-1.89,8.01,-1.97]:[-2.91,8,2.21],headPitch:speak?.35:-.16,expression:speak?'worry':'wonder'});
    api.readingPose(l.elder,{place:[-3.39,6.81,1.16],talking:speak,
      grip:[[-.52,1.06,.41],[.44,1.42,.41]]});
    if(!speak)presentScroll(Math.min(1,Math.max(0,(t-.13)*.9)));
  };
  LEVEL.tasks[0].total=3;
  LEVEL.tasks[0].label='Echo two songs and climb the final melody';
  LEVEL.tasks.push({id:'elder',icon:'📜',label:'Hear the elder by the Lamb',total:1});
  LEVEL.introStory=[{title:'Echo heaven’s worship',text:'Follow the blue notes. Listen by the Lamb, then climb the final melody. The music is for our game. Only the Lamb can open the scroll.'}];
}


// The Lamb takes the sealed scroll in John's vision. Players are listeners.
// The seven optional lamps and the rising responses are musical paths only.
function buildThrone(api,{step,disk,bar,star,gold}){
  const l=LEVEL,T=api.THREE;
  const arc=(r,w,c,z)=>{
    const a=new T.Mesh(new T.TorusGeometry(r,w,8,40,Math.PI),api.mat(c));
    a.position.set(0,1.15,z);api.add(a);return a;
  };
  arc(6,.23,0x1aae92,2.22);arc(6.42,.097,0x93efc4,2.21);
  disk(0,.27,3,3.32,.54,0x63849d);disk(0,.76,3,2.82,.51,gold);
  bar(0,2.35,2.1,2,2.57,.39,0xa86536);bar(0,1.38,2.47,2.44,.72,1.51,gold);
  for(const side of [-1,1]){
    bar(side*1.04,1.99,2.73,.38,.64,1.23,0xffd372);
    // The twenty-four white-robed elders, including the one speaking to John.
    for(let j=0;j<(side<0?11:12);j++){
      const x=side*(6.92+1.46*(j%3)),z=7.78-2.99*Math.floor(j/3)+.48*(j%3);
      const m=api.crowdPerson(j,0xfffbdf,0xeeb34c,.85);
      m.position.set(x,.42,z);m.rotation.y=Math.atan2(-x,4-z);api.add(m);
      disk(x,.21,z,.81,.42,0x956494);
    }
  }
  const elder=l.elder=api.storyPerson(0xfffcf4,0xffd96b,1.07,{beard:true,age:'elder',register:false});
  elder.position.set(-3.33,0,6.81);elder.rotation.y=.87;api.add(elder);
  const lamb=l.lamb=api.animalMesh('lamb');
  lamb.scale.multiplyScalar(1.94);lamb.position.set(0,1.56,5.6);lamb.visible=false;api.add(lamb);
  disk(0,.78,5.6,1.77,1.56,gold);
  const book=l.scroll=new T.Group();api.add(book);
  book.add(bar(0,0,0,2.71,1.58,.15,0xffeaba));
  for(const y of [-.81,.81]){
    const m=disk(0,y,0,.13,3.03,gold);m.rotation.z=Math.PI/2;book.add(m);
  }
  l.seals=[];
  for(let j=-3;j<=3;j++){
    const m=disk(j*.369,0,.085,.157,.11,0xa02a36);m.rotation.x=Math.PI/2;
    book.add(m);l.seals.push(m);
  }
  book.position.set(-1.53,4.29,3.03);
  api.interact({x:-2.21,z:7.56,r:3.41,priority:9,label:'Listen to the elder',
    available:()=>!l.heard&&l.songs[0].at===3,
    use(){
      if(l.heard||l.songs[0].at!==3)return;
      l.heard=true;api.task('elder');
      api.story([
        {scene:'elder',title:'Do not weep',text:'One of the elders told John that the Lion of Judah, the Root of David, had overcome. He could open the scroll and its seven seals.',retelling:'Revelation 5:4–5'},
        {scene:'reveal',title:'John saw a Lamb',text:'The Lamb stood as though he had been slain. John saw seven horns and seven eyes. The Lamb took the scroll. The elders bowed before him.',retelling:'Revelation 5:6–9'}
      ],()=>{
        presentScroll(1);for(const m of l.nearElder)m.visible=true;
        api.narrate('They sang a new song. The Lamb had been killed and had bought people for God with his blood, from every tribe, language, people and nation.','Revelation 5:9');
      });
    }});
  const crystals=[[-3.15,43.87,.85],[.15,41.04,1.72],[3.81,42.28,2.56],[6.01,38.79,3.3],[3.02,35.55,2.61],[-1.08,35.43,1.87],[-3.66,32.15,1.29]];
  const response=[[4.58,22.89,1.37],[.41,19.91,2.09],[-3.68,18.51,2.92],[-5.21,14.29,2.5],[-3.12,10.46,1.44]];
  const strings=[[-2.78,2.35,1.18],[.85,.44,2.12],[4.22,-2.46,3.1],[.7,-5.31,2.17],[3.42,-8.42,1.58]];
  l.echoes=[crystals,response,strings];
  for(const [i,route] of l.echoes.entries())for(const [j,b] of route.entries()){
    const [x,z,h]=b,c=[0x60bed4,0x988ed1,0xe1b15e][i];
    b.pad=api.box({x,z,w:2.67,d:2.72,y:h-.39,h:.39,color:c,house:false});
    if(!i){
      disk(x,h+.15,z-.78,.39,.29,gold);
      b.tone=star(x,h+.72,z-.78,.36,0xffad42);
    }else{
      b.tone=star(x,h+1.13,z,.39,0xffe077);
      const strings=[-.83,.83].map(dx=>bar(x+dx,h-.27,z,.09,.58,2.83,gold));
      if(b===response.at(-1))l.nearElder=[b.pad.mesh,b.tone,...strings];
    }
    b.note=[0,2,4,3,5,4,7][j];
  }
}
function presentScroll(k){
  const l=LEVEL;
  l.lamb.visible=true;
  l.scroll.position.set(-1.53+2.89*k,4.29-1.72*k+.61*Math.sin(k*Math.PI),3.03+3.04*k);
  l.scroll.rotation.z=-.22*k;l.scroll.scale.setScalar(1-.41*k);
}
function playThrone(api){
  const l=LEVEL,ps=api.activePlayers();
  for(const [i,route] of l.echoes.entries())for(const b of route){
    if(b.hit||!ps.some(p=>p.onGround&&p.standingOn===b.pad.platform))continue;
    b.hit=true;api.bell(b.note);b.tone.material=api.mat(0xaeffdc);
    api.puff(b[0],b[2]+.23,b[1],0xffce55,5);
    if(route.every(t=>t.hit))api.teamDiscovery('music'+i,['Seven lamps','Across the glass','Harp echoes'][i]);
  }
}
