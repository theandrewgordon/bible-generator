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
    const {bar,step,sign,gold,star}=api.visionCourt(0xd8cabc,0x765294,-1);
    const trail=[];
    LEVEL.posts=[
      ['The faithful rider','19:11–16','John saw Jesus riding a white horse. He judges and makes war in righteousness. He is King of kings and Lord of lords.'],
      ['The battle','19:19–21','The beast and the false prophet were thrown alive into the lake of fire. The others who fought against the rider were killed.'],
      ['The last rebellion','20:1–10','Satan was bound for a thousand years. When released, he deceived the nations again. Fire came down, and the devil was thrown into the lake of fire forever.']
    ].map(([name,ref,text],i)=>{
      const z=34-28*i,x=[-4,4,0][i],y=i+2;
      const stairs=[];
      for(let k=0;k<y;k++){
        const u=x+(i===0?0:i===1?-k:k%2?2:-2),v=z+k*3.5;
        step(u,v,y-k,4.8,3.5);
        bar(u,y-k+.02,v+1.54,4.6,.04,.27,gold);
        stairs.unshift([u,y-k,v]);trail.push([u,v,y-k+1]);
      }
      const [u,,v]=stairs.at(-1);
      trail.push([u,v-4],[0,v-9],[0,v-13]);
      bar(u,y+2,v-1.55,.16,4,.16,gold);
      const flag=bar(u+1,y+3.3,v-1.55,2,1.35,.1,0x743580);
      sign(u,y+2,v-1.4,name,'Revelation '+ref);
      const light=star(u,y+4.45,v-1.55,.54);light.visible=false;
      const post={stairs,light};
      if(window.SQJourney){
        flag.visible=false;
        const T=api.THREE,view=new T.Group();view.position.set(u,y+1,v-5);api.add(view);view.visible=false;
        function part(x,y,z,w,h,d,c){
          const m=new T.Mesh(new T.BoxGeometry(w,h,d),api.mat(c));m.position.set(x,y,z);view.add(m);return m;
        }
        if(!i){
          const horse=api.animalMesh('horse');
          horse.traverse(m=>{
            if(![0xa0663a,0x8a5530,0x7a4a2a,0x3b2414].includes(m.material?.color?.getHex()))return;
            m.material=m.material.clone();
            m.material.color.setHex(m.material.color.getHex()===0xa0663a?0xfffbee:0xd9d4c6);
          });
          horse.rotation.y=1.25;horse.position.y=-.24;view.add(horse);
          const rider=api.storyPerson(0xfaf6ee,0xc48727,1.23,{beard:true,register:false});rider.position.y=1.38;view.add(rider);
          for(let j=0;j<3;j++)part(0,3.42+j*.11,0,.85,.085,.85,0xffc235);
        }else if(i===1){
          // The beast and false prophet's defeat, followed by the binding in 20:1–3.
          for(let j=-3;j<=3;j++){
            const flame=new T.Mesh(new T.ConeGeometry(.54,1.65,7),api.mat(j%2?0xf57828:0xffb240));
            flame.position.set(j*.79,-.1+Math.sin(j)*.2,-1);view.add(flame);
          }
          for(let j=0;j<12;j++){
            const link=new T.Mesh(new T.TorusGeometry(.43,.095,6,14),api.mat(0x574570));
            link.rotation.x=j%2?1.04:0;link.position.set((j-5.5)*.69,1+Math.abs(j-5.5)*.28,0);view.add(link);
          }
        }else{
          part(0,2,-.9,2.4,3.25,.5,0xfffbef);part(0,1,0,3,.46,2,0xfffbef);
          for(const a of [-1,1]){
            part(a*1.2,1.3,0,.46,1.5,2,0xf7cb72);
            part(a*1.05,.64,1.6,2.08,.33,1.46,0x90375a);
            part(a*1.05,.86,1.6,2,.14,1.4,0xffefa7);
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
          sign(5,3,-33,'The books','Revelation 20:11–15');
          api.interact({x:5,y:1,z:-31,r:2.1,vRange:.65,label:'Hear what John saw',
            available:()=>light.visible&&!LEVEL.books,
            use(){
              if(LEVEL.books)return;
              LEVEL.books=true;
              api.task('books');
              api.story([{title:'The great white throne',text:'The dead, great and small, stood before the throne. Books were opened, including the book of life. God judged each person according to their deeds.',retelling:'Revelation 20:11–13'},
                {title:'The second death',text:'Death and hell were thrown into the lake of fire. This is the second death. Anyone whose name was not in the book of life was thrown into the lake of fire.',retelling:'Revelation 20:14–15'}]);
            }});
        }
      }
      api.interact({x:u,y,z:v,r:2,vRange:.65,label:window.SQJourney?'Look out · '+name:'Read · '+name,
        available:()=>!light.visible&&(!i||LEVEL.posts[i-1].light.visible),
        use(){if(post.view){
          post.view.visible=true;post.start=api.time;
          if(i===2)api.toast('Follow the steps down to the open books.',3500);
        }light.visible=true;flag.material=light.material;api.task('look');api.bell(i+2);api.story([{title:name+' · Revelation '+ref,text}]);}});
      return post;
    });
    api.leaves(trail);
  },
  update(api){
    const rider=LEVEL.posts[0];
    if(!rider.view?.visible||SQ.state.gentleMotion)return;
    const t=Math.min(1,(api.time-rider.start)/4);
    rider.view.position.x=-10+12*t;
    rider.view.position.y=3+.16*Math.abs(Math.sin(t*18));
  },
  playHint(){return LEVEL.posts?.[2]?.view?.visible&&!LEVEL.books?'Jump down the gold steps. Action by the books.':'';},
  objective(){const s=LEVEL.posts.find(s=>!s.light.visible);if(!s)return LEVEL.posts[2].view&&!LEVEL.books?[5,2,-31]:null;const [x,y,z]=s.stairs.at(-1);return [x,y+1,z];},

  finale: {
    beacon:[0,2,-38],
    message:'Jump onto any Bible page for the reading. Your first landing counts.',
    inZone(p){return Math.hypot(p.pos.x,p.pos.z+38)<5.8;},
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
  LEVEL.tasks.push({id:'books',icon:'📖',label:'Hear about the book of life',total:1,lockedUntil:'look'});
}
