// Save IDs remain stable. The original Tree of Life still has the key 8-9.
const LEVEL = {
  id: '8-13',
  world: 'World 8-12',
  title: 'The King and the Books',
  bibleConnection: { passage: 'Revelation 19–20', text: 'John saw Jesus return as King. He judges justly. Satan is defeated, the dead are raised for judgment and the book of life is opened. This is a serious part of the vision.' },
  time: 'sunset', trails: true, leafIcon: '⭐', leafShape: 'star', leafColor: 0xffcf55,
  spawn: [0,48], bounds: {minX:-20,maxX:20,minZ:-45,maxZ:53},
  startMessage: 'Find the gold stairs. Jump onto each lookout and read its banner.',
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
      api.interact({x:u,y,z:v,r:2,vRange:.65,label:'Read · '+name,
        available:()=>!light.visible&&(!i||LEVEL.posts[i-1].light.visible),
        use(){light.visible=true;flag.material=light.material;api.task('look');api.bell(i+2);api.story([{title:name+' · Revelation '+ref,text}]);}});
      return post;
    });
    api.leaves(trail);
  },
  objective(){const s=LEVEL.posts.find(s=>!s.light.visible);if(!s)return null;const [x,y,z]=s.stairs.at(-1);return [x,y+1,z];},

  finale: {
    beacon:[0,2,-38],
    message:'Gather at the Bible. Jump onto the green stand for the reading.',
    inZone(p){return Math.hypot(p.pos.x,p.pos.z+38)<5.8;},
    onUpdate(api,t){
      if(t>.4&&!this.read){
        this.read=true;
        api.story([
          { title: 'The great white throne', text: 'John saw the dead, great and small, stand before God. The books were opened. God judged each person according to what they had done.' },
          { title: 'The second death', text: 'Death and hell were thrown into the lake of fire. John calls this the second death. Anyone whose name was missing from the book of life was thrown into the lake of fire too. Read Revelation 20:14–15.' },
          { title: 'What John saw next', text: 'Evil does not have the last word. Next John saw a new heaven and a new earth, where God will live with His people.' },
          { text: 'And I saw the dead, small and great, stand before God; and the books were opened: and another book was opened, which is the book of life: and the dead were judged out of those things which were written in the books, according to their works.', ref: 'Revelation 20:12' }
        ],()=>{this.returned=api.time;});
      }
      return this.returned!==undefined&&api.time-this.returned>1.5;
    }
  }
};
