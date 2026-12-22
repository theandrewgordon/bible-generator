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
    const {bar,disk,sign,step,gold,arch}=api.visionCourt(0xe6cea1,0x90639f,-1);
    const trail=[];
    const live=window.SQJourney&&!LEVEL.excursion;
    if(live){
      const lamb=api.animalMesh('lamb');
      lamb.scale.multiplyScalar(1.8);
      lamb.position.set(0,1.65,6);api.add(lamb);
      disk(0,.8,6,2,1.6,gold);
      sign(0,4.6,6,'The Lamb','Revelation 5:6–9');
      api.interact({x:0,z:7,r:3.6,vRange:4,priority:8,label:'Listen to the elder',
        available:()=>!LEVEL.heard,
        use(){
          if(LEVEL.heard)return;
          LEVEL.heard=true;api.task('elder');
          api.story([{title:'Do not weep',text:'John wept because nobody could open the scroll. An elder said the Lion of Judah had overcome. John looked and saw a Lamb standing as though slain. He took the scroll!',retelling:'Revelation 5:4–7'}]);
        }});
    }
    LEVEL.songs=[[1,2,3],[3,1,2,3]].map((notes,i)=>{
      const z=27-i*40;
      arch(0,z-7,10,6);
      sign(0,4.5,z-5,'Echo song '+(i+1),notes.join('   ·   '));
      for(let k=0;k<9;k++)trail.push([Math.sin(k)*2,z+18-4*k]);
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
    bar(0,4,-41,6,2.8,.3,0xffedc4);
    for(const y of [2.6,5.4])bar(0,y,-41,6.6,.34,.45,gold);
    for(let i=-3;i<=3;i++)disk(i*.78,4,-40.72,.31,.25,0xa23a46).rotation.x=Math.PI/2;
    api.leaves(trail);
  },
  update(api){
    for(const s of LEVEL.songs){
      if(s.at===s.notes.length)continue;
      const down=new Set();
      s.pads.forEach((pad,j)=>{
        const n=j+1;
        if(api.activePlayers().some(p=>p.onGround&&Math.abs(p.pos.y-(pad.position.y-.03))<.24&&Math.hypot(p.pos.x-pad.position.x,p.pos.z-pad.position.z)<1.58)){
          down.add(n);
          if(!s.down.has(n)&&s.at<s.notes.length){
            if(n===s.notes[s.at]){
              api.bell(Math.min(7,2*j));api.puff(pad.position.x,pad.position.y+.3,pad.position.z,0xffd650,6);s.at++;
              if(s.at===s.notes.length){api.task('song');api.toast(s===LEVEL.songs[0]?'The Lord made all things! · Revelation 4:11':'Worthy is the Lamb! · Revelation 5:12',3400);}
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
    if(window.SQJourney&&!LEVEL.excursion&&!LEVEL.heard&&LEVEL.songs[0].at===3)return 'Action beside the Lamb to hear the elder.';
    const s=LEVEL.songs?.find(s=>s.at<s.notes.length);return s?'Jump on blue · '+s.notes.slice(s.at).join(' → '):'';},
  objective(){
    if(window.SQJourney&&!LEVEL.excursion&&!LEVEL.heard&&LEVEL.songs[0].at===3)return [0,3,6];
    const s=LEVEL.songs.find(s=>s.at<s.notes.length);if(!s)return null;
    const {x,y,z}=s.pads[s.notes[s.at]-1].position;
    return [x,y+1,z];},

  finale: {
    beacon:[0,2,-38],
    message:'Jump onto any Bible page for the reading. Your first landing counts.',
    inZone(p){return Math.hypot(p.pos.x,p.pos.z+38)<5.8;},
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
  LEVEL.tasks[0].total=3;
  LEVEL.tasks[0].label='Echo two songs and climb the final melody';
  LEVEL.tasks.push({id:'elder',icon:'📜',label:'Hear the elder by the Lamb',total:1});
  LEVEL.introStory=[{title:'Echo heaven’s worship',text:'Follow the blue notes. Listen by the Lamb, then climb the final melody. The music is for our game. Only the Lamb can open the scroll.'}];
}
