/* =====================================================================
 * LEVEL 1-1: IN THE BEGINNING  (Genesis 1–2)  — the "Garden Gateway"
 * ---------------------------------------------------------------------
 * The live campaign follows Adam through the garden, then crosses the
 * flowering canopy with Eve. Standalone teaching fixtures retain the short
 * route. Shared beds, pairs and collectible IDs keep prior saves intact.
 * Only edit THIS file to change the level. See GEMINI.md.
 * ===================================================================== */

const EDEN = {
  plants: [],
  animals: [],          // every animal (two per pair)
  pairs: [],            // { kind, need, a, b, inter, mark, named, coming, home, meet }
  firstName: true,
  plantHint: false,
  nameHint: false
};

function edenRoots(api,x,z,scale=1) {
  const T=api.THREE,g=new T.Group();g.name='garden-tree-roots';
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+.3,from=new T.Vector3(x+Math.sin(a)*.2,api.terrain(x,z)+.35*scale,z+Math.cos(a)*.2),tx=x+Math.sin(a)*1.3*scale,tz=z+Math.cos(a)*1.3*scale,to=new T.Vector3(tx,api.terrain(tx,tz)+.025,tz),v=to.clone().sub(from);
    const m=new T.Mesh(new T.CylinderGeometry(.04*scale,.13*scale,v.length(),7),api.texMat(0x705438,'bark'));m.position.copy(from).addScaledVector(v,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());g.add(m);
  }
  api.scenery(g);return g;
}

const LEVEL = {
  onTakeoff(p){EDEN.grove?.takeoff(p);EDEN.shoal?.echo(p);},
  airJump(p){return EDEN.grove?.boost(p);},

  teamContribution(p){
    const grove=EDEN.grove;
    if(grove?.caught!==3)return '';
    const n=grove.credit[p.slot];
    return n?(n===1?'One butterfly hop':n+' butterfly hops'):'';
  },
  id: '1-1',
  bibleConnection: {"passage": "Genesis 2:15–20", "text": "God gave Adam work in the garden and brought the animals to him to name. Tending plants and meeting animals helps us explore that care; our puzzles are imagined."},
  world: 'World 1-1',
  title: 'In the Beginning',
  sky: 0x7dd3fc,
  ambient: 0.8,
  artDirection: {textureStrength:.32,storyPlants:24,ambientCount:24,checkpointSigns:false,roundTrees:true,groundCover:'garden'},
  decor: {grass:95,flowers:18,pebbles:16,plants:false},
  soundscape: {water:[{x:0,z:26,halfWidth:8,range:9},{x:0,z:0,halfWidth:18,range:12}]},
  leafIcon: '🍎',
  leafColor: 0xef4444,
  leafShape: 'round',                 // apples, not leaves
  spawn: [0, 61],
  bounds: { minX: -19, maxX: 19, minZ: -56, maxZ: 66 },
  courseTheme: 'tree',                // the Golden Scroll route climbs the great oak: roots and branches
  startMessage: 'God said it was not good for Adam to be alone. Could an animal be his helper?',

  intro: [
    { text: 'In the beginning God created the heaven and the earth.', ref: 'Genesis 1:1' },
    { text: 'And the LORD God planted a garden eastward in Eden; and there he put the man whom he had formed.', ref: 'Genesis 2:8' }
  ],

  // story cards shown after Start (with ref = exact KJV, without = narration)
  introStory: [
    { art: '🌍', title: 'In the Beginning', text: 'In the beginning God created the heaven and the earth.', ref: 'Genesis 1:1' },
    { art: '☀️', text: 'And God said, Let there be light: and there was light.', ref: 'Genesis 1:3' },
    { art: '🌳', text: 'God made the land and sea, plants and stars, birds, fish and animals. Now step into Adam’s story.' }
  ],

  tasks: [
    { id: 'tend', icon: '🌱', label: 'Tend the garden', total: 3 },
    { id: 'name', icon: '🦌', label: 'Name the animals', total: 4 }
  ],

  memoryVerse: { text: 'And a river went out of Eden to water the garden; and from thence it was parted, and became into four heads.', ref: 'Genesis 2:10' },

  ending: {
    verse: { text: 'And God saw every thing that he had made, and, behold, it was very good.', ref: 'Genesis 1:31' },
    message: 'God gave Adam work and a companion. Would they trust what God told them about the tree?'
  },

  recall: {kind:'garden',place:'The garden of Eden',answers:[
    'God brought the animals to Adam to see what he would name them.',
    'God gave Adam the garden to tend and keep.', 'God looked at all He had made and called it very good.'
  ]},
  readingShot(api,page){
    if(page.ref==='Genesis 1:31')return EDEN.live?[0,3,-115,20,.22]:[0,api.terrain(0,-45)+5.4,-45,22,.46];
    if(page.ref==='Genesis 2:19')return [-4.5,EDEN.adam.position.y+.95,37,4.6];
    if(page.ref==='Genesis 2:15'){
      const bed=EDEN.plants.find(p=>p.done);
      if(bed)return [bed.x,bed.y+.8,bed.z,5.5,.72];
    }
    return null;
  },
  quiz: [
    { q: 'Who gave names to the animals?', ref: 'Genesis 2:19–20', options: ['Noah', 'Adam', 'Moses'], answer: 1 },
    { q: 'Why did God put the man in the garden?', ref: 'Genesis 2:15', options: ['To dress it and to keep it', 'To build a city', 'To sail a boat'], answer: 0 },
    { q: 'What did God say about everything He made?', ref: 'Genesis 1:31', options: ['It was good enough', 'It was very good', 'It needed fixing'], answer: 1 }
  ],

  music: {
    bpm: 96,
    notes: [72, 0, 74, 0, 76, 0, 79, 0, 76, 0, 74, 0, 72, 0, 0, 0,
            69, 0, 72, 0, 74, 0, 76, 0, 74, 72, 69, 0, 67, 0, 0, 0],
    bass: [48, 48, 45, 45, 41, 41, 43, 43]
  },

  /* ---------- ground shape ---------- */
  terrain(x, z) {
    let h = Math.sin(x * 0.3) * 0.3 + Math.cos(z * 0.25) * 0.3;
    h += Math.max(0, Math.abs(x) - 15) * 1.6;                           // hills at the sides
    h += Math.max(0, z - 8) * 0.07;                                     // the meadow runs downhill from the start
    const dz = Math.abs(z);                                              // river across z = 0
    if (dz < 5) h -= 2.6 * Math.min(1, (5 - dz) / 0.8);
    const db = Math.abs(z - 26 - Math.sin(x * 0.35) * 0.8);              // a little winding brook to hop near the start
    if (db < 2.6 && Math.abs(x) < 8.5) h -= 1.0 * (1 - db / 2.6) * Math.min(1, (8.5 - Math.abs(x)) / 1.5);   // (its ends tuck under the banks)
    const dt = Math.hypot(x, z + 45);                                    // mound for the tree
    if (dt < 9) h += 1.6 * (1 - dt / 9);
    return h;
  },

  groundColor(x, z, h) {
    if (Math.abs(z) < 5 && h < -1) return 0x2563eb;
    if (Math.abs(x) > 16) return 0x3f8c2c;
    // Eden is the most alive place in the game: rich, fresh greens, with a warm path and lush banks (colours only)
    const base=Math.abs(x-Math.sin(z*.12)*2.2)<1.8&&z>6?0xd9c389:Math.sin(x*.17+Math.sin(z*.09))*Math.cos(z*.12)>.15?0x5bb534:0x4aa22a;
    const river=Math.max(0,1-Math.abs(Math.abs(z)-5.1)/.85),brook=Math.abs(x)<8.5?Math.max(0,1-Math.abs(Math.abs(z-26-Math.sin(x*.35)*.8)-2.5)/1.0):0;
    return new THREE.Color(base).lerp(new THREE.Color(0x4f8a36),Math.max(river,brook)*.45).getHex();
  },

  /* ---------- build ---------- */
  // Each bed sends a wave of flowers outward. The last wave carries petals to the tree.
  landscape(k){
    const beds=EDEN.plants.map(({x,z})=>({x,z}));
    const flowers=k.instances(new k.T.SphereGeometry(1,6,4),beds.length*48);
    const buds=[];
    beds.forEach((b,i)=>{
      for(let j=0;j<48;j++){
        const angle=j*2.4,r=1+Math.sqrt(j/48)*3.5;
        const x=b.x+r*Math.cos(angle),z=b.z+r*Math.sin(angle);
        buds.push({i,x,z,y:k.floor(x,z),r});
      }
    });
    const petals=k.instances(new k.T.CircleGeometry(1,5),36);
    k.tick((team,t)=>{
      let changed=false;
      for(const [i,b] of beds.entries()){
        if(EDEN.plants[i].done&&b.at==null){b.at=t;k.play(i);}
        if(!b.settled)changed=true;
      }
      if(changed){
        buds.forEach(({i,x,y,z,r},j)=>{
          const b=beds[i],u=b.at==null?0:k.clamp((t-b.at)*1.6-r*.31);
          const size=.036+.15*u;
          k.place(flowers,j,x,y+.06+u*.16,z,size,size*.8,size,0,[0xffedba,0xff9582,0xffcf53,0xf7bddd][j%4]);
          if(t-b.at>1.65)b.settled=true;
        });
      }
      petals.visible=beds.every(b=>b.at!=null)&&!k.still();
      if(petals.visible)for(let i=0;i<36;i++){
        const u=(t*.085+i*.618)%1;
        k.place(petals,i,6+Math.cos(i*4+t*.43)*4,1+7*(1-u),-45+Math.sin(i+t*.48)*4,.095,.17,.08,t+i,i%2?0xffcea6:0xffedc1);
      }
    });
  },
  build(api) {
    const T = api.THREE;
    // A gentle imagined garden trail replaces the generic pit course. Misses land on grass.
    EDEN.grove=null;EDEN.shoal=null;EDEN.route=null;EDEN.family=null;EDEN.lead=null;
    EDEN.entry={done:false,route:[]};
    [[0,56,.65,5,3],[3,52,1.25,5,3],[0,48,.65,5,3]].forEach(([x,z,rise,w,d])=>{
      const base=api.terrain(x,z);const bank=api.rockBox({x,z,y:base,w,d,h:rise,color:0x8b9270,house:false});const cap=new T.Mesh(new T.PlaneGeometry(w-.08,d-.08),api.texMat(0x99ac73,'ground'));cap.rotation.x=-Math.PI/2;cap.position.y=rise/2+.006;cap.receiveShadow=true;bank.mesh.add(cap);EDEN.entry.route.push([x,base+rise,z]);
      const root=new T.Mesh(new T.CylinderGeometry(.15,.24,w,9),api.texMat(0x805a35,'wood'));root.rotation.z=Math.PI/2;root.position.set(x,base+rise-.15,z+d/2-.1);api.add(root);
    });
    [[-5,43],[5,43]].forEach(([x,z])=>api.tree(x,z,1.1,0x3f9b51));
    api.leaves([[0,59],[0,56,api.terrain(0,56)+1.7],[3,52,api.terrain(3,52)+2.3],[0,48,api.terrain(0,48)+1.7],[0,44],[0,40]]);
    api.discovery({id:'garden-blossoms',name:'The blossom grove',x:-8,z:53,y:api.terrain(-8,53),r:2});
    EDEN.buds=[];
    [[-8,53],[-9,51],[-6.5,52]].forEach(([x,z])=>{const f=new T.Mesh(new T.IcosahedronGeometry(.3,1),api.mat(0xf8c4d3));f.position.set(x,api.terrain(x,z)+.4,z);api.add(f);EDEN.buds.push(f);});
    api.camZone({minX:-10,maxX:10,minZ:39,maxZ:65,yaw:.28,height:10,back:15,focus:[0,api.terrain(0,48),48],pull:.18});

    const path = (z) => Math.sin(z * 0.12) * 2.2;                        // x of the path at z (it winds a little)

    // fruit trees along the meadow
    [[-13, 38], [13, 34], [-14, 18], [14, 14], [-13, -14], [-12, -32]].forEach(([x, z]) => {
      const tree=api.tree(x, z, 1.0, 0x2f8f3a);tree.scale.set(1+(Math.abs(x)%3)*.06,1+(Math.abs(z)%4)*.045,1);edenRoots(api,x,z);
      for (let i = 0; i < 4; i++) {
        const f = new T.Mesh(new T.SphereGeometry(0.22, 8, 6), api.mat(0xef4444));
        f.position.set(x + Math.cos(i * 1.6) * 1.4, api.terrain(x, z) + 4 + (i % 2) * 0.8, z + Math.sin(i * 1.6) * 1.4);
        api.add(f);
      }
    });

    // ---- the opening meadow: a fruit trail down the winding path, and the brook to hop ----
    const trail = []; for (let z = 33; z >= 9; z -= 2) if (Math.abs(z - 26) > 1.6) trail.push([path(z), z]);
    api.leaves(trail);
    api.arc([path(28), 28, api.terrain(path(28), 28)], [path(24), 24, api.terrain(path(24), 24)], 2);   // apples over the brook
    const by = api.terrain(0, 26) + 0.55;                                 // (the brook is shallow: nobody gets wet)
    const bg = new T.PlaneGeometry(19, 3.2, 38, 1), bp = bg.attributes.position;
    for (let i = 0; i < bp.count; i++){const x=bp.getX(i)*17/19,taper=Math.pow(Math.max(0,Math.sin(Math.PI*(x/17+.5))),.4);bp.setX(i,x);bp.setY(i,bp.getY(i)*taper-Math.sin(x*.35)*.8);}   // it winds like the channel
    // Match the streambed's cross-slope so the shallow east end stays wet.
    EDEN.waterline=x=>by+.30*Math.sin(x*.3)+.045*Math.sin(x*.35);
    for(let i=0;i<bp.count;i++)bp.setZ(i,EDEN.waterline(bp.getX(i))-by);
    bg.computeVertexNormals();
    bg.computeBoundingBox();
    // This winding surface has its own water texture; rectangular shoreline tracing
    // would put foam outside its tapered ends. The main river keeps the shared shore system.
    const brookMat=api.texMat(0x319ad2,'water').clone();brookMat.transparent=true;brookMat.opacity=.8;if(brookMat.map){brookMat.map=brookMat.map.clone();brookMat.map.repeat.set(2.4,.65);brookMat.map.needsUpdate=true;}
    const brook = new T.Mesh(new T.BufferGeometry().copy(bg),brookMat);
    brook.rotation.x = -Math.PI / 2; brook.position.set(0, by, 26); api.add(brook);EDEN.brook=brook;
    // Bank tones are painted into terrain itself: no floating trim or false ledge.

    // plants to tend: right beside the path, tended just by passing through the ring
    const plantAt = [[path(30), 30], [path(14), 14], [path(-18), -18]];   // right on the path: running through tends them
    plantAt.forEach(([x, z]) => {
      const sprout = new T.Group();
      const mound = new T.Mesh(new T.SphereGeometry(0.8, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), api.mat(0x7a5230));
      mound.scale.y = 0.45; sprout.add(mound);
      for (let i = 0; i < 3; i++) {
        const leaf = new T.Mesh(new T.SphereGeometry(0.22, 6, 4), api.mat(0x4ade80));
        const a = (i / 3) * Math.PI * 2;
        leaf.scale.set(0.5, 0.25, 1); leaf.position.set(Math.cos(a) * 0.18, 0.55, Math.sin(a) * 0.18); leaf.rotation.y = -a;
        sprout.add(leaf);
      }
      const stalk = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.4, 4), api.mat(0x22c55e));
      stalk.position.y = 0.4; sprout.add(stalk);
      sprout.position.set(x, api.terrain(x, z), z);
      api.add(sprout);
      const bloom = new T.Group();
      for (let i = 0; i < 6; i++) {
        const stem = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.2, 5), api.mat(0x22c55e));
        const a = (i / 6) * Math.PI * 2;
        stem.position.set(Math.cos(a) * 0.6, 0.6, Math.sin(a) * 0.6); bloom.add(stem);
        // Keep one mesh and one geometry per flower so seeded animal paths stay stable.
        const bud=new T.SphereGeometry(1,36,10),v=bud.attributes.position;
        for(let j=0;j<v.count;j++){
          const u=v.getX(j),w=v.getZ(j),radius=.25+.095*Math.cos(6*Math.atan2(w,u));
          v.setXYZ(j,u*radius,v.getY(j)*.052+.105*(u*u+w*w),w*radius);
        }
        bud.computeVertexNormals();
        const flower=new T.Mesh(bud,api.mat([0xf16a78,0xfff8df,0xb086ee,0xffa461][i%4]));
        flower.position.set(stem.position.x,1.25,stem.position.z);
        flower.rotation.set(.68,a,.18*Math.sin(a));flower.name='garden-flower';bloom.add(flower);
      }
      bloom.position.set(x, api.terrain(x, z), z);
      bloom.visible = false;
      api.add(bloom);
      EDEN.plants.push(api.zone({
        x, z, r: 1.9, time: 0.28, color: 0x22c55e,
        onDone(helpers) {
          sprout.visible = false; bloom.visible = true;
          const center=new T.SphereGeometry(.096,8,5);
          for(const flower of bloom.children)if(flower.name==='garden-flower'){
            const heart=new T.Mesh(center,api.mat(0xf7b628));
            heart.position.y=.068;flower.add(heart);
          }
          api.puff(x, api.terrain(x, z) + 1, z, 0xf9a8d4, 14);
          api.sfx('build');
          api.task('tend');
          helpers.forEach((p) => api.servant(p, 4));
          if (api.taskCount('tend') === 1) {
            api.verse('Dress it and keep it', 'And the LORD God took the man, and put him into the garden of Eden to dress it and to keep it.', 'Genesis 2:15');
          }
        }
      }));
    });

    EDEN.live=!!window.SQJourney&&!LEVEL.excursion;
    // ---- the animals: God brings them. Each pair waits off the path, then comes to meet you. ----
    // Leave casting room on the bank so a passing cow cannot steal the net prompt.
    // required: rabbits, deer, doves, lambs. Bonus: cows and lions (a shower of apples).
    [['rabbit', 8, 17, true], ['deer', -9, -11, true], ['dove', 9, -20, true], ['lamb', -9, -27, true],
      ['cow', 10, 11, false], ['lion', 9, -33, false]].forEach(([kind, x, z, need]) => {
      const a = api.follower({ x, z, kind, call: false }), b = api.follower({ x: x + (x > 0 ? 1.4 : -1.4), z: z - 0.8, kind, call: false });   // they come by themselves (God brings them)
      const mark = new T.Mesh(new T.OctahedronGeometry(0.28), api.mat(need ? 0xfde047 : 0xc4b5fd, { emissive: need ? 0x8a6d00 : 0x4c1d95 }));
      mark.scale.y = 1.6; api.add(mark);                                 // bobbing "!" over the pair until named
      const pr = { kind, need, a, b, mark, named: false, coming: false, meet: [path(z) + (x > 0 ? 2.6 : -2.6), z] };
      if(EDEN.live){
        pr.sound={rabbit:'thump',deer:'hoof',dove:'coo',lamb:'bleat',cow:'moo',lion:'roar'}[kind];
        // A scout can point out a pair from the path. They also approach on
        // their own so neither a second controller nor a second tap is required.
        pr.spot=api.interact({x:pr.meet[0],z,r:5.6,priority:-4,
          available:()=>!pr.named&&pr.scout==null&&Math.hypot(pr.a.pos.x-pr.meet[0],pr.a.pos.z-z)>3,
          label:'Point out the '+(kind==='deer'?'deer':kind+'s'),
          use(p){
            pr.scout=p.slot;pr.spot.remove();pr.coming=true;
            api.sfx(pr.sound);api.toast('Here they come! Use Action beside them to play Adam.',2700);
          }});
      }
      pr.inter = api.interact({
        x, z, r: 2.6, vRange: 4, label: 'Name the ' + (kind==='deer'?'deer':kind+'s'),
        use(p) {
          if(EDEN.live){
            pr.spot.remove();
            if(EDEN.firstCast){
              EDEN.lead=p;EDEN.firstCast.tick(0);
            }
            pr.depart=api.time+.55;
            pr.a.home.set(pr.a.pos.x,pr.a.pos.y,pr.a.pos.z);
            pr.b.home.set(pr.b.pos.x,pr.b.pos.y,pr.b.pos.z);
          }
          pr.named = true; this.remove(); pr.mark.visible = false;
          api.servant(p, 3);
          api.sfx(pr.sound||(kind === 'lion' ? 'roar' : 'bleat'));
          [a, b].forEach((f) => { f.joyT = api.time; api.puff(f.pos.x, f.pos.y + 1, f.pos.z, 0xfde047, 8); });
          if (need) {
            api.task('name');
            const n=api.taskCount('name');
            if(n===2||n===3)api.toast(n===2?'Adam named them. But who could talk with him?':'Still no helper like Adam. Who will God bring?',3200);
          }
          else api.leaves([[p.pos.x + 1.2, p.pos.z - 1.2], [p.pos.x - 1.2, p.pos.z - 1.2], [p.pos.x, p.pos.z - 2.2], [p.pos.x + 1.2, p.pos.z - 3.2], [p.pos.x - 1.2, p.pos.z - 3.2]]);   // a bonus: a shower of apples
          if (EDEN.firstName) {
            EDEN.firstName = false;
            api.verse('God brought them to Adam', 'And out of the ground the LORD God formed every beast of the field, and every fowl of the air; and brought them unto Adam to see what he would call them: and whatsoever Adam called every living creature, that was the name thereof.', 'Genesis 2:19');
          }
        }
      });
      EDEN.pairs.push(pr);
      EDEN.animals.push({ f: a, kind, pair: pr, get named() { return pr.named; }, inter: pr.inter }, { f: b, kind, pair: pr, get named() { return pr.named; }, inter: pr.inter });
    });

    // ---- hill stump stair -> scroll piece 1 (off to the right of the meadow) ----
    api.stump(11, 30, 1.0);
    api.stump(13, 27, 2.2);
    api.stump(10.5, 24, 3.4);
    api.fragment({ x: 10.5, z: 24, y: api.terrain(10.5, 24) + 3.4 + 1.4 });

    // ---- the river + stepping stones (the camera turns to frame the next stone) ----
    const water = new T.Mesh(new T.PlaneGeometry(38, 10), new T.MeshLambertMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 }));
    water.rotation.x = -Math.PI / 2; water.position.set(0, -0.7, 0);
    api.add(water);
    api.hazard({ x: 0, z: 0, w: 60, d: 9.2 }, { maxY: -0.6, except: (p) => p.role.id === 'fisherman', msg: 'Splash! Hop on the stepping stones (the Fisherman can wade).' });
    [[-1, 3.2], [1.5, 0.3], [-1, -2.8]].forEach(([x, z]) => api.stump(x, z, 3.0, 1.1));
    api.camZone({ minX: -6, maxX: 6, minZ: -4.5, maxZ: 7.5, yaw: 0.5, height: 9.5, back: 14, focus: [0, 0.5, -3], pull: 0.35 });
    api.fragment({ x: 11, z: 0, y: 0.6, net: true });                    // scroll piece 2: the Fisherman nets it
    [[-5, 2], [-8.5, 0.5], [-12, -1]].forEach(([x, z], i) => api.stump(x, z, 3.0 + i * 1.1, 0.9));   // a rock stair in the river
    api.fragment({ x: -12, z: -1, y: api.terrain(-12, -1) + 5.2 + 1.4 }); // scroll piece 3

    // ---- the great oak and its treetop route to the Golden Scroll (optional) ----
    const oak = api.stump(14.6, -21, 12, 1.5);                            // the trunk (solid)
    [[14.6, 15.2, -21, 2.6], [12.4, 14.4, -19.6, 1.9], [16.4, 14.8, -23.2, 2.1], [14.0, 16.8, -22.6, 1.9], [16.6, 15.6, -19.4, 1.7],
      [12.8, 16.2, -22.8, 1.6], [15.4, 17.4, -20.6, 1.5], [13.2, 13.8, -23.2, 1.5]].forEach(([x, y, z, r]) => {
      const c = new T.Mesh(new T.IcosahedronGeometry(r, 1), api.texMat(0x2f8f3a, 'leaves'));
      c.position.set(x, api.terrain(14.6, -21) + y, z); c.castShadow = true; api.add(c);
    });
    api.course([
      { x: 6, z: -13, top: 1.0, kind: 'block' },          // a root
      { x: 8.5, z: -15.5, top: 2.1, kind: 'float' },      // branches...
      { x: 11, z: -17.5, top: 3.2, kind: 'block' },
      { x: 11, z: -21, top: 3.6, kind: 'spring' },        // a springy bough
      { x: 11, z: -24.5, top: 7.6, kind: 'float' },
      { x: 13.5, z: -27, top: 8.6, kind: 'float' },
      { x: 11, z: -29.5, top: 9.4, kind: 'crumble' },     // a dry twig
      { x: 8.5, z: -27.5, top: 10.2, kind: 'float' }
    ]);
    api.camZone({ minX: 4.5, maxX: 16, minZ: -32, maxZ: -11.5, yaw: -0.85, height: 7.5, back: 12.5, focus: [10.5, 6, -24], pull: 0.3 });

    // ---- the tree in the midst of the garden (the finish) ----
    const tz = -45, ty = api.terrain(0, tz);
    const trunk = new T.Mesh(new T.CylinderGeometry(1.0, 1.6, 7, 10), api.mat(0x6b4a2b));
    trunk.position.set(0, ty + 3.5, tz); api.add(trunk);
    [[0, 9, 0, 4.5], [-2.5, 8, 1, 3], [2.5, 8, -1, 3]].forEach(([x, y, z, r]) => {
      const c = new T.Mesh(new T.IcosahedronGeometry(r, 2), api.mat(x===0?0x5f8d4e:0x739958));
      c.position.set(x, ty + y, tz + z); c.castShadow = true; api.add(c);
    });
    api.leaves([[path(-8), -8], [path(-11), -11], [path(-14), -14], [path(-22), -22], [path(-25), -25], [path(-30), -30], [path(-34), -34], [path(-38), -38]]);
    // Optional imagined dialogue; Scripture and task actions keep their own meaning/priority.
    const adam=api.storyPerson(0xb49668,0x63804b,1,{hair:0x483021});adam.position.set(-4.5,api.terrain(-4.5,37),37);api.add(adam);EDEN.adam=adam;
    EDEN.conversation=api.conversation({person:adam,speaker:'Adam',label:'Ask Adam about the garden',clue(){
      const plant=EDEN.plants.find(z=>!z.done);
      if(plant)return {text:'God gave me this garden to care for. The young plants are beside the path.',at:[plant.x,api.terrain(plant.x,plant.z)+1,plant.z]};
      const pair=EDEN.pairs.find(p=>p.need&&!p.named);
      if(pair)return {text:'God brought the animals to me to name. Look for the next pair beside the path.',at:[pair.a.pos.x,pair.a.pos.y+1,pair.a.pos.z]};
      return {text:'God made His creation very good. Meet at the great tree.',at:[0,api.terrain(0,-45)+1,-45]};
    }});
    // Build the distant clearing once the family enters the meadow, after seeded placement.
    EDEN.dressTree=()=>{
      trunk.material=api.texMat(0x795638,'wood');
      // Keep the clearing open. Tapered roots and layered leaf clusters frame the family.
      const grove=new T.Group(), bark=trunk.material;
      for(let i=0;i<9;i++){
        const a=i*2*Math.PI/9;
        const root=new T.Mesh(new T.CylinderGeometry(.18,.62,2.8,7),bark);
        const start=new T.Vector3(Math.sin(a),ty+.74,tz+Math.cos(a));
        const end=new T.Vector3(3.4*Math.sin(a),ty-.23,tz+3.4*Math.cos(a));
        root.position.lerpVectors(start,end,.5);
        root.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());grove.add(root);
        const branch=new T.Mesh(new T.CylinderGeometry(.21,.57,4.3,7),bark);
        branch.position.set(1.55*Math.sin(a),ty+5.45+(i%2)*.55,tz+1.55*Math.cos(a));
        branch.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.sin(a),.88,Math.cos(a)).normalize());
        grove.add(branch);
        const tuft=new T.Mesh(new T.IcosahedronGeometry(1,1),api.mat([0x477847,0x83ad51,0x629945][i%3]));
        tuft.scale.set(1.95,1.4,1.9);tuft.position.set(3.35*Math.sin(a),ty+7.2+(i%2)*.55,tz+3.35*Math.cos(a));grove.add(tuft);
      }
      api.scenery(grove);
      EDEN.dressTree=null;
    };
    if(EDEN.live)gardenJourney(api);
    EDEN.finalView=api.camZone({minX:-13,maxX:13,minZ:-56,maxZ:-36,yaw:.15,height:13,back:20,focus:[0,3,-45],pull:.15});

  },

  onPlay(api){
    if(!EDEN.live)return;
    EDEN.adam.visible=false;
    EDEN.conversation.remove();
    EDEN.firstCast=api.storyCast([{name:'Adam',robe:0x2873b6,scarf:0xffe6b4,look:{skin:0xb5794e}}],{
      allowSwap:true,afterPose(m){
        if(EDEN.route?.stage===1){
          m.rotation.z=-1.38;m.position.y+=.45;
        }
      },assign(i,party){
        if(!party.includes(EDEN.lead))EDEN.lead=party[0];
        return EDEN.lead;
      }
    });
  },
  playHint(){
    if(EDEN.route)return EDEN.entry.done?EDEN.route.hint:EDEN.grove?.prompt||'Follow the apples.';
    if(!EDEN.firstCast)return EDEN.grove?.prompt||'';
    return EDEN.nameHint?'Action near a pair to name them as Adam.':'Follow the path. Look for animals coming to meet you.';
  },
  onMeet(api){
    EDEN.firstCast=null;
    EDEN.adam.visible=false;
    EDEN.conversation.remove();
    EDEN.family=window.SQJourney.gardenCast(api);
    const cast=EDEN.family,tick=cast.tick.bind(cast);
    cast.tick=dt=>{
      tick(dt);
      const eve=cast.actors[1],lead=cast.actors[0].player;
      if(!lead||eve.player||!eve.mesh.visible)return;
      const m=eve.mesh;
      if(EDEN.route?.stage===2)m.rotation.y=-1.1;
      if(lead.pos.z< -107||lead.finishPage){
        m.position.set(4.35,api.terrain(4.35,-114),-114);m.rotation.y=-1.15;
      }else if(EDEN.route?.bloomAt&&!api.taskDone('cross')&&lead.pos.y>3.4&&lead.pos.z<-58){
        // Eve points the way from the other bank without claiming a landing.
        const bloom=EDEN.route.flowers.find(f=>!f.lit);
        if(bloom){m.position.set(bloom.x+Math.sign(bloom.x)*1.08,bloom.y,bloom.z+.37);m.rotation.y=-Math.sign(bloom.x)*1.38;}
      }else if(lead.pos.z< -52){
        m.position.y=lead.pos.y;
      }
    };
  },

  update(api, dt) {
    if(EDEN.entry&&!EDEN.entry.done&&api.players().some(p=>p.pos.z<38)){EDEN.entry.done=true;api.refreshHUD();api.checkpoint({x:0,z:36,label:'Garden meadow'});}
    api.posePerson(EDEN.adam,{dt,expression:'listen'});
    if(EDEN.brook.material.map)EDEN.brook.material.map.offset.x+=dt*.012;
    const ps = api.activePlayers();
    // Delay additional meshes until the seeded placement pass is complete.
    if(!EDEN.grove){
      EDEN.buds.forEach(m=>m.parent?.remove(m));
      edenBlossoms(api);
      EDEN.shoal=edenBrookFish(api);
    }
    EDEN.grove.tick(ps,api.time);
    EDEN.route?.tick(ps,dt);
    EDEN.shoal.tick(ps,dt);
    if(EDEN.dressTree && ps.some(p=>p.pos.z<12))EDEN.dressTree();
    EDEN.pairs.forEach((pr, i) => {
      if(EDEN.route&&pr.need&&!pr.named)return;
      // God brings them: when the family comes near, the pair walks to meet them beside the path
      if (!pr.coming && ps.some((p) => Math.hypot(p.pos.x - pr.a.pos.x, p.pos.z - pr.a.pos.z) < 13)) pr.coming = true;
      if (pr.coming && !pr.named) {
        [[pr.a, -0.7], [pr.b, 0.7]].forEach(([f, side]) => {
          const tx = pr.meet[0], tz = pr.meet[1] + side, dx = tx - f.pos.x, dz = tz - f.pos.z, d = Math.hypot(dx, dz);
          f.home.set(tx, f.home.y, tz);
          if (d > 0.6) { const sp = Math.min(d, (pr.scout==null?2.6:5.2) * dt); f.pos.x += dx / d * sp; f.pos.z += dz / d * sp; }
        });
      }
      if(pr.named&&pr.depart&&api.time>pr.depart){
        for(const [f,side] of [[pr.a,-1],[pr.b,1]]){
          f.home.set(pr.meet[0]+(pr.meet[0]<0?-3.5:3.5),f.home.y,pr.meet[1]+side);
          f.wanderT=2.4;f.wanderA=Math.atan2(f.home.x-f.pos.x,f.home.z-f.pos.z);
        }
        pr.depart=0;
      }
      if (pr.named) return;
      const mx = (pr.a.pos.x + pr.b.pos.x) / 2, mz = (pr.a.pos.z + pr.b.pos.z) / 2, my = Math.max(pr.a.pos.y, pr.b.pos.y);
      pr.inter.x = mx; pr.inter.z = mz; pr.inter.y = my;
      pr.mark.position.set(mx, my + 1.9 + Math.sin(api.time * 3 + i) * 0.15, mz);
      pr.mark.rotation.y += dt * 2;
    });
    // one gentle hint each, the first time a kid comes near a plant or a pair
    if (!EDEN.route&&!EDEN.plantHint && EDEN.plants.some((z) => !z.done && ps.some((p) => Math.hypot(p.pos.x - z.x, p.pos.z - z.z) < 4))) {
      EDEN.plantHint = true;
      api.toast('🌱 Run through the green ring to tend the plant!', 2600);
    }
    if (!EDEN.route&&!EDEN.nameHint && EDEN.pairs.some((pr) => !pr.named && ps.some((p) => Math.hypot(p.pos.x - pr.inter.x, p.pos.z - pr.inter.z) < 3.5))) {
      EDEN.nameHint = true;
      api.toast(EDEN.live?'Use Action by the animals. Whoever names them plays Adam.':'❗ Press Y on a controller (E on the keyboard) to name them!', 2600);
    }
  },

  // A rabbit approaches in two bounds, then a dove settles opposite it.
  // These two are story props, never followers, task targets or collectible pairs.
  animateReading(api,page,age,still){
    if(page.ref!=='Genesis 2:19')return;
    let meeting=EDEN.meeting;
    if(!meeting){
      const T=api.THREE,root=new T.Group();
      const rabbit=api.animalMesh('rabbit'),dove=api.animalMesh('dove');
      const shadow=()=>{
        const m=new T.Mesh(new T.CircleGeometry(.34,20),new T.MeshBasicMaterial({color:0x362415,transparent:true,opacity:.22,depthWrite:false}));
        m.rotation.x=-Math.PI/2;root.add(m);return m;
      };
      meeting=EDEN.meeting={root,rabbit,dove,head:rabbit.getObjectByName('head'),wings:dove.children.filter(c=>c.name==='wing'),foot:shadow(),shade:shadow()};
      root.add(rabbit,dove);api.add(root);
    }
    const {root,rabbit,dove,head,wings,foot,shade}=meeting;
    root.visible=true;
    const t=still?3.2:age,hop=Math.min(2,t*2.3),u=hop%1;
    const x=-6.72+.64*hop,z=37.24+.27*hop,y=api.terrain(x,z);
    const lift=1.14*u*(1-u);
    rabbit.position.set(x,y+lift,z);rabbit.rotation.set(hop<2?(u-.5)*.52:0,1.05+.27*hop,0);
    if(head){head.rotation.x=-.28+.09*Math.sin(t*4);head.rotation.y=-.19+.12*Math.sin(t*3);}
    foot.position.set(x,y+.02,z);foot.scale.set(1-lift,.69,1);
    const f=Math.max(0,Math.min(1,(t-.5)/1.55)),land=f*f*(3-2*f);
    const bx=-1.85-1.73*land,bz=36.96+.62*land,by=api.terrain(bx,bz);
    const h=(1-land)*(2.47+.12*Math.sin(t*8));
    dove.position.set(bx,by+h,bz);dove.rotation.y=-1.03-.64*land;
    dove.rotation.x=.23*Math.sin(f*Math.PI)+.06*Math.sin(t*4.6);
    wings.forEach(w=>w.rotation.z=Math.sign(w.position.x)*(.25+(1-land*land)*(.26+Math.sin(t*19)*1.05)));
    shade.position.set(bx,by+.02,bz);shade.scale.set(.82,.55,1);shade.material.opacity=.2*land;
    const watch=Math.min(1,Math.max(0,(t-.87)*1.7)),turn=-.49+.97*watch;
    api.readingPose(EDEN.adam,{turn,expression:t<.9?'listen':t<1.7?'wonder':'calm',
      headPitch:.3-.44*Math.sin(Math.PI*watch)+.08*land,lean:.16*land,grip:[[ -.58,.84,.28],[.58,.84,.28]]});
  },
  storyScene(api,page) {
    if(EDEN.live)EDEN.adam.visible=page?.ref==='Genesis 2:19';
    if(EDEN.meeting)EDEN.meeting.root.visible=false;
    if(!EDEN.finalView)return;
    const good=page&&page.ref==='Genesis 1:31';EDEN.readingScene=good?'good-garden':null;
    // verse() owns this transient page; the source Scripture and declaration are untouched.
    if(good)page.scene='good-garden';
    if(EDEN.live)return;
    Object.assign(EDEN.finalView,good?{yaw:.12,height:12,back:20,focus:[6,3,-45],pull:.45}:{yaw:.15,height:13,back:20,focus:[0,3,-45],pull:.15});
  },

  objective(api) {
    if(EDEN.route&&EDEN.entry.done&&!api.taskDone('spring'))return EDEN.route.objective();
    if(EDEN.entry&&!EDEN.entry.done){const p=api.activePlayers()[0];const next=EDEN.entry.route.find(r=>p&&p.pos.z>r[2]+1);return next||[0,api.terrain(0,38)+1,38];}
    const ps = api.activePlayers();
    if (!ps.length) return null;
    const cx = ps.reduce((s, p) => s + p.pos.x, 0) / ps.length;
    const cz = ps.reduce((s, p) => s + p.pos.z, 0) / ps.length;
    const todo = [];
    EDEN.plants.forEach((z) => { if (!z.done) todo.push([z.x, z.y + 0.5, z.z]); });
    EDEN.pairs.forEach((pr) => { if (pr.need && !pr.named) todo.push([pr.inter.x, pr.inter.y + 1, pr.inter.z]); });
    if (!todo.length) return null;
    todo.sort((a, b) => (Math.hypot(a[0] - cx, a[2] - cz) + Math.max(0, a[2] - cz) * 0.6) - (Math.hypot(b[0] - cx, b[2] - cz) + Math.max(0, b[2] - cz) * 0.6));   // prefer what's ahead
    return todo[0];
  },

  finale: {
    message: '🌳 Everyone gather at the great tree in the middle of the garden!',
    beacon: [0, 3, -40],
    inZone(p) { return Math.hypot(p.pos.x, p.pos.z + 45) < 8; },
    onUpdate(api, t) {
      if (!EDEN.gathered) {                                               // the named animals come to the tree too
        EDEN.gathered = true;
        EDEN.animals.forEach((an, i) => {
          if (!an.named) return;
          const a = i / EDEN.animals.length * Math.PI * 2;
          const x=Math.cos(a)*6.5,z=(EDEN.live?-115:-45)+Math.sin(a)*6.5;
          an.f.home.set(x,api.terrain(x,z),z);
          if(EDEN.live){
            an.f.pos.set(Math.cos(a)*12,api.terrain(x,z),-115+Math.sin(a)*9);
          }
        });
      }
      EDEN.animals.forEach((an) => {
        if (!an.named) return;
        const f = an.f, dx = f.home.x - f.pos.x, dz = f.home.z - f.pos.z, d = Math.hypot(dx, dz);
        if (d > 0.8) { const sp = Math.min(d, 8 * (1 / 60)); f.pos.x += dx / d * sp; f.pos.z += dz / d * sp; }
      });
      if (t > 0.5 && !EDEN.saidGood) {
        EDEN.saidGood = true;
        api.sfx('fanfare');
        api.puff(0, api.terrain(0, EDEN.live?-115:-45) + 6, EDEN.live?-115:-45, 0xf9a8d4, 30);
        api.verse('Very good', 'And God saw every thing that he had made, and, behold, it was very good.', 'Genesis 1:31');
      }
      return t > 5;
    }
  }
};

// Optional garden game. Three different flowers, in any order, give every
// traveler a second jump in the opening meadow. No new obstacles or Bible tasks.
function edenBlossoms(api){
  const S=SQ.state,T=api.THREE;
  const grove=EDEN.grove={beds:[],seeds:[],wings:[],open:0,caught:0,credit:[0,0,0,0]};
  const rose=0xff83a0,apricot=0xff935a,lilac=0xbda3ff,cream=0xfff0c7;
  const globe=new T.SphereGeometry(1,10,7);
  function oval(parent,color,x,y,z,w,h,d){
    const m=new T.Mesh(globe,new T.MeshPhongMaterial({color,shininess:8}));
    m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
  }
  // Reuse the meadow's textured forewings, hindwings and antennae. Clone
  // only the children (the ambient controller keeps its own wing references).
  function butterfly(index){
    const model=S.life?.flies[index],root=new T.Group();
    if(model){
      for(const part of model.children)root.add(part.clone());
    }else{
      for(const d of [-1,1])oval(root,rose,d*.22,0,0,.22,.035,.24);
      oval(root,0x39251f,0,0,0,.04,.05,.24);
    }
    api.add(root);return root;
  }
  function flap(m,t){
    const a=S.gentleMotion ? .49:.61+.52*Math.cos(t*12);
    m.children[0].rotation.z=-a;m.children[1].rotation.z=a;
  }
  const jumpKey=p=>p.device==='kb1'?'Space':p.device==='kb2'?'Enter':p.device==='vpt'?'Jump':'A';
  const free=p=>!p.bubble&&!p.carriedBy&&!p.carrying&&!p.holding&&!p.riding&&!p.seat&&!p.slam&&!p.kite&&!p.stun;
  const near=p=>p.pos.z>=32&&p.pos.z<62&&Math.abs(p.pos.x)<13&&!S.finaleStarted;
  const blooms=[[-5.3,57,rose],[-8,53,apricot],[-5.6,49,lilac]];
  // Use one draw for all leaf blades and petals. The surface follows the
  // downhill grade so a marked center and the actual launch point agree.
  const petals=new T.InstancedMesh(globe,new T.MeshPhongMaterial({shininess:8}),3*24);
  const sprigs=new T.InstancedMesh(globe,new T.MeshLambertMaterial(),9*7+6*7+EDEN.entry.route.length*2*20);
  for(const group of [petals,sprigs]){group.receiveShadow=true;api.add(group);}
  const matrix=new T.Object3D(),color=new T.Color();
  function place(group,i,x,y,z,w,h,d,a,tilt,c){
    matrix.position.set(x,y,z);matrix.scale.set(w,h,d);
    matrix.rotation.set(tilt,a,0,'YXZ');matrix.updateMatrix();
    group.setMatrixAt(i,matrix.matrix);group.setColorAt(i,color.setHex(c));
  }
  function dress(b,i){
    for(let j=0;j<24;j++){
      const leaf=j<8,outer=j<16,a=j*Math.PI/4+(outer?0:.39);
      const r=leaf?1.23:outer ? .94:.65;
      const x=b.x+Math.sin(a)*r,z=b.z+Math.cos(a)*r;
      place(petals,i*24+j,x,api.terrain(x,z)+(leaf ? .08:outer ? .21:.29),z,
        leaf ? .49:outer ? .45:.33,leaf ? .14:.185,leaf?1.02:outer ? .73:.49,a,
        leaf?-.13:b.lit ? .025:-.19,leaf?(j%2?0x26784d:0x54a54e):b.lit?(outer?cream:0xffca66):(outer?b.color:cream));
    }
    petals.instanceMatrix.needsUpdate=petals.instanceColor.needsUpdate=true;
  }
  blooms.forEach(([x,z,c],i)=>{
    const y=api.terrain(x,z);
    const heart=oval(S.scene,0xffbf33,x,y+.25,z,.74,.22,.74);
    const fly=butterfly([0,3,2][i]);fly.scale.setScalar(1.81);
    const b={x,y,z,color:c,fly,heart,lit:false};
    grove.beds.push(b);dress(b,i);
  });
  // Mixed fern fronds, little golden centers and trailing vines on the bank
  // edges are one static batch. Leave the playing surface and apples clear.
  let j=0;
  for(let i=0;i<9;i++){
    const z=59-i*1.69,x=-9.33-2.08*Math.sin(i*.39);
    for(let k=0;k<7;k++){
      const a=k*2.4+i,r=.29+(k%3)*.15;
      const w=.19+.08*Math.abs(Math.sin(k*3+i)),h=.59+.26*Math.cos(i*4+k);
      place(sprigs,j++,x+r*Math.sin(a),api.terrain(x,z)+h*.38,z+r*Math.cos(a),
        w,.087,h,a,-.63-.29*Math.sin(i+k),[0x558e34,0x246a45,0x4fa64e,0x96c84d][(i+k)%4]);
    }
    if(i%3===1)continue;
    const height=api.terrain(x,z)+.88;
    for(let k=0;k<6;k++){
      const a=k*Math.PI/3;
      place(sprigs,j++,x+.28*Math.sin(a),height,z+.28*Math.cos(a),.19,.11,.29,a,-.36,i%2?cream:rose);
    }
    place(sprigs,j++,x,height+.13,z,.22,.15,.22,0,0,0xffb631);
  }
  for(const [x,y,z] of EDEN.entry.route){
    for(const d of [-1,1]){
      for(let k=0;k<9;k++){
        const along=k*.33-1.3;
        place(sprigs,j++,x+d*2.4,y-.015,z+along,.28,.123,.29,k*.78,0,k%2?0x55984a:0x8fbe4e);
      }
      for(let k=0;k<7;k++){
        const a=k*2.4;
        place(sprigs,j++,x+2.1*d+.16*Math.cos(a),y+.158,z+1.13+.16*Math.sin(a),
          .104,.088,.14,-a,0,k===6?0xffbe38:cream);
      }
      for(let k=0;k<4;k++){
        place(sprigs,j++,x+d*(1.95-.23*k),y-.12-.071*k,z+1.49,.145,.21,.086,.5*k,.4,k%2?0x6eb548:0x42884e);
      }
    }
  }
  sprigs.count=j;grove.border=sprigs;
  [[-3.1,46],[0,41.5],[.5,36.6]].forEach(([x,z],i)=>{
    const y=api.terrain(x,z),m=new T.Group();api.add(m);m.visible=false;
    const core=oval(m,0xffb220,0,0,0,.35,.49,.35);core.material.emissive.setHex(0x935311);
    for(const d of [-1,1]){
      const vane=oval(m,cream,d*.45,.31,0,.45,.168,.15);
      vane.rotation.z=d*.58;
    }
    for(const [radius,width,tint] of [[.96,.102,0xaa5626],[.91,.075,0xffe18a]]){
      const rim=new T.Mesh(new T.TorusGeometry(radius,width,7,28),new T.MeshBasicMaterial({color:tint}));m.add(rim);
    }
    m.position.set(x,y+4.26,z);
    const mark=new T.Mesh(new T.RingGeometry(.91,1.06,32),new T.MeshBasicMaterial({color:0xffdf7d,side:T.DoubleSide}));
    const edge=mark.geometry.attributes.position;
    for(let k=0;k<edge.count;k++)edge.setZ(k,api.terrain(x+edge.getX(k),z-edge.getY(k))-y);
    mark.rotation.x=-Math.PI/2;mark.position.set(x,y+.075,z);api.add(mark);mark.visible=false;
    // A missed jump leaves the landing ring in place. A catch grows a
    // flower there, so a sibling approaching from behind sees what changed.
    const bloom=new T.InstancedMesh(globe,new T.MeshLambertMaterial(),17);
    for(let k=0;k<16;k++){
      const leaf=k<8,a=k*Math.PI/4+(leaf ? .39:0),r=leaf ? .69:.53;
      const px=r*Math.sin(a),pz=r*Math.cos(a);
      place(bloom,k,px,api.terrain(x+px,z+pz)-y+(leaf ? .063:.135),pz,
        leaf ? .26:.222,leaf ? .079:.12,leaf ? .52:.43,a,-.17,leaf?0x53a549:blooms[i][2]);
    }
    place(bloom,16,0,.19,0,.38,.23,.38,0,0,0xffc345);
    bloom.position.set(x,y,z);bloom.visible=false;api.add(bloom);
    grove.seeds.push({x,y,z,m,mark,bloom,got:false});
  });
  function prompt(text){
    if(grove.prompt===text)return;
    grove.prompt=text;api.refreshHUD();
  }
  grove.takeoff=p=>{
    p.petalJump=null;
    if(!near(p)||!free(p))return;
    const b=grove.beds.find(b=>!b.lit&&Math.hypot(p.pos.x-b.x,p.pos.z-b.z)<1.76&&Math.abs(p.pos.y-b.y)<.75);
    if(b){
      b.lit=true;b.owner=p.slot;dress(b,grove.beds.indexOf(b));
      b.heart.material.emissive.setHex(0xcf7600);
      grove.open++;grove.credit[p.slot]++;api.bell(grove.open-1);
      api.puff(b.x,b.y+.45,b.z,b.color,11);
      if(grove.open===3)api.toast('Butterfly jump! Jump again in the air.',2300);
    }
    if(grove.open===3)p.petalJump={spent:false};
  };
  grove.boost=p=>{
    const j=p.petalJump;
    if(!j||j.spent||!free(p)||!near(p)||p.onGround||p.pos.y-api.groundAt(p.pos.x,p.pos.z,p.pos.y)<.46)return false;
    j.spent=true;p.happyT=.55;
    api.puff(p.pos.x,p.pos.y,p.pos.z,0xffcc8a,8);api.sfx('jump');
    return true;
  };
  grove.tick=(ps,t)=>{
    const team=ps.filter(p=>!p.carriedBy&&near(p));
    for(const p of S.players)if(!p.joined||!near(p)||p.onGround||!free(p))p.petalJump=null;
    if(!team.length&&!grove.active)return;
    grove.active=!!team.length;
    let standing=null;
    grove.beds.forEach((b,i)=>{
      const u=t*2.7+i;
      b.fly.visible=grove.open<3;
      b.fly.position.set(b.x,b.y+(b.lit ? .71:1.64)+(S.gentleMotion?0:.16*Math.sin(u)),b.z-.31);
      b.fly.rotation.y=S.gentleMotion?0:.39*Math.sin(u);
      flap(b.fly,t+i);
      if(!b.lit&&!standing)standing=team.find(p=>p.onGround&&Math.hypot(p.pos.x-b.x,p.pos.z-b.z)<1.76);
    });
    if(grove.open===3){
      for(const p of S.players){
        const visible=team.includes(p)&&free(p);
        if(!visible&&!grove.wings[p.slot])continue;
        const m=grove.wings[p.slot]||(grove.wings[p.slot]=butterfly(p.slot));
        m.visible=visible;
        if(!visible)continue;
        const burst=p.petalJump?.spent;
        m.scale.setScalar(burst?4.24:1.36);
        m.rotation.x=burst ? .92:.37;
        m.position.set(p.pos.x+(burst?0:.89),p.pos.y+(burst?1.24:1.78),p.pos.z-(burst ? .46:.3));
        flap(m,t+p.slot);
      }
      for(const seed of grove.seeds){
        if(seed.got){
          if(seed.bloom.scale.y<1){
            const u=Math.min(1,(t-seed.planted)*2.7);
            seed.bloom.scale.setScalar(S.gentleMotion?1:1-(1-u)**3);
          }
          continue;
        }
        seed.m.visible=seed.mark.visible=true;
        seed.m.rotation.y=S.gentleMotion?0:.35*Math.sin(t*2);
        const p=team.find(p=>p.petalJump?.spent&&Math.hypot(p.pos.x-seed.x,p.pos.z-seed.z)<1.5&&
          Math.abs(p.pos.y+1.12-seed.m.position.y)<1.42);
        if(!p)continue;
        seed.got=true;seed.m.visible=seed.mark.visible=false;seed.owner=p.slot;
        seed.planted=t;seed.bloom.visible=true;seed.bloom.scale.setScalar(S.gentleMotion?1:.04);
        grove.credit[p.slot]++;api.bell(grove.caught++);api.puff(seed.x,seed.y+4,seed.z,0xffeab8,11);
        if(grove.caught===3){
          S.fieldPlay.collect.push({id:'eden-wings',name:'Butterfly leap'});
          api.toast('Butterfly leap! Three winged seeds.',2200);
          team.forEach(q=>q.happyT=1);
        }
      }
    }
    const pilot=standing||team[0];
    if(!pilot)return prompt('');
    const button=jumpKey(pilot);
    const hint=standing&&team.length>1?'P'+(pilot.slot+1)+' · ':'';
    const key=button==='Jump'?'':button+' · ';
    prompt(grove.open===3?(grove.caught===3?'Butterfly leap ✓':button+' twice · Winged seeds '+grove.caught+'/3'):
      standing?hint+key+'Jump from this flower':grove.open?'Jump from flowers · '+grove.open+'/3':
      team.some(p=>p.pos.x< -1.8&&p.pos.z>=54)?key+'Jump from three flowers':'');
  };
}

// The fish imitate jumps at the brook. Each part of the water has its own
// voice. Friends can play a chord, or one child can play the three in turn.
function edenBrookFish(api){
  const T=api.THREE, state=SQ.state;
  const root=new T.Group(), ball=new T.SphereGeometry(1,10,7);
  const ring=new T.RingGeometry(.92,1,30);
  const curve=x=>26+.8*Math.sin(x*.35);
  const still=()=>state.gentleMotion||state.quality>=3;
  api.add(root);
  function oval(parent,color,x,y,z,w,h,d){
    const mesh=new T.Mesh(ball,api.mat(color));
    mesh.scale.set(w,h,d);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  const voices=[-3.9,0,3.9].map((home,i)=>{
    const body=new T.Group(),tail=new T.Group();
    root.add(body);body.add(tail);tail.position.x=-.39;
    const color=[0xf67541,0x12b5c4,0xffbb26][i];
    oval(body,color,0,0,0,.5,.26,.21);
    oval(body,0xfff1c4,.05,-.095,0,.41,.17,.196);
    for(const side of [-1,1]){
      oval(tail,color,-.16,.087*side,0,.225,.087,.06).rotation.z=-side*.55;
      oval(body,0x193348,.295,.061,side*.167,.067,.076,.036);
      oval(body,0xffffff,.314,.086,side*.195,.021,.023,.014);
      oval(body,color,-.05,-.071,side*.228,.165,.053,.09).rotation.y=side*.4;
    }
    oval(body,color,-.08,.21,0,.15,.1,.045).rotation.z=-.32;
    const ripple=new T.Mesh(ring,new T.MeshBasicMaterial({color:0xe0ffff,transparent:true,depthWrite:false,side:T.DoubleSide}));
    ripple.rotation.x=-Math.PI/2;root.add(ripple);
    return {home,body,tail,ripple,direction:i===1?-1:1,age:2,heard:false};
  });
  const shoal={voices,chorus:0,echo(p){
    const {x,y,z}=p.pos;
    if(p.bubble||p.carriedBy||p.riding||Math.abs(x)>6||Math.abs(z-curve(x))>2.95||Math.abs(y-EDEN.waterline(x))>1.45)return;
    const index=x<-1.95?0:x>1.95?2:1,v=voices[index];
    if(v.age<.85||shoal.chorus>0)return;
    v.age=0;v.direction*=-1;v.heard=true;
    api.bell(index);
    if(voices.every(f=>f.heard)){
      shoal.chorus=2.5;
      voices.forEach(f=>{f.heard=false;});
    }
  },tick(ps,dt){
    const near=ps.some(p=>Math.abs(p.pos.z-26)<16);
    root.visible=near;
    if(!near){shoal.chorus=0;for(const v of voices)v.age=2;return;}
    const old=shoal.chorus;
    shoal.chorus=Math.max(0,old-dt);
    voices.forEach((v,i)=>{
      const cue=1.6-i*.18;
      if(old>cue&&shoal.chorus<=cue){
        v.age=0;v.direction*=-1;api.bell(i);
      }
      const before=v.age;
      v.age+=dt;
      const u=Math.min(1,v.age/.72),motion=!still();
      const rise=motion?4*u*(1-u)*(shoal.chorus>0?2.25:1.52):0;
      const x=v.home+(motion?v.direction*(2*u-1)*.94:0),z=curve(x);
      const water=EDEN.waterline(x),height=water+.055+rise;
      v.body.position.set(x,height,z);
      v.body.rotation.order='YXZ';
      v.body.rotation.y=(v.direction<0?Math.PI:0)-Math.atan(.28*Math.cos(x*.35));
      v.body.rotation.z=motion&&u<1?Math.atan(2.7*(1-2*u)):0;
      v.tail.rotation.y=motion?Math.sin(api.time*7+i)*.36:0;
      if(motion&&before<.72&&v.age>=.72)api.puff(x,water+.1,z,0xbdf7ff,6);
      const r=Math.min(1,Math.max(0,(v.age-.72)/.55));
      v.ripple.position.set(x,water+.033,z);
      v.ripple.rotation.y=-Math.atan(.09*Math.cos(x*.3)+.01575*Math.cos(x*.35));
      v.ripple.scale.setScalar(.54+(motion?r*.42:0));
      v.ripple.material.opacity=v.age<.72?.32:Math.max(v.heard?.48:.1,.82*(1-r));
      v.ripple.material.color.setHex(v.heard?0xffdb65:0xdffaff);
    });
  }};
  return shoal;
}


// The helper puzzles are imagined play. Genesis 2 gives Adam his work,
// the naming of the animals and a companion whom only God could provide.
if(window.SQJourney&&!LEVEL.excursion){
  LEVEL.bounds.minZ=-126;
  LEVEL.bibleConnection={passage:'Genesis 1:11–31 • Genesis 2:7–25',text:'God planted the garden, brought the animals to Adam and made the woman. The water wheels, animal trails and vine crossings are for our game.'};
  LEVEL.startMessage='God planted a garden. Watch it grow as you follow the apples!';
  LEVEL.tasks.push({id:'meet',label:'Rest by the great tree',total:1,icon:'🌳'},
    {id:'cross',label:'Open the two flower bridges',total:2,icon:'🌸'},
    {id:'spring',label:'Take the vine over the falls',total:1,icon:'🌿'});
  LEVEL.finale.beacon=[0,2,-109];
  LEVEL.finale.inZone=p=>Math.hypot(p.pos.x,p.pos.z+115)<7.7;
  LEVEL.finale.message='Jump onto any pink page. Hold Run and Jump for the highest page!';
  LEVEL.fieldEvent=(api,when,done)=>{
    if(when!=='name')return false;
    api.narrate('Adam gave every animal a name. But none was a helper like him.','Genesis 2:19–20');
    done();return true;
  };
}

function gardenJourney(api){
  const T=api.THREE,h=api.terrain,scene=new T.Group(),E=EDEN;
  const route=E.route={time:0,stage:0,water:[],flowers:[],trees:[]};
  const near=(p,x,z,r)=>Math.hypot(p.pos.x-x,p.pos.z-z)<r;
  const gem=new T.IcosahedronGeometry(1,1),cube=new T.BoxGeometry(1,1,1);
  function piece(parent,geo,color,x,y,z,w,b,d){
    const m=new T.Mesh(geo,api.mat(color));m.scale.set(w,b,d);m.position.set(x,y,z);parent.add(m);return m;
  }
  const leaf=(...a)=>piece(scene,gem,...a);
  function mark(x,y,z,color){
    const g=new T.Group();g.position.set(x,y,z);api.add(g);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      piece(g,gem,color,.66*Math.cos(a),0,.66*Math.sin(a),.6,.16,.31).rotation.y=-a;
    }
    const m=piece(g,gem,0xffc944,0,.13,0,.52,.23,.52);
    m.material=m.material.clone();m.material.emissive.setHex(0x885119);
    return m;
  }
  function rail(x,z,X,Z,width,color){
    const n=Math.ceil(Math.hypot(X-x,Z-z)*2),group=new T.Group();
    for(let i=0;i<n;i++){
      const u=(i+.5)/n,a=x+u*(X-x),b=z+u*(Z-z);
      piece(group,cube,color,a,h(a,b)+.055,b,width,.073,.59).rotation.y=Math.atan2(X-x,Z-z);
    }
    api.scenery(group);return group;
  }
  function trail(points,color){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i],a=Math.atan2(X-x,Z-z);
      const count=Math.ceil(Math.hypot(X-x,Z-z)/1.4);
      for(let j=0;j<count;j++){
        const u=j/count,px=x+(X-x)*u,pz=z+(Z-z)*u;
        for(const dir of [-1,1]){
          const xx=px+dir*.135*Math.cos(a),zz=pz-dir*.135*Math.sin(a);
          leaf(color,xx,h(xx,zz)+.047,zz,.1,.055,.22).rotation.y=a+dir*.2;
        }
      }
    }
  }
  // Opening growth comes in waves from the river. The player never triggers creation.
  // Frame the fruit trail. Give the blossom landing room even when a sibling
  // is steering the camera from the other bank.
  const orchard=[[-16.8,58],[16.7,55],[-11.4,49],[12.3,49],[-10.2,46],
                 [12.8,45],[-12.2,42],[14.6,42],[-9.2,40],[12.5,39.8]];
  for(const [x,z] of orchard){
    const g=new T.Group();g.position.set(x,h(x,z),z);api.add(g);
    piece(g,cube,0x775236,0,1.15,0,.36,2.45,.38);
    for(let i=0;i<3;i++)piece(g,gem,[0x39904b,0x82bb44,0xbada67][i],i*.56-.55,2.26+i*.53,0,1.37,.96,1.28);
    api.fadeScenery(g,3.1);
    route.trees.push(g);
  }
  // A dry channel shows its destination. Turn the carved arrow toward the bed.
  const wheels=[[-6,33,1],[8,13,3],[-7,-17,2]];
  E.plants.forEach((bed,i)=>{
    bed.show(false);
    const [x,z,n]=wheels[i],y=h(x,z),aim=Math.atan2(bed.x-x,bed.z-z);
    piece(scene,new T.CylinderGeometry(1.24,1.37,.36,16),0x986440,x,y+.17,z,1,1,1);
    const arrow=new T.Group();arrow.position.set(x,y+.53,z);api.add(arrow);
    piece(arrow,cube,0xffefab,0,0,-.28,.33,.16,1.27);
    piece(arrow,new T.ConeGeometry(.57,.89,4),0xffe65b,0,0,.61,1,1,1).rotation.x=Math.PI/2;
    const wet=rail(x,z,bed.x,bed.z,.53,0x48daff);wet.visible=false;
    rail(x,z,bed.x,bed.z,.78,0x815b37).position.y=-.045;
    const bubble=piece(arrow,gem,0x80e3ff,0,.18,0,.17,.21,.17);
    const a={x,z,arrow,aim,wet,n,bed,bubble};route.water.push(a);
    arrow.rotation.y=aim+n*Math.PI/2;
    const toggle=api.interact({x,z,r:2.35,priority:55,label:'Turn toward the young plant',available:()=>a.n>0,
      use(p){
        a.n--;arrow.rotation.y=aim+a.n*Math.PI/2;api.bell(3-a.n);
        if(!a.n){
          toggle.remove();wet.visible=true;bed.show(true);api.puff(x,y+.9,z,0x7eeaff,9);
          api.toast('Water is flowing! Run through the green ring.',2300);
        }
        api.refreshHUD();
      }});
  });
  const [rabbit,deer,dove,lamb]=E.pairs;
  const chase=[[4,21],[9,23],[12,17],[6,15]];
  const flock=[[-3,-23],[-9,-26],[-6,-33]];
  trail([[0,26],...chase],0x713c26);trail([[0,-6],[-4,-9],[-9,-11]],0x513924);
  trail(flock,0xf8e1a2);
  const nests=[[6,-13,1],[8.5,-15.5,2.1],[11,-17.5,3.2]];
  for(const [x,z,y] of nests){
    const feather=leaf(0xfff1cc,x,y+.45,z,.17,.52,.14);feather.rotation.z=.58;
  }
  function place(pr,x,z,y,dt,speed,bounce){
    for(const [f,dir] of [[pr.a,-1],[pr.b,1]]){
      const dx=x+dir*.61-f.pos.x,dz=z-f.pos.z,d=Math.hypot(dx,dz);
      const u=Math.min(1,dt*speed/Math.max(.01,d));
      f.pos.x+=dx*u;f.pos.z+=dz*u;
      f.pos.y=(y??h(f.pos.x,f.pos.z))+(d>.2?Math.abs(Math.sin(route.time*8))*bounce:0);
      if(d>.15)f.mesh.rotation.y=Math.atan2(dx,dz);
      f.mesh.position.copy(f.pos);f.home.copy(f.pos);
    }
    if(pr===dove){
      for(const [f,i] of [[pr.a,-1],[pr.b,1]]){
        f.mesh.position.x+=i*.64;f.mesh.position.y+=.77;f.mesh.position.z-=.68;
      }
    }
    pr.inter.x=x;pr.inter.z=z;pr.inter.y=y??h(x,z);
    pr.mark.position.set(x,pr.inter.y+2.1+.12*Math.sin(route.time*3),z);
    pr.mark.visible=!!pr.ready;
  }
  for(const pr of [rabbit,deer,dove,lamb]){
    pr.spot.remove();pr.at=0;pr.ready=false;pr.inter.priority=65;pr.inter.vRange=1.1;
    pr.inter.available=p=>pr.ready&&p.onGround;
    const name=pr.inter.use;
    pr.inter.use=function(p){
      if(!pr.ready||pr.named)return;
      name.call(this,p);
      for(const f of [pr.a,pr.b])f.state='idle';
      api.refreshHUD();
    };
    for(const f of [pr.a,pr.b])f.state='parked';
  }
  function track(pr,path,team,dt){
    const [x,z]=path[pr.at],d=Math.hypot(pr.a.pos.x-x+.61,pr.a.pos.z-z);
    place(pr,x,z,null,dt,7,pr===rabbit?.46:.18);
    if(d<.65&&!pr.ready&&team.some(p=>near(p,x,z,2.85))){
      api.sfx(pr.sound);
      if(pr.at+1<path.length)pr.at++;
      else pr.ready=true;
      api.refreshHUD();
    }
  }
  // Turn the camera to the empty patch beside Adam, then bring the woman to him.
  const rest=[-4,-40],restY=h(...rest);
  mark(rest[0],restY+.17,rest[1],0xffdfa5);
  const ready=()=>api.taskDone('tend')&&api.taskDone('name');
  const nap=api.interact({x:rest[0],z:rest[1],r:2.6,priority:80,label:'Rest under the tree',available:()=>ready()&&!route.stage,
    use(p){
      nap.remove();api.regroupAt(p,8);E.lead=p;route.stage=1;route.sleep=0;
      api.narrate('God caused the man to sleep deeply. From one of his ribs God made a woman.','Genesis 2:21–22');
      api.refreshHUD();
    }});
  // Take opposite banks together, or grow a high crossing from either side.
  const gardenColor=[0xf97698,0xa68cff];
  for(const side of [-1,1]){
    const x=side*8;
    const path=[[side*4,-53,1.15],[x,-56,2.25],[x,-60,3.34],[side*5,-63,4.43]];
    for(const [px,z,y] of path){
      const b=api.box({x:px,z,y:y-.43,w:3.35,d:3.15,h:.43,tex:'wood',color:0xaf7650,house:false});
      const base=h(px,z);
      piece(scene,new T.CylinderGeometry(.31,.57,y-base,9),0x734934,px,(base+y)/2-.15,z,1,1,1);
      for(let j=0;j<4;j++)leaf(0x61a847,px+Math.sin(j*1.55)*1.45,y-.39,z+Math.cos(j*1.55)*1.4,.67,.28,.7);
      if(z===-63)route.flowers.push({b,x:px,z,y,heart:mark(px,y+.12,z,gardenColor[side===1?1:0])});
    }
    trail([[0,-49],[side*4,-53]],gardenColor[side===1?1:0]);
  }
  // Only the first bloom creates this path. It never lights either flower
  // for a player. The main bridge still needs two real landings.
  const petals=route.petals=[];
  for(const side of [-1,1]){
    const x=side*1.85,z=-61.1,y=5.45;
    const tile=api.box({x,y:y-.28,z,w:2.9,d:2.66,h:.28,tex:'wood',color:0x72ad57,hidden:true,house:false});
    for(let j=0;j<7;j++){
      const a=j*Math.PI*2/7;
      piece(tile.mesh,gem,j%2?0xfcd7c2:0xfff8cf,Math.sin(a)*.7,.16,Math.cos(a)*.7,.34,.09,.65).rotation.y=a;
    }
    piece(tile.mesh,gem,0xffc543,0,.19,0,.47,.15,.47);
    petals.push({tile,x,y,z});
  }
  const bridgeAcross=()=>{
    if(route.bloomAt)return;
    route.bloomAt=route.time;
    for(const p of petals){
      p.tile.show(true);api.puff(p.x,p.y+.14,p.z,0xffe7af,9);
    }
  };
  const bridges=[];
  for(let i=0;i<5;i++){
    const x=i===0?0:(i%2?1:-1)*1.48,z=-65-i*3.55,y=4.54+i*.59;
    const b=api.box({x,z,y:y-.32,w:i===0?5.1:3.5,d:3.15,h:.32,tex:'wood',color:0xc7944d,house:false});
    b.show(false);bridges.push(b);
  }
  api.spring({x:-1.48,z:-79.2,top:6.97,power:19.5});
  const takeoff=api.box({x:0,z:-84,y:9.35,w:5.2,h:.6,d:4.5,tex:'wood',color:0x996237,house:false});
  const far=api.box({x:0,z:-97,y:7.5,w:5.4,h:.6,d:5,tex:'wood',color:0xab753c,house:false});
  const vine=api.ropeAnchor({from:[0,9.95,-84],to:[0,8.1,-97],fixedRope:true,label:'Swing over the falls',arc:3.3});
  vine.inter.available=()=>api.taskDone('cross');
  const riders=new Set();
  for(const [x,z,y] of [[0,-84,9.95],[0,-97,8.1]]){
    for(const side of [-1,1]){
      piece(scene,new T.CylinderGeometry(.48,.98,y,9),0x644127,x+side*3.22,y*.5-.35,z,1,1,1);
      for(let j=0;j<5;j++)leaf(0x41804a,x+side*(2+j*.45),y-.61-j*.37,z+Math.cos(j)*1.44,1.65,.9,1.54);
    }
  }
  // A waterfall veils a real walk-in hollow. The near face fades from inside.
  const veil=new T.Group();api.add(veil);
  for(let i=-7;i<=7;i++){
    const x=i*.54;
    const water=piece(veil,cube,i%2?0x63dfed:0x5ac7eb,x,3.37,-89,.56,7.5,.36);
    water.material=new T.MeshBasicMaterial({color:water.material.color,transparent:true,opacity:.63,depthWrite:false});
    leaf(0xc0faf5,x,.28,-88.65,.68,.49,.62);
  }
  for(const side of [-1,1]){
    for(let i=0;i<4;i++)leaf(0x405968,side*4.7,1.86,-89-i*1.9,2.25,3.58,1.96);
  }
  for(let i=-2;i<=2;i++)leaf(0x426271,i*1.91,6.36,-91.6,2.67,1.04,3.75);
  const cave=api.camZone({minX:-6,maxX:6,minZ:-96,maxZ:-82,height:3.3,back:6.1,yaw:0});
  for(let j=-3;j<=3;j++){
    leaf(0x334555,j*1.16,2.3,-96.5,1.58,3.9,1.51);
    const shard=piece(scene,new T.OctahedronGeometry(1),j%2?0x59f7cd:0x65bdf3,j*.94,1.1,-94.6+Math.abs(j)*.51,.53,1.96-.29*Math.abs(j),.45);
    shard.rotation.z=-j*.14;
  }
  piece(scene,new T.CylinderGeometry(2.2,2.25,.13,16),0x279ab3,0,.19,-92,1,.72,1.06);
  const light=new T.PointLight(0x80ffeb,3.3,7);light.position.set(0,2.65,-92);api.add(light);
  api.discovery({id:'eden-waterfall',name:'The emerald grotto',x:0,z:-92.6,y:h(0,-92.6),r:2.22,vRange:2,onFind:p=>{
    api.bell(4);api.servant(p,5);api.puff(0,2,-92,0x6bfbe8,16);
  }});
  for(let i=0;i<4;i++){
    const z=-101-i*3.35;
    api.box({x:i%2?-1:1,z,w:4.5,h:.42,d:3.42,y:6.12-i*1.62,tex:'wood',color:0xc08b57,house:false});
  }
  for(const side of [-1,1])for(let i=0;i<7;i++){
    const z=-53-i*10;
    api.tree(side*(11.8+(i%3)),z,.8+(i%4)*.12,i%2?0x498b36:0x2f9453);
  }
  api.leaves([[0,-47],[0,-51],[0,-69],[0,-74],[0,-82],[0,-87],[0,-91],[0,-96],[0,-111]]);
  api.camZone({minX:-13,maxX:13,minZ:-102,maxZ:-62,yaw:.18,height:10,back:16,pull:.12});
  // Flowering boughs, hanging vines and spray share the fixed scenery batch.
  function bough(x,z,y,r){
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;
      leaf(i%2?0x66ad40:0x357e43,X,y-.38,Z,.66,.32,.97).rotation.y=a;
      if(i%3===0){
        const length=1.1+(i%4)*.43;
        piece(scene,cube,0x3d813a,X,y-.4-length*.5,Z,.061,length,.062);
        for(let j=1;j<4;j++)leaf(0x92cb48,X+.15*(j%2?1:-1),y-.38-length*j/3,Z,.26,.16,.12).rotation.z=j%2?.47:-.47;
      }else if(i%3===1)leaf(0xffb94d,X,y-.13,Z,.18,.16,.18);
    }
  }
  for(const b of [takeoff,far])bough(b.mesh.position.x,b.mesh.position.z,b.platform.top,2.42);
  for(const b of bridges){
    const trim=new T.Group(),y=b.platform.top;
    for(let j=0;j<7;j++){
      const a=j*Math.PI*2/7;
      piece(trim,gem,0x54984a,b.mesh.position.x+Math.sin(a)*1.52,y-.36,b.mesh.position.z+Math.cos(a)*1.51,.55,.23,.82).rotation.y=a;
    }
    api.scenery(trim);trim.visible=false;b.leaves=trim;
  }
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const x=side*(5+i*1.73),z=-90-Math.sin(i)*2;
      leaf(0x546b63,x,2.12,z,2.23,3.81,3.1);
      leaf(0x448748,x,5.38,z,2.45,.85,3.15);
      for(let j=0;j<3;j++)leaf(0xfd917d,x+j*.52,6.17,z,.23,.23,.25);
    }
    for(let i=0;i<38;i++){
      const x=side*(5.6+Math.sin(i*4.8)*2+(i%5)*1.73),z=-49-i*1.92;
      for(let k=0;k<4;k++){
        const xx=x+Math.sin(k*2),zz=z+Math.cos(k*2),y=h(xx,zz);
        leaf(k%2?0x307446:0x7ab43b,xx,y+.12,zz,.43,.29,.45);
        leaf([0xffed9a,0xff7c86,0xb098ee,0xfffaf0][(i+k)%4],xx,y+.41,zz,.15,.18,.18);
      }
    }
    for(let i=0;i<3;i++){
      const x=side*(6.8+i*2.6),z=-118+i*.77;
      piece(scene,new T.CylinderGeometry(.21,.39,5+i,8),0x8b6338,x,2.3+i/2,z,1,1,1);
      leaf(0x3e9243,x,5+i,z,2.6,2.7,2.65);
      leaf(0xa3c948,x-.43,6.3+i,z,2.1,1.85,2.32);
      for(let k=0;k<5;k++)leaf(0xe9763d,x+Math.sin(k*4)*1.87,4+i+Math.cos(k),z+2,.23,.26,.23);
    }
  }
  // The river continues across the top of the grotto.
  piece(scene,cube,0x3ba9bf,0,7.52,-92.6,7.6,.2,7.56);
  for(let j=-7;j<=7;j++){
    leaf(0xc6fbff,j*.54,7.61,-89,.46,.21,.52);
    leaf(0x82cde4,j*.49,7.65,-91.7+Math.cos(j*3),.16,.055,1.29);
  }
  const spray=new T.InstancedMesh(gem,api.mat(0xe0ffff),40),drop=new T.Object3D();spray.frustumCulled=false;api.add(spray);
  function waterMotion(t){
    spray.visible=api.activePlayers().some(p=>Math.abs(p.pos.z+90)<26);
    if(!spray.visible)return;
    for(let i=0;i<40;i++){
      const f=(i*.618+t*1.05)%1;
      drop.position.set(3.68*Math.sin(i*7.3),7.63-7.43*f*f,-88.57+f*.5);
      drop.scale.set(.047,.075+f*.28,.065);drop.updateMatrix();spray.setMatrixAt(i,drop.matrix);
    }
    spray.instanceMatrix.needsUpdate=true;
  }
  // A stepped fern trail lets anyone who misses the bridge rejoin without a reset.
  for(let i=0;i<6;i++){
    const x=-8.9+Math.max(0,i-3)*2.22,z=-61-i*2.98,y=.87+i*1.03;
    api.box({x,z,y:y-.46,w:2.72,d:2.64,h:.46,tex:'wood',color:0x68a142,house:false});
    bough(x,z,y,1.22);
  }
  api.scenery(scene);
  const pos=(x,z,y=h(x,z))=>[x,y+.85,z];
  function next(){
    for(let i=0;i<3;i++){
      const w=route.water[i];
      if(w.n)return [i===0?'Turn the gold arrow toward the plant. Use Action.':i===1?'Turn the east wheel to feed the next bed.':'Send water down the west channel.',pos(w.x,w.z)];
      if(!w.bed.done)return ['Follow the blue water. Run through the green ring.',pos(w.bed.x,w.bed.z)];
      if(i===0&&!rabbit.named)return [rabbit.ready?'Use Action beside the rabbits.':'Follow the tracks. Catch up to the hopping rabbits!',pos(...chase[rabbit.at])];
      if(i===1&&!deer.named)return [deer.ready?'Name the deer with Action.':'Cross the stumps. Stand still near the deer.',pos(-8,-11)];
    }
    if(!dove.named)return ['Climb the three feather branches. Name the doves.',pos(11,-17.5,3.2)];
    if(!lamb.named)return [lamb.ready?'Name the lambs.':'Follow the woolly tracks to the lambs.',pos(...flock[lamb.at])];
    if(!route.stage)return ['No animal was a helper like Adam. Rest by the tree.',pos(...rest)];
    if(route.stage===1)return ['Adam slept deeply.',pos(...rest)];
    if(route.stage===2)return ['God brought the woman to Adam.',pos(...rest)];
    if(api.activePlayers().some(p=>p.pos.z< -80&&p.pos.z> -95&&p.pos.y<3)&&!route.inside)
      return ['Look behind the falling water.',pos(0,-92.6)];
    const a=route.flowers.find(f=>!f.lit);
    if(a){
      const nearBank=route.flowers.find(f=>f.lit&&api.activePlayers().some(p=>near(p,f.x,f.z,2.7)));
      if(nearBank){
        const p=petals.find(p=>p.x*nearBank.x>0);
        return ['Jump across the two white petals to the other flower.',pos(p.x,p.z,p.y)];
      }
      return [route.bloomAt?'Land on the other big flower.':'Climb both banks or jump across the flowers.',pos(a.x,a.z,a.y)];
    }
    if(!api.taskDone('spring')){
      const team=api.activePlayers();
      if(team.some(p=>p.pos.z<-64&&p.pos.y<2))return ['Missed? Climb the green steps on the left.',pos(-8.9,-61,.87)];
      return ['Climb the bridge. Bounce up and use the vine!',pos(0,-84,9.95)];
    }
    return ['Jump on a page. Hold Run for a higher finish.',pos(0,-115)];
  }
  route.objective=()=>next()[1];
  route.tick=(team,dt)=>{
    const t=route.time+=dt;
    waterMotion(SQ.state.gentleMotion?0:t);
    for(const a of route.water)if(!a.n&&!a.bed.done){
      const u=SQ.state.gentleMotion?.55:t%1;
      a.bubble.position.z=u*Math.hypot(a.bed.x-a.x,a.bed.z-a.z);
      const x=a.x+u*(a.bed.x-a.x),z=a.z+u*(a.bed.z-a.z);
      a.bubble.position.y=h(x,z)-a.arrow.position.y+.24;
    }else if(a.bed.done)a.bubble.visible=false;
    if(t<12){
      const still=SQ.state.gentleMotion;
      route.trees.forEach((g,i)=>g.scale.setScalar(still?1:Math.max(.01,Math.min(1,(t-i*.42)*.88))));
      E.brook.scale.x=still?1:Math.min(1,t*.26);
      for(const pr of E.pairs)if(!pr.named)for(const f of [pr.a,pr.b])f.mesh.scale.setScalar(still?1:Math.max(.01,Math.min(1,(t-2)*.7)));
    }
    if(!rabbit.named)track(rabbit,chase,team,dt);
    if(!route.sawFalls&&team.some(p=>p.pos.z< -64)){
      route.sawFalls=true;api.toast('A green glint behind the waterfall…',2300);
    }
    if(!lamb.named)track(lamb,flock,team,dt);
    if(!deer.named){
      const calm=team.some(p=>near(p,-8,-11,5.3)&&p.onGround&&Math.hypot(p.vel.x,p.vel.z)<.65);
      deer.calm=calm?(deer.calm||0)+dt:0;
      if(deer.calm>=1.1&&!deer.ready){deer.ready=true;api.sfx('hoof');api.toast('They came close. Use Action to name them.',2200);}
      place(deer,deer.ready?-7:-9.7,-11,null,dt,3,.09);
    }
    if(!dove.named){
      dove.ready=true;
      place(dove,11,-17.5,3.25+.13*Math.cos(t*3),dt,5,.07);
    }
    if(route.stage===1){
      const lead=team.includes(E.lead)?E.lead:team[0];
      if(lead){lead.vel.set(0,0,0);lead.pos.set(-4,restY,-40);lead.facing=.88;}
      route.sleep+=dt;
      if(route.sleep>3.4){
        route.stage=2;LEVEL.onMeet(api);
        const pair=E.family.actors;
        if(pair[1].player){
          const friend=pair[1].player;
          friend.pos.set(-1.7,h(-1.7,-40),-40);friend.vel.set(0,0,0);
        }
        for(let i=0;i<12;i++)api.puff(-2+Math.sin(i)*2,1+Math.cos(i),-40+Math.cos(i)*2,0xffedbe,3);
        api.task('meet');api.narrate('God brought the woman to the man. At last, someone like him!','Genesis 2:22–23');
        api.checkpoint({x:-4,z:-41,label:'Together in Eden'});
        Object.assign(E.finalView,{height:6,back:10,yaw:.09,focus:[-3,1.4,-40],pull:.58});
      }
    }
    if(route.stage===2){
      route.sleep+=dt;
      for(const [i,a] of E.family.actors.entries()){
        if(a.player&&!a.player.bubble&&near(a.player,-3,-40,3)){
          a.player.facing=i?-1.1:1.1;
        }
      }
      if(route.sleep>7.2){
        route.stage=3;Object.assign(E.finalView,{height:10,back:15,focus:null,pull:.1});
        api.toast('Split up, or grow a way across from either flower.',3400);
      }
    }
    if(route.stage>=2){
      for(const a of route.flowers)if(!a.lit&&team.some(p=>p.standingOn===a.b.platform&&p.onGround)){
        bridgeAcross();
        a.lit=true;a.heart.material.emissive.setHex(0x38bf86);
        api.task('cross');api.bell(3);api.puff(a.x,a.y+.3,a.z,0xffc645,12);
        if(api.taskDone('cross')){
          bridges.forEach(b=>{b.show(true);b.leaves.visible=true;});api.checkpoint({x:a.x,z:a.z,y:a.y,label:'Flower bridge'});
          api.toast('The bridge grew! Bounce from the last leaf.',2900);
        }else api.toast('Two white petals! Jump across to the other flower.',2700);
      }
      for(const p of petals){
        if(!route.bloomAt)continue;
        if(!SQ.state.gentleMotion)p.tile.mesh.scale.y=Math.min(1,.5+(t-route.bloomAt)*2);
        const rider=team.find(q=>q.onGround&&q.standingOn===p.tile.platform);
        if(!rider||p.played)continue;
        p.played=true;api.bell(route.chord?4:2);api.puff(p.x,p.y+.19,p.z,0xffcbc4,8);
        if(route.chord){route.duet=true;api.servant(rider,3);api.toast('Orchid duet!',1200);}
        route.chord=true;
      }
    }
    if(api.taskDone('cross')&&!api.taskDone('spring')){
      for(const p of team){
        if(p.ropeSwing?.anchor===vine)riders.add(p);
        if(riders.has(p)&&!p.ropeSwing&&near(p,0,-97,3)&&p.pos.y>=7.9){
          api.task('spring');api.checkpoint({x:0,z:-97,y:8.1,label:'Beyond the falls'});break;
        }
      }
    }
    const low=team.some(p=>p.pos.y<4&&p.pos.z<-80&&p.pos.z>-96&&Math.abs(p.pos.x)<7);
    cave.maxZ=low?-81:-100;
    light.visible=low;
    const inside=team.some(p=>p.pos.y<4&&p.pos.z<-88&&p.pos.z>-96&&Math.abs(p.pos.x)<4);
    if(inside!==route.inside){route.inside=inside;for(const m of veil.children)m.material.opacity=inside?.09:.63;}
    const hint=next()[0];
    if(hint!==route.hint){route.hint=hint;api.refreshHUD();}
  };
}
