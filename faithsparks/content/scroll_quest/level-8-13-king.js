// Save IDs remain stable. The original Tree of Life still has the key 8-9.
const LEVEL = {
  id: '8-13',
  world: 'World 8-12',
  title: 'The King and the Books',
  bibleConnection: { passage: 'Revelation 19–20', text: 'John saw Jesus return as King. He judges justly. Satan is defeated, the dead are raised for judgment and the book of life is opened. This is a serious part of the vision.' },
  time: 'sunset', trails: true, leafIcon: '⭐', leafShape: 'star', leafColor: 0xffcf55,
  spawn: [0,48], bounds: {minX:-20,maxX:20,minZ:-45,maxZ:53},
  startMessage: 'Follow John’s vision from one lookout to the next. Watch what changes beyond the steps.',
  intro: [{ text: 'And he hath on his vesture and on his thigh a name written, KING OF KINGS, AND LORD OF LORDS.', ref: 'Revelation 19:16' }],
  introStory: [
    { title: 'In our game', text: 'Climb three terraces to see pictures from John’s vision. We listen to what Jesus does. No player judges anyone or earns a place in the book of life.' }
  ],
  tasks: [
    { id: 'look', icon: '📖', label: 'Read the three lookout banners', total: 3 }
  ],
  memoryVerse: { text: 'And he hath on his vesture and on his thigh a name written, KING OF KINGS, AND LORD OF LORDS.', ref: 'Revelation 19:16' },
  ending: {
    verse: { text: 'And I saw the dead, small and great, stand before God; and the books were opened: and another book was opened, which is the book of life: and the dead were judged out of those things which were written in the books, according to their works.', ref: 'Revelation 20:12' },
    message: 'Evil does not have the last word. Next John saw a new heaven and a new earth, where God will live with His people.'
  },
  quiz: [
    { q: 'What title did John see on the rider?', ref: 'Revelation 19:16', options: ['King of kings and Lord of lords', 'Governor of Rome', 'Captain of a ship'], answer: 0, explain: 'The rider is Jesus.' },
    { q: 'What finally happened to the devil?', ref: 'Revelation 20:10', options: ['He won', 'He was thrown into the lake of fire', 'He became king'], answer: 1, explain: 'The devil will never defeat God.' },
    { q: 'What other book was opened?', ref: 'Revelation 20:12', options: ['A book of maps', 'A book of scores', 'The book of life'], answer: 2, explain: 'John saw the dead judged according to their works.' }
  ],
  music: { bpm: 76, notes: [62, 69, 65, 64, 62, 65, 69, 72, 70, 67, 65, 64, 62, 65, 69, 74], bass: [38, 41, 38, 45, 46, 41, 38, 45] },
  terrain(){return 0;},
  groundColor(x,z){return Math.abs(x-2*Math.sin(z*.16))<3.5?0xcfb48d:0x808796;},
  build(api){
    const court=api.visionCourt(0xd8cabc,0x765294,-1);
    const {bar,step,sign,gold,star}=court;
    const trail=[];
    LEVEL.posts=[
      ['The faithful rider','19:11–16','John saw Jesus riding a white horse. He judges and makes war in righteousness. He is King of kings and Lord of lords.'],
      ['The battle','19:19–21','The beast and the false prophet were thrown alive into the lake of fire. The others who fought against the rider were killed.'],
      ['The last rebellion','20:1–10','Satan was bound for a thousand years. When released, he deceived the nations again. Fire came down, and the devil was thrown into the lake of fire forever.']
    ].map(([name,ref,text],i)=>{
      const z=!i&&LEVEL.liveOpening?70:34-28*i,x=[-4,4,0][i],y=i+2;
      const stairs=[];
      for(let k=0;k<y;k++){
        const u=x+(i===0?0:i===1?-k:k%2?2:-2),v=z+k*3.5;
        step(u,v,y-k,4.8,3.5);
        bar(u,y-k+.02,v+1.54,4.6,.04,.27,gold);
        stairs.unshift([u,y-k,v]);trail.push([u,v,y-k+1]);
      }
      const [u,,v]=stairs.at(-1);
      trail.push([u,v-4],[0,v-9],[0,v-13]);
      const pole=bar(u,y+2,v-1.55,.16,4,.16,gold);
      const flag=bar(u+1,y+3.3,v-1.55,2,1.35,.1,0x743580);
      const banner=sign(u,y+2,v-1.4,name,'Revelation '+ref);
      const light=star(u,y+4.45,v-1.55,.54);light.visible=false;
      const post={stairs,light,banner,pole};
      if(window.SQJourney){
        flag.visible=false;
        const T=api.THREE,view=new T.Group();view.position.set(u,y+1,v-5);api.add(view);view.visible=false;
        function part(x,y,z,w,h,d,c){
          const m=new T.Mesh(new T.BoxGeometry(w,h,d),api.mat(c));m.position.set(x,y,z);view.add(m);return m;
        }
        if(!i){
          const ride=post.mount=api.visionRider([0xfffcf5,0xded8c7,0xf9f5e7],0xfff7df,0xb48538);
          ride.group.rotation.y=-.62;view.add(ride.group);
          for(let j=0;j<3;j++){
            const crown=new T.Mesh(new T.CylinderGeometry(.421+j*.025,.411,.098,14),api.mat(j===1?0xbf6c26:gold));
            crown.position.y=1.719+j*.109;ride.rider.add(crown);
          }
        }else if(i===1){
          // The beast and false prophet's defeat, followed by the binding in 20:1–3.
          for(let j=-3;j<=3;j++){
            for(let k=0;k<3;k++){
              const flame=new T.Mesh(new T.ConeGeometry(.55-.09*k,1.69-.18*k,9),api.mat([0xb33225,0xe86721,0xffc53c][k]));
              flame.position.set(j*.79+.16*Math.cos(j*k),-.24+.34*Math.sin(3*j+k)-k*.18,-1+k*.36);
              flame.rotation.z=Math.sin(2*j+k)*.26;view.add(flame);
            }
          }
          part(0,-1.1,-1,6.27,.34,1.87,0xa83026);
          for(let j=0;j<12;j++){
            const link=new T.Mesh(new T.TorusGeometry(.43,.095,6,14),api.mat(0x574570));
            (post.links??=[]).push(link);link.rotation.x=j%2?1.04:0;link.position.set((j-5.5)*.69,1+Math.abs(j-5.5)*.28,0);view.add(link);
          }
        }else{
          for(let j=0;j<3;j++)part(0,-1+j*.33,0,5.2-j*.55,.4,3.82-j*.54,0xebe3d0);
          part(0,2,-.9,2.4,3.25,.5,0xfffbef);part(0,1,0,3,.46,2,0xfffbef);
          part(0,3.72,-.91,2.95,.16,.61,gold);
          for(const a of [-1,1]){
            part(a*1.31,1.92,-.84,.18,3.62,.31,gold);
            part(a*1.2,1.21,0,.46,1.5,2,0xfff8ec);
            part(a*1.2,1.98,0,.52,.14,2.16,gold);
            part(a*1.18,.24,.05,.48,1,.71,0xfff8ec);
            // Separate bindings, folded paper and gold page edges.
            part(a*1.08,.62,1.54,2.1,.16,1.41,a<0?0x8e354d:0x2e6d76);
            part(a*1.08,.26,1.54,1.66,.6,1.23,0xc4a167);
            for(const side of [-1,1]){
              const page=part(a*1.08+side*.496,.79,1.54,.99,.16,1.29,0xfff1cb);
              page.rotation.z=side*.107;
              for(let j=0;j<4;j++){
                const line=part(page.position.x,.872,1.12+.23*j,.74-.08*(j%2),.025,.048,0x856942);
                line.rotation.z=page.rotation.z;
              }
            }
            part(a*1.08,.79,2.18,.087,.07,.44,0xd69541);
          }
        }
        post.view=view;
        if(i===2){
          view.position.set(5,1,-36);
          post.approach=[[1,-26,3],[4,-28,2],[5,-31,1]];
          for(const [x,z,h] of post.approach){
            step(x,z,h,3.1,3.1);
            bar(x,h+.035,z,2.2,.07,.32,gold);
          }
          const board=post.board=sign(5,3,-33,'The books','Revelation 20:11–15');
          if(board)board.visible=false;
          api.interact({x:5,y:1,z:-31,r:2.1,vRange:.65,label:'Hear what John saw',
            available:()=>light.visible&&!LEVEL.books,
            use(){
              if(LEVEL.books)return;
              LEVEL.books=true;
              if(board)board.visible=false;
              api.task('books');
              api.story([{scene:'throne',title:'The great white throne',text:'The dead, great and small, stood before the throne. Books were opened, including the book of life. God judged each person according to their deeds.',retelling:'Revelation 20:11–13'},
                {scene:'judgment',title:'The second death',text:'Death and hell were thrown into the lake of fire. This is the second death. Anyone whose name was not in the book of life was thrown into the lake of fire.',retelling:'Revelation 20:14–15'}]);
            }});
        }
      }
      api.interact({x:u,y,z:v,r:2,vRange:.65,label:window.SQJourney?'Look out · '+name:'Read · '+name,
        available:()=>!light.visible&&(!i||LEVEL.posts[i-1].light.visible),
        use(){
          if(post.observed)return;
          if(post.view){
            post.view.visible=true;post.start=api.time;
            pole.visible=false;if(banner)banner.visible=false;
          }
          post.observed=true;light.visible=true;flag.material=light.material;api.task('look');api.bell(i+2);
          if(!LEVEL.liveOpening){api.story([{title:name+' · Revelation '+ref,text}]);return;}
          light.visible=false;
          const pages=[
            [{scene:'king',title:name,text:'Heaven opened. The rider on a white horse was called Faithful and True. He judges and makes war in righteousness. His name is the Word of God.',retelling:'Revelation 19:11–13'}],
            [{scene:'battle',title:name,text,retelling:'Revelation 19:19–21'},
             {scene:'chain',title:'An angel with a great chain',text:'The angel seized the dragon, the devil, bound him for a thousand years and shut him in the bottomless pit. He could no longer deceive the nations until that time was over.',retelling:'Revelation 20:1–3'}],
            [{scene:'camp',title:name,text:'When the thousand years ended, Satan was released. He deceived the nations and gathered them for battle. They surrounded the camp of God’s people and the beloved city.',retelling:'Revelation 20:7–9'},
             {scene:'fire',title:'The rebellion ended',text:'Fire came down from God out of heaven and consumed them. The devil was thrown into the lake of fire, to be tormented day and night forever.',retelling:'Revelation 20:9–10'}]
          ][i];
          api.story(pages,()=>{
            light.visible=true;
            if(!i){
              LEVEL.launched=true;LEVEL.cloud.mesh.visible=true;
              api.narrate('The armies of heaven followed him on white horses, clothed in clean white linen. He is King of kings and Lord of lords.','Revelation 19:14–16');
              api.toast('Ride the cloud in our game, or follow the gold trail beside it.',3600);
            }else if(i===1){
              api.narrate('John saw thrones. Those killed for their witness to Jesus, who had refused the beast and its mark, lived and reigned with Christ for a thousand years.','Revelation 20:4–6');
            }else{
              if(post.board)post.board.visible=true;
              api.toast('Follow the steps down to the open books.',3500);
            }
          });
        }});
      return post;
    });
    if(LEVEL.liveOpening)buildLookouts(api,court,trail);
    api.leaves(trail);
  },
  update(api,dt){if(LEVEL.liveOpening)moveLookouts(api,dt);},
  playHint(){
    const l=LEVEL;
    if(!l.liveOpening)return '';
    if(l.posts[2].light.visible)return l.books?'Jump onto the Bible':'Jump down the gold steps · Action by the books';
    if(l.posts[1].light.visible)return 'Follow the links or stay beside them · Action at the last lookout';
    if(l.launched&&l.distance<48&&!l.bank)return l.aboard.size?'Jump into the gold stars as they pass':'Jump onto the cloud or follow the gold trail';
    return 'Action at the top of the lookout';
  },
  objective(){
    const s=LEVEL.posts.find(s=>!s.light.visible);
    if(!s)return LEVEL.posts[2].view&&!LEVEL.books?[5,2,-31]:null;
    const [x,y,z]=s.stairs.at(-1);return [x,y+1,z];
  },

  finale: {
    beacon:[0,2,-38],
    message:'Jump onto any Bible page for the reading. Your first landing counts.',
    inZone(p){return Math.hypot(p.pos.x,p.pos.z+38)<5.8;},
    onStart(){LEVEL.cast?.end();},
    onUpdate(api,t){
      if(t>.4&&!this.read){
        this.read=true;
        api.story([
          { title: 'The great white throne', text: 'John saw the dead, great and small, stand before God. The books were opened. God judged each person according to what they had done.' },
          { title: 'The second death', text: 'Death and hell were thrown into the lake of fire. John calls this the second death. Anyone whose name was missing from the book of life was thrown into the lake of fire too. Read Revelation 20:14–15.' },
          { title: 'What John saw next', text: 'Evil does not have the last word. Next John saw a new heaven and a new earth, where God will live with His people.' },
          { text: 'And I saw the dead, small and great, stand before God; and the books were opened: and another book was opened, which is the book of life: and the dead were judged out of those things which were written in the books, according to their works.', ref: 'Revelation 20:12' }
        ].slice(window.SQJourney?2:0),()=>{this.returned=api.time;});
      }
      return this.returned!==undefined&&api.time-this.returned>1.5;
    }
  }
};

if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  const l=LEVEL;
  l.liveOpening=true;l.props=false;l.startMessage='';l.bounds.maxZ=89;l.spawn=[0,83];
  l.onPlay=api=>{
    l.cast=api.visionReaders();
    api.narrate('John saw many more visions, including the fall of Babylon. A great multitude praised God. Then John saw heaven open. Climb to the lookout as John.','Revelation 18–19:11');
  };
  l.readingShot=(api,page)=>({
    king:[-4.19,4.49,64.48,6.23,.22,.27],battle:[4.31,3.94,.58,10.23,.28,-.45],
    chain:[3.32,5.35,.52,8.57,.19,.61],camp:[9.17,1.68,-22.3,10.9,.49,.46],
    fire:[9.17,1.53,-22.11,10.44,.42,.48],
    throne:[5,2.39,-35.87,8.2,.31,.73],judgment:[4.81,2,-35.68,6.79,.54,-.24]
  })[page.scene];
  l.animateReading=(api,page,t)=>{
    const [r,c]=l.posts;
    if(page.scene==='king'){
      for(const a of l.skymarks)a.arc.visible=a.glow.visible=false;
      l.cloud.mesh.visible=false;
    }
    if(page.scene==='king'){
      r.view.position.set(-3.5-Math.min(t,.9),3,64.57);
      r.mount.group.rotation.y=-.21;r.mount.pace(Math.min(t,.9));
    }
    if(page.scene==='chain')for(const [i,m] of c.links.entries())m.rotation.y=Math.sin(Math.min(t,2)*3+i)*.21;
    if(['camp','fire'].includes(page.scene)){
      l.settlement.visible=true;
      for(const [i,m] of l.burst.entries()){
        m.visible=page.scene==='fire';
        m.position.y=1.18-(i%2)*.42+Math.max(0,6.5-7*t)+.26*Math.sin(i*4+t*4);
      }
    }
  };
  LEVEL.tasks.push({id:'books',icon:'📖',label:'Hear about the book of life',total:1,lockedUntil:'look'});
}


// A moving viewpoint for John and the readers, never control over the rider.
// The lower bank reconnects at both ends. Missing a star cannot block the story.
function buildLookouts(api,{bar,disk,star,gold},trail){
  const T=api.THREE,l=LEVEL;
  l.distance=0;l.aboard=new Set();
  const at=l.track=s=>[-4+s/8+2.23*Math.sin(s*.15),.66+3.92*Math.sin(s*Math.PI/48),65-s];
  const cloud=l.cloud=api.mover({w:6.34,d:5.12,h:.54,color:0xcee6ed,path:()=>at(l.distance)});
  for(let j=0;j<14;j++){
    const a=j*2*Math.PI/14;
    const puff=new T.Mesh(new T.SphereGeometry(.84,10,7),api.mat(j%2?0xfffcf3:0xe3eef8));
    puff.scale.set(1,.63,1);puff.position.set(2.69*Math.cos(a),-.15,2.15*Math.sin(a));cloud.mesh.add(puff);
  }
  const band=new T.Mesh(new T.BoxGeometry(6.44,.11,5.17),api.mat(gold));band.position.y=.11;cloud.mesh.add(band);
  l.skymarks=[6,14.75,23.5,32.25,41].map(s=>{
    const [x,y,z]=at(s),glow=star(x,y+3.01,z,.49,0xffda3a);
    const arc=new T.Mesh(new T.TorusGeometry(1.13,.083,6,22),api.mat(0xffee99));
    arc.position.copy(glow.position);api.add(arc);
    glow.visible=arc.visible=false;return {s,glow,arc};
  });
  for(let j=0;j<11;j++)trail.push([5.88+1.44*Math.cos(j*.79),64-4.46*j,1]);
  const road=l.links=[[-.18,2.95,2.15],[-4.37,.74,1.32],[-7.43,-2.13,2.3],[-4.02,-4.58,3.11],[-.41,-2.37,3.98],
    [3.78,-4.58,3.05],[7.93,-6.5,2.14],[4.31,-8.71,1.63],[.35,-8.35,1.22]];
  for(const a of road){
    const [x,z,h]=a;
    a.pad=api.box({x,z,w:2.87,d:2.86,y:h-.41,h:.41,color:0x82749e,house:false});
    const ring=a.ring=new T.Mesh(new T.TorusGeometry(.99,.096,6,16),api.mat(gold));
    ring.position.set(x,h+.058,z);ring.rotation.x=-Math.PI/2;ring.scale.y=.66;api.add(ring);
    api.leaves([[x,z,h+.97]]);
  }
  const camp=l.settlement=new T.Group();camp.visible=false;camp.position.set(9.41,0,-22.4);api.add(camp);
  l.burst=[];
  const part=(geo,c,x,y,z)=>{
    const m=new T.Mesh(geo,api.mat(c));m.position.set(x,y,z);camp.add(m);return m;
  };
  for(const d of [-1,1])for(let k=0;k<3;k++){
    const cloth=d<0?0xfff2da:0xf1c393,x=d*1.16,z=k*1.74-1.85;
    part(new T.BoxGeometry(1.43,.82,1.27),cloth,x,.41,z);
    part(new T.BoxGeometry(.43,.76,.12),0x754b38,x,.4,z+.64);
    for(const side of [-1,1])part(new T.BoxGeometry(1.13,.119,1.51),cloth,x+side*.435,1.16,z).rotation.z=-side*.67;
  }
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7,x=3.61*Math.cos(a),z=3.63*Math.sin(a);
    const f=part(new T.ConeGeometry(.43,2.21,8),i%2?0xed5e27:0xffb524,x,1.28,z);
    f.visible=false;l.burst.push(f);
    f.rotation.z=.33*Math.cos(i*2);
    const core=part(new T.ConeGeometry(.29,1.45,7),0xffef93,x+.16,1.03,z+.14);
    core.rotation.z=-.22*Math.cos(i*3);core.visible=false;l.burst.push(core);
    part(new T.BoxGeometry(.12,1.22,.12),0x67394b,x,.61,z);
    part(new T.BoxGeometry(.56,.51,.11),0x7e2941,x+.18,1.14,z);
  }
}
function moveLookouts(api,dt){
  const l=LEVEL;
  if(!l.launched)return;
  const ps=api.activePlayers(),m=l.cloud,r=l.posts[0],k=l.distance;
  for(const p of ps)if(p.standingOn===m.platform&&p.onGround)l.aboard.add(p);
  for(const p of l.aboard)if(!ps.includes(p)||p.carriedBy||p.pos.y<m.platform.top-.34||
    (p.onGround&&p.standingOn!==m.platform)||Math.abs(p.pos.x-m.pos.x)>3.43||Math.abs(p.pos.z-m.pos.z)>2.79)l.aboard.delete(p);
  if(k<48&&l.aboard.size){
    l.distance=Math.min(48,k+dt*4.53);
    const before=l.track(k),after=l.track(l.distance);
    // The engine carries grounded passengers. Airborne readers keep
    // the horizontal motion only until they clear the edge of the cloud.
    for(const p of l.aboard)if(!p.onGround){
      p.pos.x+=after[0]-before[0];p.pos.z+=after[2]-before[2];
    }
  }
  const progress=l.progress=Math.min(1,Math.max(l.progress||0,l.distance/48,...ps.map(p=>(65-p.pos.z)/48)));
  l.bank=progress>.95;
  const [x,y,z]=l.track(48*progress);
  r.view.position.set(x-4.97,y+1.48,z-1.89);
  r.mount.group.rotation.y=Math.PI+.19*Math.sin(progress*11.52);r.mount.pace(progress*11.52);
  for(const a of l.skymarks){
    const ahead=a.s-k;
    a.glow.visible=a.arc.visible=l.aboard.size>0&&!a.hit&&ahead<14&&ahead>-2.45;
    if(!a.glow.visible)continue;
    a.glow.rotation.y=api.time*2.41;
    if(Math.abs(ahead)<1.27&&[...l.aboard].some(p=>!p.onGround&&p.pos.y>m.platform.top+1.01)){
      a.hit=true;api.bell(2+l.skymarks.indexOf(a));api.puff(a.glow.position.x,a.glow.position.y,a.glow.position.z,0xffe692,7);
      if(l.skymarks.every(b=>b.hit))api.teamDiscovery('sky','Five sky stars');
    }
  }
  if(l.posts[1].light.visible)for(const b of l.links)if(!b.hit&&ps.some(p=>p.onGround&&p.standingOn===b.pad.platform)){
    b.hit=true;b.ring.material=api.mat(0x73dfc9);api.bell(3);api.puff(b[0],b[2],b[1],0xffedb3,4);
    if(l.links.every(a=>a.hit))api.teamDiscovery('links','Across the links');
  }
}
