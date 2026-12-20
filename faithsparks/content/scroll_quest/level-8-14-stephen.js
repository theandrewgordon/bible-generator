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
