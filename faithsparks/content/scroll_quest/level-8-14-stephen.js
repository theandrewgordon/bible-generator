// Permanent key 8-14 leaves all earlier Acts and Revelation progress intact.
const LEVEL = {
  id: '8-14',
  world: 'World 8-2B',
  title: 'Stephen’s Witness',
  bibleConnection: {passage:'Acts 6:8–8:4',text:'Stephen spoke about Jesus even when people lied about him. They killed him. He prayed for them. The scattered believers carried the good news with them.'},
  time:'day',trails:true,leafIcon:'📜',leafShape:'scroll',leafColor:0xf4c469,
  spawn:[0,48],bounds:{minX:-20,maxX:20,minZ:-45,maxZ:53},
  musicFile:'music-8-2.ogg',
  startMessage:'Follow the memories in order. Jump onto each blue stand.',
  intro:[{text:'And they stoned Stephen, calling upon God, and saying, Lord Jesus, receive my spirit.',ref:'Acts 7:59'}],
  introStory:[{title:'A witness in Jerusalem',text:'Stephen spoke before the council. Our three stands are pictures from his speech. Remember Abraham, Joseph and Moses.'}],
  tasks:[{id:'remember',icon:'📜',label:'Jump to the three memories',total:3}],
  memoryVerse: { text: 'Therefore they that were scattered abroad went every where preaching the word.', ref: 'Acts 8:4' },
  ending:{verse:{text:'Therefore they that were scattered abroad went every where preaching the word.',ref:'Acts 8:4'},message:'They killed Stephen. They could not stop the good news. Philip went to Samaria.'},
  quiz:[
    {q:'Who did Stephen see standing at God’s right hand?',options:['Abraham','Jesus','Saul'],answer:1,ref:'Acts 7:55–56',explain:'Stephen saw the glory of God and Jesus standing at his right hand.'},
    {q:'What did Stephen ask for his killers?',options:['Forgiveness','Money','Revenge'],answer:0,ref:'Acts 7:60',explain:'He prayed that the Lord would not hold this sin against them.'},
    {q:'Who watched the coats?',options:['James','Philip','Saul'],answer:2,ref:'Acts 7:58',explain:'Saul approved of Stephen’s death. Later he met the risen Jesus.'}
  ],
  music:{bpm:108,notes:[64,67,71,69,67,64,62,64],bass:[40,43,45,40]},
  terrain(){return 0;},
  groundColor(x,z){return Math.abs(x-5*Math.sin(z*.12))<3?0xd7ba84:0xb7ab71;},
  build(api){
    const {bar,disk,sign,step,arch,gold}=api.visionCourt(0xc5a87e,0x843740,1);
    LEVEL.stands=[[-5,27,'Abraham','The promise'],[5,1,'Joseph','The pit'],[-5,-24,'Moses','The bush']].map(([x,z,name,detail],i)=>{
      step(x,z,.8,4.5,4.5);
      sign(x,3.3,z-2.6,(i+1)+' · '+name,detail);
      const ring=disk(x,.83,z,1.85,.07,gold);ring.material=ring.material.clone();
      if(i===0)for(let j=0;j<7;j++)disk(x+j*.78-2.3,4.4+Math.cos(j*3)*.36,z-3,.14,.28,gold).rotation.x=Math.PI/2;
      if(i===1){disk(x+4,.3,z,1.63,.6,0x8a6541);disk(x+4,.61,z,1.28,.06,0x3e2931);}
      if(i===2){api.tree(x-4,z,.78,0xa95024);for(let j=0;j<5;j++)bar(x-5+j*.5,1.1,z+.3,.25,1.7+Math.cos(j),.32,j%2?gold:0xfa673a);}
      return {x,z,name,ring};
    });
    arch(0,-36,10,6);
    api.leaves(Array.from({length:22},(_,i)=>[5*Math.sin((43-3.6*i)*.12),43-3.6*i]));
  },
  update(api){
    const i=api.taskCount('remember');
    LEVEL.stands.forEach(({ring},j)=>ring.material.color.setHex(j<i?0x69de89:j===i?0x51e5ff:0xb89b74));
    const s=LEVEL.stands[i];
    if(s&&api.activePlayers().some(p=>p.onGround&&Math.abs(p.pos.y-.8)<.21&&Math.hypot(p.pos.x-s.x,p.pos.z-s.z)<2.2)){
      api.task('remember');api.bell(i);
      if(i<2&&api.storyPart?.(['abraham','joseph'][i],()=>api.toast(i?'Follow the path to Moses.':'Follow the path to Joseph.',2700)))return;
      api.toast(['God called Abraham before he had a land.','God was with Joseph in Egypt.','God met Moses far from the temple.'][i],3400);
      if(i===2){
        api.music(false);
        const resume=()=>{api.music(true);api.toast('Follow the scattered believers to the Bible.',3200);};
        if(!api.storyPart?.('outside',resume))api.story([
          {title:'Stephen’s witness',text:'Stephen saw Jesus standing at God’s right hand. They dragged him out and stoned him. He prayed for them and died. Saul approved.'},
          {title:'Scattered',text:'Saul dragged believers to prison. Those who fled kept telling people about Jesus.'}],resume);
      }
    }
  },
  objective(api){const s=LEVEL.stands[api.taskCount('remember')];return s?[s.x,2,s.z]:[0,2,-38];},
  finale:{beacon:[0,2,-38],message:'Jump onto the Bible beyond the gate.',inZone(p){return Math.hypot(p.pos.x,p.pos.z+38)<5.8;}}
};

// Three illustrated parts of Stephen's defense. The path, lecterns and
// relay are a way of exploring the speech, not details of the trial.
if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  const l=LEVEL,build=l.build;
  l.tasks.push({id:'scatter',icon:'📜',label:'Carry the message beyond Jerusalem',lockedUntil:'remember',total:1});
  l.startMessage='Play Stephen. Jump to the blue stands and use Action to speak.';
  l.onPlay=api=>{
    l.cast=api.storyCast(['Stephen','Listener 1','Listener 2','Listener 3'].map((name,i)=>({
      name,robe:[0x7c3f2c,0x8a734d,0x405581,0x35654c][i],scarf:0xf1d9ac
    })),{allowSwap:true});
  };
  l.build=api=>{
    build(api);
    const T=api.THREE;
    // Two routes: a chain of raised landings, with a safer path below.
    l.trail=[[-3,38,1],[-6,35,2],[-7,31,1.6],[-3,22,1.5],[0,19,2.4],[3,16,3.2],
      [6,13,2.4],[4,10,1.6],[5,6,1.1],[4,-4,1.3],[1,-7,2.2],[-2,-10,3.1],[-5,-13,2.6],[-7,-16,1.8],[-6,-20,1.3]]
      .map(([x,z,h],i)=>{
        const pad=api.box({x,z,w:3,d:3,h:.35,y:h-.35,color:i%2?0xad8049:0xd8b97b,tex:'wood',house:false});
        api.leaves([[x,z,h+.9]]);
        return {pad};
      });
    const accounts=[
      ['God called Abraham in Mesopotamia, before he lived in this land. God promised the land to his descendants when Abraham still had no child.','Acts 7:2–5'],
      ['His brothers sold Joseph, but God was with him in Egypt. In the famine the very brothers who rejected him came to Egypt for food.','Acts 7:9–15'],
      ['God spoke to Moses from a burning bush. The man his people had rejected was the very one God sent to lead them out.','Acts 7:30–36']
    ];
    l.stands.forEach(({x,z,name},i)=>{
      const listener=api.storyPerson(0x665d82,0xe7d5b9,1,{register:false,beard:true});
      listener.position.set(x+1.5,.8,z-1.3);listener.rotation.y=-1;api.add(listener);
      api.interact({x,z,y:.8,r:2.3,vRange:.4,label:'Speak about '+name,priority:28,
        available:p=>p.onGround&&api.taskCount('remember')===i,
        use(){
          this.remove();api.task('remember');api.bell(i);
          api.narrate(accounts[i][0],accounts[i][1]);
          if(i===2)l.confront=api.time;
        }});
    });
    const saul=api.storyPerson(0x614875,0xdfc9a8,1,{register:false,beard:false});
    saul.position.set(4,0,-34);api.add(saul);
    for(let i=0;i<3;i++){
      const cloak=new T.Mesh(new T.BoxGeometry(1.1,.16,.75),api.texMat([0xb16349,0x395468,0xc2944e][i],'cloth'));
      cloak.position.set(3,.09+.16*i,-33.6);cloak.rotation.y=i*.52;api.add(cloak);
    }
    l.friend=api.storyPerson(0x316b70,0xf2d4ab,1,{register:false});
    l.friend.position.set(-2,0,-37);api.add(l.friend);
    api.interact({x:-2,z:-37,r:3,priority:28,label:'Share the good news about Jesus',
      available:()=>l.scattered&&!api.taskDone('scatter'),
      use(){
        this.remove();l.cast.end();l.cast=null;api.task('scatter');
        api.narrate('Scattered believers kept preaching the word. Philip went to a city of Samaria and proclaimed Christ.','Acts 8:4–5');
      }});
  };
  l.playHint=()=>l.scattered&&l.cast===null?'Jump onto the Bible.':l.scattered?'Beyond the arch · Action to tell the good news':l.confront!==undefined?'Follow the road toward the city gate.':'Jump to the blue stand · Action to speak';
  l.objective=api=>{
    const s=l.stands[api.taskCount('remember')];
    return s?[s.x,2,s.z]:[-2,2,-37];
  };
  l.update=(api,dt)=>{
    const i=api.taskCount('remember');
    l.stands.forEach(({ring},j)=>ring.material.color.setHex(j<i?0x69de89:j===i?0x51e5ff:0xb89b74));
    for(const a of l.trail){
      if(a.crossed||!api.activePlayers().some(p=>p.onGround&&p.standingOn===a.pad.platform))continue;
      a.crossed=true;a.pad.mesh.material=a.pad.mesh.material.clone();
      a.pad.mesh.material.emissive.setHex(0x176446);
      l.crossed=(l.crossed||0)+1;
      if(l.crossed===l.trail.length)api.toast('Your team crossed every high step!',2200);
    }
    if(l.confront===undefined||l.scattered||api.time-l.confront<4)return;
    if(!api.activePlayers().some(p=>p.onGround&&p.pos.z<-28))return;
    api.music(false);
    api.story([{title:'Stephen spoke the truth',text:'Stephen accused the council of betraying and murdering the Righteous One. They were furious. Filled with the Holy Spirit, Stephen saw Jesus standing at God’s right hand.',retelling:'Acts 7:51–56'},
      {title:'Outside the city',text:'They dragged Stephen outside and stoned him to death. He asked Jesus to receive his spirit and begged the Lord not to hold this sin against them. Saul watched the coats and approved of his death.',retelling:'Acts 7:57–8:1'},
      {title:'Scattered',text:'Saul dragged men and women to prison. Take the part of believers who fled and kept telling others about Jesus.',retelling:'Acts 8:1–4'}],()=>{
        l.cast.end();l.scattered=true;
        l.cast=api.storyCast([0x27586b,0x754653,0x8e7136,0x465a39].map((robe,i)=>({name:'Believer '+(i+1),robe,scarf:0xffe6b2})),{allowSwap:true});
        api.music(true);api.refreshHUD();
      });
  };
}
