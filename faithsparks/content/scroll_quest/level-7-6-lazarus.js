// Display number 7-1B. Existing chapter and save keys stay in place.
const LEVEL = {
  id: '7-6',
  world: 'World 7-1B',
  title: 'Come Out, Lazarus',
  bibleConnection:{passage:'John 11:1–53',text:'Jesus loved Martha, Mary and Lazarus. Lazarus died. Jesus wept, then called him out of the tomb alive. In our game the family walks home together. Jesus alone gave him life.'},
  time:'day',trails:true,leafIcon:'🕊',leafShape:'scroll',leafColor:0xd1adff,
  spawn:[0,48],bounds:{minX:-20,maxX:20,minZ:-45,maxZ:53},
  musicFile:'music-7-2.ogg',
  startMessage:'Follow the blue road markers to Bethany. Jump onto the low stone steps.',
  intro:[{text:'Jesus wept.',ref:'John 11:35'}],
  introStory:[{title:'The road to Bethany',text:'When he heard Lazarus was sick, Jesus stayed two more days. Then he told the disciples plainly that Lazarus had died. Thomas urged them to go with Jesus despite the danger. Follow the road to the sisters.'}],
  tasks:[{id:'village',icon:'🫒',label:'Follow the road to Bethany',total:2},
    {id:'home',icon:'🏠',label:'Walk back with the family',total:1,lockedUntil:'village'}],
  memoryVerse: { text: 'Jesus wept.', ref: 'John 11:35' },
  ending:{verse:{text:'Then many of the Jews which came to Mary, and had seen the things which Jesus did, believed on him.',ref:'John 11:45'},message:'Many believed in Jesus. Others went to the Pharisees. The council began to plan His death.'},
  quiz:[
    {q:'How long had Lazarus been in the tomb?',options:['Two hours','Four days','A year'],answer:1,ref:'John 11:17',explain:'He had already been in the tomb four days.'},
    {q:'What did Jesus do when He saw the mourners?',options:['He wept','He laughed','He hid'],answer:0,ref:'John 11:33–35',explain:'Jesus loved this family and shared their sorrow.'},
    {q:'Who gave Lazarus life?',options:['The helpers','The neighbors','Jesus'],answer:2,ref:'John 11:43–44',explain:'Jesus called him out. The people helped remove the grave clothes.'}
  ],
  music:{bpm:84,notes:[62,65,69,67,65,64,62,62],bass:[38,45,41,38]},
  terrain(){return 0;},
  groundColor(x,z){return Math.abs(x-5*Math.sin(z*.155))<3?0xdabf92:0x9db278;},
  build(api){
    const {bar,disk,sign,step,arch}=api.visionCourt(0xc2a386,0x734031,1);
    LEVEL.stops=[[-5,29,'Judea','Go with the disciples'],[5,9,'Bethany','Meet Martha'],[4,-27,'Home','Walk with the family']].map(([x,z,name,hint],i)=>{
      step(x,z,.7,5,5);
      const label=sign(x,3.1,z-2.7,name,hint);
      const ring=disk(x,.73,z,1.78,.06,0x58e1ff);ring.material=ring.material.clone();
      return {x,z,ring,label};
    });
    for(let j=0;j<8;j++){
      const z=40-j*10;
      api.tree((j%2?-1:1)*(10+j%3),z,.8+j%3*.13,0x628556);
      if(j<4)step(5*Math.sin(z*.155),z,.32,3,3);
    }
    for(const x of [-13,13]){
      bar(x,2.2,-27,7,4.4,6,0xe4bd80);bar(x,4.45,-27,7.4,.5,6.5,0xac5d32);
      bar(x,1.35,-23.94,2,2.7,.15,0x633c2e);
    }
    arch(0,-36,10,6);
    api.leaves(Array.from({length:22},(_,i)=>[5*Math.sin((43-i*3.6)*.155),43-i*3.6]));
    LEVEL.family=[0x9e3a46,0x2873b6,0x637a8b].map((color,i)=>{
      const m=api.storyPerson(color,0xffedbe,1,{beard:i===2,register:false});
      api.add(m);m.position.set((i-1)*1.8,0,-4);m.visible=false;return m;
    });
    LEVEL.returning=false;
    if(window.SQJourney&&!LEVEL.excursion){
      const jesus=LEVEL.jesus=api.storyPerson(0xfff5dd,0x853d32,1.08,{register:false,beard:true,skin:0xab6c46,hair:0x402418});
      jesus.position.set(-3,.7,29);api.add(jesus);
      LEVEL.family[0].position.set(6,.7,9);
      LEVEL.family[0].visible=true;
      // The road bends around a cave cut into the left bank.
      const T=api.THREE;
      api.box({x:-7,z:-14.7,w:7,d:4,y:0,h:3.6,color:0x9e8265,tex:'stone',house:false});
      for(const side of [-1,1]){
        api.rock(-7+side*3,-13,1.8);
        api.rock(-7+side*2,-15,2.7);
      }
      bar(-7,1.16,-12.61,2.2,2.32,.2,0x211c22);
      const stone=LEVEL.stone=new T.Mesh(new T.CylinderGeometry(1.65,1.65,.62,20),api.texMat(0xb9a387,'stone'));
      stone.rotation.x=Math.PI/2;stone.position.set(-7,1.44,-12.1);api.add(stone);
      LEVEL.cloths=[.46,.72,.98,1.42].map((y,i)=>{
        const wrap=new T.Mesh(new T.CylinderGeometry(i===3?.36:.44,i===3?.36:.45,.23,12),api.texMat(0xeee4cf,'cloth'));
        wrap.position.y=y;LEVEL.family[2].add(wrap);return wrap;
      });
      for(const [x,z,h] of [[1,3,.65],[-2,0,1.25],[-5,-3,.65],[-2,-16,.75],[1,-19,1.48],[4,-22,.9]]){
        step(x,z,h,3,3);api.leaves([[x,z,h+.9]]);
      }
      // Two paths between the sisters and Jesus. Martha takes the middle steps.
      // Mary can turn up the terraced side street. Nobody has to jump to grieve.
      Object.assign(LEVEL,{called:false,callTime:undefined,view:null,bethany:null,homeCast:null});
      LEVEL.roadParts=null;
      LEVEL.friends=[0x865299,0x486c7b,0xb16e3c].map((c,i)=>{
        const m=api.storyPerson(c,0xf3daa9,1,{beard:i===1,register:false});
        m.position.set(-7+i*1.45,0,-7.4);api.add(m);return {name:['Neighbor','Mourner','Friend'][i],model:m};
      });
      // The house is set into the western bank so the camera can see into the cave.
      const homeX=-12.35,homeZ=-5;
      bar(homeX,1.64,homeZ,3.2,3.28,6.5,0xeed8ad);
      bar(homeX,3.42,homeZ,3.8,.3,7,0xb05d42);
      bar(homeX+1.61,1.25,homeZ,.11,2.5,1.65,0x48261e);
      for(const side of [-1,1])bar(homeX+1.61,1.9,homeZ+side*2,.1,.9,.9,0x7e5631);
      LEVEL.terrace=[[-2,-5.7,.8],[1.7,-4.4,1.65],[5,-.85,2.5],[6,3.72,1.52]].map(([x,z,h])=>{
        step(x,z,h,3.05,3.05);api.leaves([[x,z,h+1]]);
        const ring=disk(x,h+.025,z,1.35,.04,0x63bbea);
        ring.visible=false;return {x,z,h,ring};
      });
      api.interact({x:-7,z:-5,r:2.95,priority:24,label:'Martha · Call Mary quietly',
        available:()=>LEVEL.bethany==='mary',
        can:()=>api.canEnterSection()||'Come together with hands free.',
        use(){
          if(!api.enterSection(null,[-6.7,0,-5.25],'Martha’s house'))return;
          LEVEL.bethany='sisters';
          LEVEL.sister(api,1);
          LEVEL.terrace.forEach(t=>t.ring.visible=true);
          api.narrate('“The Master is come, and calleth for thee.” Mary hurried to Jesus. The mourners followed her.','John 11:28–31');
        }});
      api.interact({x:-7,z:-10,r:3,priority:24,label:'Take away the stone',
        available:()=>LEVEL.bethany==='stone',
        use(){LEVEL.bethany='opening';LEVEL.view=api.camZone({minX:-13,maxX:0,minZ:-13,maxZ:-5,focus:[-7,1,-10],height:5,back:8,pull:.8});LEVEL.openT=api.time;api.sfx('build');}});
      api.interact({x:-7,z:-10.25,r:3,priority:24,label:'Free him from the cloths',
        available:()=>LEVEL.bethany==='free',can:()=>api.canEnterSection()||'Put down what you are carrying.',
        use(){
          if(!api.enterSection(null,[-7,.05,-8.5],'Bethany'))return;
          LEVEL.cloths.forEach(m=>m.visible=false);LEVEL.bethany=null;
          LEVEL.view.pull=0;LEVEL.finishBethany();LEVEL.finishBethany=null;
        }});
    }
  },
  fieldEvent(api,when,done){
    if(!LEVEL.jesus||when!=='village')return false;
    LEVEL.finishBethany=done;
    const sign=LEVEL.stops[1].label;
    if(sign)sign.visible=false;
    const mary=LEVEL.family[1];
    mary.visible=true;mary.position.set(-7,0,-5);
    LEVEL.bethany='mary';
    LEVEL.jesus.position.set(3.65,.7,10);
    LEVEL.jesus.rotation.y=Math.PI;
    LEVEL.sister(api,0);
    api.story([{title:'Four days in the tomb',text:'Martha believed her brother would rise on the last day. Jesus said, “I am the resurrection, and the life.” Martha believed he was the Christ, the Son of God.',retelling:'John 11:17–27'}],
      ()=>api.toast('As Martha, cross the steps. Use Action at Mary’s door.',3200));
    return true;
  },
  sister(api,i){
    const martha=LEVEL.family[0];
    LEVEL.sisterCast=api.storyCast([{name:i?'Mary':'Martha',model:LEVEL.family[i]},...LEVEL.friends],{
      allowSwap:true,
      pose:()=>({expression:'worry',headPitch:LEVEL.bethany==='wept'?.4:.1}),
      companion:(j,p)=>i?[p.pos.x+(j-2)*1.7,p.pos.z-1.8-1.2*(j===2)]:[-7+(j-1)*1.45,-7.4],
      afterPose(m,j){
        if(j||LEVEL.bethany!=='wept'||!LEVEL.kneeling)return;
        if(m.position.y<.59||m.position.y>.88||Math.hypot(m.position.x-5.25,m.position.z-8.7)>2.45){
          LEVEL.kneeling=false;
          m.userData.storyActor.feet.forEach(f=>f.visible=true);m.userData.storyActor.rig.position.y=0;return;
        }
        const a=m.userData.storyActor;
        m.rotation.y=Math.atan2(3.65-m.position.x,10-m.position.z);
        a.rig.position.y=-.27;a.rig.rotation.x=.29;
        a.feet.forEach(f=>f.visible=false);
      }
    });
    if(i){martha.visible=true;martha.position.set(-6,0,-6.3);}
  },
  playHint(){
    return ({mary:'As Martha · Action at Mary’s door',sisters:'Run to Jesus as Mary · Blue steps or street',wept:'Jesus wept.',stone:'Action by the tomb · Take away the stone',opening:'Watch the tomb.',free:'Action beside Lazarus · Free him from the cloths'})[LEVEL.bethany]||'';
  },
  visit(api,dt){
    const [martha,mary,lazarus]=LEVEL.family,jesus=LEVEL.jesus;
    const move=(m,x,z)=>{
      const d=Math.hypot(x-m.position.x,z-m.position.z),k=d?Math.min(1,dt*5/d):0;
      if(d>.1)m.rotation.y=Math.atan2(x-m.position.x,z-m.position.z);
      m.position.x+=(x-m.position.x)*k;m.position.z+=(z-m.position.z)*k;
      m.position.y=api.groundAt(m.position.x,m.position.z);
      api.posePerson(m,{dt,stride:d>.1?.8:0,expression:'listen'});
    };
    if(LEVEL.bethany==='mary')return;
    if(LEVEL.bethany==='sisters'){
      for(const t of LEVEL.terrace)if(t.ring.visible&&api.near(t.x,t.z,2).some(p=>p.onGround&&Math.abs(p.pos.y-t.h)<.13)){
        t.ring.visible=false;
        if(LEVEL.terrace.every(s=>!s.ring.visible))api.teamDiscovery('sister-terrace','Bethany terraces');
      }
      move(martha,1.5,6);
      if(api.near(4.4,9,3.75).some(p=>p.onGround&&p.pos.z>=5.7)&&api.canEnterSection()&&api.enterSection(null,[5.25,.7,8.7],'Outside Bethany')){
        LEVEL.bethany='wept';LEVEL.kneelAt=api.time;
        // Draw the resting pose only at his feet. A child may keep moving.
        LEVEL.kneeling=true;
        LEVEL.terrace.forEach(t=>t.ring.visible=false);
        jesus.rotation.y=2.26;
        LEVEL.prayer=api.camZone({minX:0,maxX:10,minZ:4,maxZ:15,focus:[4.3,1.35,9],height:3.6,back:6,pull:.9});
        api.narrate('Mary fell at his feet. “Lord, if thou hadst been here, my brother had not died.”','John 11:32');
      }
      return;
    }
    if(LEVEL.bethany==='wept'){
      api.posePerson(jesus,{dt,expression:'worry',headPitch:.38});
      if(api.time-LEVEL.kneelAt<2.3)return;
      LEVEL.bethany='stone';LEVEL.prayer.pull=0;
      const a=mary.userData.storyActor;a.rig.position.y=0;a.feet.forEach(f=>f.visible=true);
      LEVEL.onPlay(api);
      LEVEL.friends.forEach(({model})=>model.visible=true);mary.visible=true;
      api.story([{title:'Jesus wept',text:'Jesus saw them weeping. He asked where they had laid Lazarus. Jesus wept. At the cave he asked them to take the stone away. Martha warned of the smell after four days.',retelling:'John 11:33–40'}]);
      return;
    }
    LEVEL.friends.forEach(({model},i)=>move(model,-3+i*1.35,-6.5));
    move(jesus,-4,-9);move(martha,-8.7,-7);move(mary,-9.4,-9);
    if(LEVEL.bethany!=='opening')return;
    const t=api.time-LEVEL.openT,k=Math.min(1,t/2);
    LEVEL.stone.position.x=-7-3*k;LEVEL.stone.rotation.y=1.9*k;
    if(t>=2&&!LEVEL.called){
      LEVEL.called=true;
      api.story([{title:'Lazarus, come forth!',text:'Jesus thanked his Father for hearing him. Then he called out in a loud voice, “Lazarus, come forth.”',retelling:'John 11:41–43'}],
        ()=>{LEVEL.callTime=api.time;api.sfx('chime');});
    }
    if(LEVEL.callTime===undefined)return;
    const walk=Math.min(1,(api.time-LEVEL.callTime)/2.65);
    lazarus.visible=true;lazarus.position.set(-7,0,-12+walk*1.75);
    api.posePerson(lazarus,{dt,stride:.45,expression:'wonder'});
    if(walk===1){
      LEVEL.bethany='free';
      api.toast('Lazarus came out alive! Jesus told them to release him.',4000);
    }
  },
  onPlay(api){
    if(!LEVEL.jesus)return;
    LEVEL.roadParts??=['Thomas','Disciple 1','Disciple 2','Disciple 3'].map((name,i)=>({
      name,robe:[0x68518a,0x547359,0x335f82,0x97402a][i],scarf:0xecc991
    })).map(p=>({...p,model:api.storyPerson(p.robe,p.scarf,1,{register:false,beard:true})}));
    LEVEL.roadCast=api.storyCast(LEVEL.roadParts,{allowSwap:true});
  },
  afterEpisode(api){
    LEVEL.returning=true;
    if(LEVEL.jesus){
      LEVEL.roadCast.end();
      LEVEL.jesus.visible=false;
      const [martha,mary,lazarus]=LEVEL.family;
      LEVEL.homeCast=api.storyCast([{name:'Lazarus',model:lazarus},{name:'Martha',model:martha},
        {name:'Mary',model:mary},{name:'Neighbor',robe:0x684875,scarf:0xead38f}],{
        allowSwap:true,companion:(i,p)=>i===1||i===2?[p.pos.x+(i===1?-1.45:1.45),p.pos.z+1.2]:null,
        pose:()=>({expression:'wonder'})
      });
      api.toast('Jesus gave Lazarus life! Just for our game, walk home as Lazarus and his family.',4500);
    }else api.toast('Just for our game · Walk back with the family to the blue step.',3600);
  },
  update(api,dt){
    if(LEVEL.bethany)return LEVEL.visit(api,dt);
    const i=api.taskCount('village')+api.taskCount('home'),ps=api.activePlayers();
    if(LEVEL.jesus&&!LEVEL.returning&&ps.length){
      const m=LEVEL.jesus;
      const z=i?Math.max(10.5,Math.min(29,...ps.map(p=>p.pos.z))-1.7):29;
      const x=-3+7*(29-z)/18.5;
      const d=Math.hypot(m.position.x-x,m.position.z-z),u=d>.02?Math.min(1,dt*8/d):1;
      m.position.x+=(x-m.position.x)*u;m.position.z+=(z-m.position.z)*u;
      m.position.y=api.groundAt(m.position.x,m.position.z);
      m.rotation.y=d>.2?Math.atan2(x-m.position.x,z-m.position.z):0;
      api.posePerson(m,{dt,stride:d>.2?.85:0,expression:'listen'});
    }
    if(LEVEL.returning&&!LEVEL.homeCast&&ps.length){
      const z=Math.max(-31,Math.min(-4,...ps.map(p=>p.pos.z))+2);
      LEVEL.family.forEach((m,j)=>{
        m.visible=true;
        const moving=m.position.z>z;
        if(moving)m.position.z=Math.max(z,m.position.z-dt*6.5);
        m.position.x=-4+(j-1)*1.85;
        api.posePerson(m,{dt,stride:moving?.8:0,expression:'calm'});
      });
    }
    LEVEL.stops.forEach(({ring},j)=>ring.material.color.setHex(j<i?0x65df90:j===i?0x58e1ff:0x93785b));
    const s=LEVEL.stops[i];
    if(!s||!ps.some(p=>p.onGround&&Math.abs(p.pos.y-.7)<.21&&Math.hypot(p.pos.x-s.x,p.pos.z-s.z)<2.3))return;
    if(i===2){
      if(LEVEL.homeCast){
        LEVEL.homeCast.end();
        LEVEL.family.forEach((m,j)=>{m.visible=true;m.position.set(-5.4+j*1.6,0,-28);m.rotation.y=1.18;});
      }
      api.task('home');return;
    }
    api.task('village');
    if(i===0)api.toast('The disciples went with Jesus. Follow the road to Bethany.',3000);
    else if(!window.SQJourney)api.story([{title:'At the tomb',text:'Jesus wept. They moved the stone. Jesus called Lazarus out and the dead man came out alive. Jesus told the people to free him from the cloths.'}],()=>LEVEL.afterEpisode(api));
  },
  objective(api){if(LEVEL.bethany)return ({mary:[-7,2,-5],sisters:[5,2,9],stone:[-7,2,-10],free:[-7,2,-10]})[LEVEL.bethany]||null;const s=LEVEL.stops[api.taskCount('village')+api.taskCount('home')];return s?[s.x,2,s.z]:[0,2,-38];},
  finale:{beacon:[0,2,-38],message:'Jump onto the open Bible beyond the arch.',inZone(p){return Math.hypot(p.pos.x,p.pos.z+38)<5.8;}}
};
