/* =====================================================================
 * LEVEL 5-7: FOR SUCH A TIME  (Esther 4-8)
 * ---------------------------------------------------------------------
 * Shushan, the Persian capital. The palace is to the south (z -10..-32), the city to the north.
 * The family gathers for the fast and enters the court. Two playable banquets
 * surround the reading of the records. The new decree opens the rider route.
 *      (The posts went out "being hastened": a countdown bonus. It never fails the level.)
 * God's name is not written in the book of Esther, but He was at work all the way through.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const ESTHER = {
  MORDECAI: [0, 8],
  THRONE: [0, -27],
  TABLE: [-5, -19],
  GATES: [[-19, 22], [19, 22], [-19, -4], [19, -4], [0, 34]],
  people: [],
  letters: [],
  riders: [],
  esther: null
};

const LEVEL = {
  id: '5-7', storyLevel:true,
  bibleConnection: {passage:'Esther 2–9',text:'Haman planned to kill all the Jews. Esther risked her life to speak up for her people. We act out the story. The dishes and delivery route are for our game.'},
  world: 'World 5-7',
  title: 'For Such a Time',
  town: true,                 // houses get doors, windows, awnings (engine house kit)
  leafIcon: '👑',
  leafColor: 0xfacc15,
  leafShape: 'round',
  spawn: [2, 18],
  bounds: { minX: -21, maxX: 21, minZ: -34, maxZ: 36 },
  approach: ['stones', 'mover', 'crumbles'],   // the way in (engine): a stretch before the level's own start
  startMessage: 'Gather the Jews of Shushan to Mordecai, to fast for Queen Esther.',

  intro: [
    { text: 'For if thou altogether holdest thy peace at this time, then shall there enlargement and deliverance arise to the Jews from another place; but thou and thy father’s house shall be destroyed: and who knoweth whether thou art come to the kingdom for such a time as this?', ref: 'Esther 4:14' },
    { text: 'The king’s heart is in the hand of the LORD, as the rivers of water: he turneth it whithersoever he will.', ref: 'Proverbs 21:1' }
  ],

  introStory: [
    { art: '😠', title: 'A wicked plan', text: 'A proud man named Haman hated Mordecai, Esther\'s cousin, because Mordecai would not bow down to him. So Haman tricked the king into a law to destroy all the Jews.' },
    { art: '📜', title: 'For such a time as this', text: 'For if thou altogether holdest thy peace at this time, then shall there enlargement and deliverance arise to the Jews from another place; but thou and thy father’s house shall be destroyed: and who knoweth whether thou art come to the kingdom for such a time as this?', ref: 'Esther 4:14' },
    { art: '🙏', text: 'Go, gather together all the Jews that are present in Shushan, and fast ye for me, and neither eat nor drink three days, night or day: I also and my maidens will fast likewise; and so will I go in unto the king, which is not according to the law: and if I perish, I perish.', ref: 'Esther 4:16' }
  ],

  tasks: [
    { id: 'gather', icon: '🙏', label: 'Gather the Jews to Mordecai to fast', total: 5 },
    { id: 'court', icon: '👑', label: 'Play Esther and approach the king', total: 1, lockedUntil: 'gather' },
    { id: 'banquet', icon: '👑', label: 'Speak up and seal the letters', total: 1, lockedUntil: 'court' },
    { id: 'letters', icon: '📜', label: 'Run the king\'s letter to every gate', total: 5, lockedUntil: 'banquet' }
  ],

  memoryVerse: { text: 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.', ref: 'Romans 8:28' },

  ending: {
    verse: { text: 'The Jews had light, and gladness, and joy, and honour.', ref: 'Esther 8:16' },
    message: 'Esther was brave, God\'s people fasted, and God turned a terrible plan into a day of joy.'
  },

  quiz: [
    { q: 'What did Esther ask everyone to do before she went to the king?', ref: 'Esther 4:16', options: ['Hide', 'Fast for three days', 'Bring presents'], answer: 1 },
    { q: 'What did the king hold out to Esther?', ref: 'Esther 5:2', options: ['A golden sceptre', 'A sword', 'A scroll'], answer: 0 },
    { q: 'Whom did Esther name as the enemy at her second banquet?', ref: 'Esther 7:6', options: ['Mordecai', 'Haman', 'The king'], answer: 1 },
    { q: 'What did Mordecai’s new order let the Jews do?', ref: 'Esther 8:11', options: ['Gather and defend their lives', 'Erase the first law', 'Take the throne'], answer: 0 }
  ],

  music: {
    bpm: 98,
    notes: [64, 0, 68, 71, 73, 0, 71, 68, 69, 0, 66, 0, 64, 0, 0, 0,
            68, 0, 71, 73, 76, 0, 73, 71, 69, 0, 68, 0, 66, 64, 0, 0],
    bass: [40, 40, 45, 45, 47, 47, 40, 40]
  },

  playHint(){
    const b=ESTHER.feast,c=ESTHER.court;
    if(ESTHER.plot?.step===0)return 'Listen to the two officers by the gate. Use Action.';
    if(ESTHER.plot?.step===1)return 'Through the middle gate, then left. Warn Esther!';
    if(ESTHER.plot&&ESTHER.people.some(f=>f.state==='idle'))return 'Jump on the three gold roofs to call families, or call them on foot.';
    if(b?.procession)return 'P'+(b.procession.lead.slot+1)+' · Mordecai · Follow Haman! '+b.procession.next+'/5 banners · Jump for a bonus.';
    if(c?.lead&&!b?.line)return 'P'+(c.lead.slot+1)+' plays Esther · '+c.hint;
    if(b?.order?.visible){
      const who=b.writer();
      return (who?'P'+(who.slot+1)+' · '+who.storyName+' · ':'')+b.line;
    }
    return b?.line ? (b.lead?'P'+(b.lead.slot+1)+' plays Esther · ':'')+b.ref+' — '+b.line : ESTHER.courierTip;
  },

  onCallText(kind, n) {
    if (ESTHER.saidCall) return '';                                    // (said once; after that they just come)
    ESTHER.saidCall = true;
    if(LEVEL.liveOpening)return 'They know the way to Mordecai. Keep calling others on foot!';
    return n > 1 ? n + ' people follow you to Mordecai.' : 'Someone follows you to Mordecai.';
  },

  /* ---------- ground shape ---------- */
  terrain(x, z) {
    let h = Math.sin(x * 0.3) * Math.cos(z * 0.22) * 0.08;
    const pd = Math.hypot(x - 9, z + 20);                                // the palace garden pool
    if (pd < 2.6) h -= 1.8 * Math.min(1, (2.6 - pd) / 0.9);
    return h;
  },

  groundColor(x, z, h) {
    if (h < -0.8) return 0x3b82c4;
    if (z < -10 && Math.abs(x) < 12) return (Math.floor(x / 2) + Math.floor(z / 2)) % 2 ? 0xe5d3a8 : 0xd9c79c;   // palace courts
    return (Math.floor(x / 3) + Math.floor(z / 3)) % 2 ? 0xc6b088 : 0xbca67e;
  },

  /* ---------- build ---------- */
  build(api) {
    this.sceneActionsOnly=false;
    const T = api.THREE;
    const person = (robe, scarf, s, o) => api.person(robe, scarf, s, o);   // friendly round townsfolk (engine)
    const wallC = 0xd8c39a;

    // --- the palace: outer court wall with a gate, the throne room ---
    api.box({ x: -7.5, z: -10, w: 9, d: 1, h: 3.6, color: wallC });
    api.box({ x: 7.5, z: -10, w: 9, d: 1, h: 3.6, color: wallC });
    api.box({ x: -12, z: -21, w: 1, d: 23, h: 3.6, color: wallC });
    api.box({ x: 12, z: -21, w: 1, d: 23, h: 3.6, color: wallC });
    api.box({ x: 0, z: -32, w: 25, d: 1.4, h: 5.5, color: 0xcbb38a });
    // inner court gate posts
    [-2.4, 2.4].forEach((dx) => api.box({ x: dx, z: -22, w: 0.8, d: 0.8, h: 3.2, color: 0xb59a6d }));
    [-9, -5.5, 5.5, 9].forEach((x) => api.box({ x, z: -22, w: 3.5, d: 0.6, h: 2.2, color: 0xcbb38a }));
    // the throne and the king
    const [kx, kz] = ESTHER.THRONE;
    const dais = new T.Mesh(new T.BoxGeometry(4, 0.4, 3), api.mat(0x7c3aed)); dais.position.set(kx, 0.2, kz - 2.2); api.add(dais);
    const throne = new T.Mesh(new T.BoxGeometry(1.6, 2.2, 1), api.mat(0xd4a017)); throne.position.set(kx, 1.3, kz - 3); api.add(throne);
    const king = person(0x6d28d9, 0xfacc15); king.position.set(kx, 0.4, kz - 2.4); api.add(king); ESTHER.king = king;
    const sceptre = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.4, 6), new T.MeshLambertMaterial({ color: 0xfacc15, emissive: 0x5a4500 }));
    sceptre.position.set(0.45, 1.0, 0.2); sceptre.rotation.x = 0.2; king.add(sceptre); ESTHER.sceptre = sceptre;
    const tip=new T.Mesh(new T.SphereGeometry(.13,12,8),sceptre.material);
    tip.position.y=.7;sceptre.add(tip);
    // royal garden pool
    const pool = new T.Mesh(new T.CircleGeometry(2.5, 24), new T.MeshLambertMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.8 }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(9, -0.5, -20); api.add(pool);

    // --- Queen Esther ---
    const est = api.storyPerson(0xbe185d,0xfde68a,1,{witness:'Esther',beard:false,register:false});
    est.position.set(-7,api.terrain(-7,-15),-15);api.add(est);
    ESTHER.esther={mesh:est,pos:est.position};
    const c=ESTHER.court={lead:null,offered:false,reach:0};
    const guide=new T.Mesh(new T.RingGeometry(.84,1,36),api.mat(0xffda65));
    guide.rotation.x=-Math.PI/2;guide.position.set(-7,.13,-15);api.add(guide);
    const speak=text=>{
      c.hint=text;
      if(SQ.Speech.on())SQ.Speech.say(text);
      api.refreshHUD();
    };
    api.interact({x:-7,z:-15,r:2.5,priority:22,label:'Play as Queen Esther',
      available:()=>!c.lead&&!api.taskDone('court')&&(!LEVEL.liveOpening||api.taskDone('warn')),
      can:()=>api.taskDone('gather')||'Gather the people for the fast first.',
      use(p){
        if(c.lead)return;
        ESTHER.plot?.streets.close();
        c.lead=p;
        c.cast=api.storyCast([{name:'Esther',model:est},
          ...[0x326456,0x525a91,0x993959].map((robe,i)=>({name:'Attendant '+(i+1),robe,scarf:0xffde91,look:{beard:false}}))],{
          assign(i,party){
            if(!party.includes(c.lead))c.lead=party[0]||c.lead;
            return i?party.filter(q=>q!==c.lead)[i-1]:party.find(q=>q===c.lead);
          }});
        guide.position.set(kx,.18,kz+3);
        speak('I was not called. I could die. I will go to the king. · Enter the inner court.');
      }});
    c.update=dt=>{
      guide.visible=api.taskDone('gather')&&!api.taskDone('court');
      if(!c.lead||api.taskDone('court'))return;
      const p=c.lead;
      if(!c.offered&&!p.bubble&&p.joined&&Math.abs(p.pos.x-kx)<2.8&&p.pos.z<kz+4.9){
        c.offered=true;guide.position.set(kx,.43,kz-1);
        speak('The king holds out his golden scepter! Step closer and touch its tip.');
      }
      if(c.offered){
        c.reach=Math.min(1,c.reach+(SQ.state.gentleMotion?1:dt*1.7));
        const view=ESTHER.view;
        if(!SQ.state.gentleMotion){
          view.yaw=-.62*c.reach;view.height=9-3*c.reach;view.back=11-3*c.reach;
        }
        sceptre.rotation.x=.2+c.reach;
        sceptre.position.set(.45-.15*c.reach,1+.1*c.reach,.2+.5*c.reach);
      }
    };
    api.interact({x:kx,z:kz-1,r:1.85,priority:24,label:'Touch the golden scepter',
      available:()=>c.reach===1&&!api.taskDone('court'),
      can:p=>p===c.lead||'Let Esther touch the scepter.',
      use(p){
        if(p!==c.lead||api.taskDone('court'))return;
        api.task('court');guide.visible=false;api.servant(p,6,'for speaking up for your people!');
        LEVEL._sceptre(api);
      }});

    // --- the city: houses, Mordecai at the king's gate, the people to gather ---
    [[-12, 28, 4], [10, 30, 4], [-15, 8, 4], [14, 10, 3.5], [-6, 22, 3], [6, 20, 3], [-9, 0, 3.5], [8, 0, 3]].forEach(([x, z, w]) => api.box({ x, z, w, d: w, h: 3, color: 0xd2bd92 }));
    const mord = person(0x1e3a8a, 0x57534e, 1, { age: 'elder', beard: true }); mord.position.set(ESTHER.MORDECAI[0] + 1.6, 0, ESTHER.MORDECAI[1] - 1.4); api.add(mord);ESTHER.gateMord=mord;
    const ring = new T.Mesh(new T.RingGeometry(3.1, 3.4, 30), new T.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.5, side: T.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(ESTHER.MORDECAI[0], 0.06, ESTHER.MORDECAI[1]); api.add(ring);
    [[-16, 24], [15, 26], [-17, 2], [17, 5], [3, 31]].forEach(([x, z], i) => {
      ESTHER.people.push(api.follower({ x, z, kind: 'person', mesh: person([0x57534e, 0x9a3412, 0x0e7490, 0x4d7c0f, 0x7c3aed][i], 0xd6d3d1),
        deliverTo: { x: ESTHER.MORDECAI[0], z: ESTHER.MORDECAI[1], r: 3.2 },
        parkAt: (f) => { const k = ESTHER.people.indexOf(f), a = k / 5 * Math.PI * 2; return [ESTHER.MORDECAI[0] + Math.cos(a) * 2.2, 0, ESTHER.MORDECAI[1] + Math.sin(a) * 2.2]; },
        onDeliver(p, f) {
          api.task('gather'); api.servant(p, 4, 'for gathering God\'s people!');
          f.mesh.scale.y = 0.8;                                         // kneeling in prayer
          if (api.taskDone('gather')) api.toast('🙏 For three days God\'s people fasted. Then Esther put on her royal clothes. Meet her by the palace gate to play Esther!', 4500);   // (the task board counts the others)
        } }));
    });

    // --- the king's letters on the scribes' table, and the five gates with riders ---
    const [ttx, ttz] = ESTHER.TABLE;
    const table = new T.Mesh(new T.BoxGeometry(2.6, 0.15, 1.2), api.mat(0x6b4f2a)); table.position.set(ttx, 0.8, ttz); api.add(table);
    // one satchel of sealed letters; each rider takes one as you run past the gate (a loop, not five round trips)
    const sat = new T.Group();
    const bag = new T.Mesh(new T.BoxGeometry(0.7, 0.5, 0.3), api.mat(0x7c4a1e)); sat.add(bag);
    for (let k = 0; k < 3; k++) { const sc = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.55, 8), api.mat(0xf5e6c4)); sc.rotation.z = Math.PI / 2; sc.position.set(0, 0.32, -0.1 + k * 0.1); sat.add(sc); }
    const seal = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.04, 8), api.mat(0xb91c1c)); seal.rotation.x = Math.PI / 2; seal.position.set(0, 0, 0.16); sat.add(seal);
    ESTHER.satchel = api.gatherable({ x: ttx, z: ttz + 1.6, mesh: sat, onGet() { api.sfx('coin'); } });
    ESTHER.satchel.hidden = true; sat.visible = false;                 // the letter is not written yet
    ESTHER.GATES.forEach(([gx, gz]) => ESTHER.letters.push({ x: gx * 0.86, z: gz + (gz === 34 ? -2 : 0), delivered: false }));
    ESTHER.GATES.forEach(([gx, gz]) => {
      const side = gz === 34;
      api.box({ x: gx + (side ? -2.2 : 0), z: gz + (side ? 0 : -2.2), w: side ? 1 : 1, d: 1, h: 3.4, color: 0xb59a6d });
      api.box({ x: gx + (side ? 2.2 : 0), z: gz + (side ? 0 : 2.2), w: 1, d: 1, h: 3.4, color: 0xb59a6d });
      const g = new T.Group();
      const horse = api.animalMesh('horse'); g.add(horse);
      const legs = horse.children.filter(c=>c.name==='leg');
      const rider = person(0x0f766e, 0xf5f5f4, 0.8); rider.position.y = horse.userData.back; g.add(rider);
      const rx = gx * 0.86, rz = gz + (side ? -2 : 0);
      g.position.set(rx, 0, rz); g.rotation.y = side ? 0 : (gx > 0 ? Math.PI / 2 : -Math.PI / 2); api.add(g);
      const tags=['Wait for the letters','Get the satchel first','Run past with letters'].map(line=>{
        const sign=api.worldSign(['Royal courier',line],4.2);
        if(sign){sign.position.set(rx,4.7,rz-.65);sign.visible=false;api.add(sign);}
        return sign;
      });
      ESTHER.riders.push({ tags, g, legs, x: rx, z: rz, dx: side ? 0 : Math.sign(gx), dz: side ? 1 : 0, go: undefined });
    });

    // --- fragments ---
    // 1: the palace garden pool (the Fisherman nets it)
    api.hazard({ x: 9, z: -20, r: 2.3 }, { maxY: -0.6, except: (p) => p.role.id === 'fisherman', msg: 'Splash! The garden pool is deep (the Fisherman can wade).' });
    api.fragment({ x: 9, z: -20, y: 0.2, net: true });
    // 2: crumbling stones up onto the palace wall
    [[-15, -12, 1.2], [-15, -14.4, 2.4], [-14.4, -16.8, 3.4]].forEach(([x, z, t]) => api.crumble({ x, z, top: t }));
    api.fragment({ x: -12, z: -19, y: 3.6 + 1.3 });
    // 3: a spring up onto a city tower
    api.box({ x: 16, z: 16, w: 2.4, d: 2.4, h: 4.2, color: 0xc0a679 });
    api.spring({ x: 16, z: 12.8 });
    api.fragment({ x: 16, z: 16, y: 4.2 + 1.3 });

    // --- Golden Scroll challenge course: west side of the city ---
    const plan = [['block', 1.0], ['float', 1.0], ['crumble', 0.9], ['float', 0.8], ['spring', 0.2], ['float', 4.2], ['crumble', 0.6]];
    let ctop = 0;
    api.course(plan.map(([kind, rise], i) => {
      const z = 18 - i * 2.4, x = -19.5 + (i % 2 ? 0.3 : -0.3);
      ctop = i === 0 ? api.terrain(x, z) + 1.0 : ctop + rise;
      return { x, z, top: ctop, kind };
    }));

    api.leaves([[0, 24], [-4, 16], [4, 14], [0, 2], [-6, -6], [6, -6], [0, -14], [-6, -26], [6, -26], [-15, -14.4, 3.3], [12, 22], [-12, 14]]);
    // camera: the palace court, where Esther walks up to the king
    ESTHER.view=api.camZone({ minX: kx - 7, maxX: kx + 7, minZ: kz - 4, maxZ: kz + 10, yaw: 0, height: 9, back: 11, focus: [kx, 1, kz - 2], pull: 0.4 });

    LEVEL._banquet(api);

    // BEGIN PALACE THEATER ART
    // Shallow painted masonry and capitals stay on the existing palace walls/posts.
    // These are stylized scenery, not an archaeological reconstruction or new entrances.
    const palaceMaterials={stone:api.texMat(0xe5d5ae,'stone'),blue:api.texMat(0x356d89,'clay'),gold:api.texMat(0xb28b3b,'bronze'),cloth:api.texMat(0x6d426e,'cloth')};
    const palaceParts=[];
    const part=(name,x,y,z,r)=>{const g=new T.Group();g.name=name;g.position.set(x,y,z);g.userData.landmark='shushan-palace';palaceParts.push({g,r});return g;};
    const piece=(g,geo,m,x,y,z)=>{const mesh=new T.Mesh(geo,m);mesh.position.set(x-g.position.x,y-g.position.y,z-g.position.z);mesh.castShadow=true;g.add(mesh);return mesh;};
    const trim=(g,x,y,z,w,h,d,m)=>piece(g,new T.BoxGeometry(w,h,d),m,x,y,z);
    [-7.5,7.5].forEach(x=>{
      const base=api.terrain(x,-10),g=part('palace-outer-wing',x,base+1.8,-10,4),face=-9.44;
      // The six-metre opening between the wings remains completely clear.
      trim(g,x,base+.5,face,8.75,.38,.09,palaceMaterials.blue);
      trim(g,x,base+2.92,face,8.75,.36,.09,palaceMaterials.blue);
      trim(g,x,base+3.18,face+.015,8.8,.075,.1,palaceMaterials.gold);
      for(const dx of [-3.85,3.85]){
        trim(g,x+dx,base+1.8,face,.42,3.5,.14,palaceMaterials.stone);
        trim(g,x+dx,base+3.36,face+.015,.67,.25,.16,palaceMaterials.gold);
      }
      for(let i=-3;i<=3;i++){
        const rosette=piece(g,new T.CylinderGeometry(.12,.12,.035,8),palaceMaterials.gold,x+i,base+2.92,face+.07);rosette.rotation.x=Math.PI/2;
        trim(g,x+i,base+.5,face+.06,.14,.14,.035,palaceMaterials.stone);
      }
    });
    // A framed royal backdrop behind the king, painted onto the solid rear wall.
    const rearBase=api.terrain(0,-32),rear=part('palace-throne-backdrop',0,rearBase+2.75,-32,4),rearFace=-31.25;
    trim(rear,0,rearBase+.55,rearFace,24.5,.55,.08,palaceMaterials.blue);
    trim(rear,0,rearBase+5.12,rearFace,24.5,.36,.08,palaceMaterials.blue);
    trim(rear,0,rearBase+5.38,rearFace+.015,24.5,.1,.1,palaceMaterials.gold);
    trim(rear,0,rearBase+2.55,rearFace,4.7,3.6,.09,palaceMaterials.cloth);
    for(const x of [-10,-5,5,10]){
      trim(rear,x,rearBase+2.8,rearFace,.42,5.1,.16,palaceMaterials.stone);
      trim(rear,x,rearBase+4.95,rearFace+.02,.7,.3,.18,palaceMaterials.gold);
    }
    for(const x of [-2.45,2.45])trim(rear,x,rearBase+2.55,rearFace+.02,.14,3.85,.12,palaceMaterials.gold);
    trim(rear,0,rearBase+4.43,rearFace+.02,5.05,.16,.12,palaceMaterials.gold);
    for(let i=-10;i<=10;i+=2){const flower=piece(rear,new T.CylinderGeometry(.14,.14,.035,8),palaceMaterials.gold,i,rearBase+5.12,rearFace+.065);flower.rotation.x=Math.PI/2;}
    // Capitals and painted plinths fit inside the original square inner-gate piers.
    for(const x of [-2.4,2.4]){
      const base=api.terrain(x,-22),g=part('palace-inner-pier',x,base+1.6,-22,.55);
      trim(g,x,base+.22,-21.57,.72,.38,.08,palaceMaterials.blue);
      trim(g,x,base+2.82,-21.57,.72,.26,.08,palaceMaterials.blue);
      trim(g,x,base+1.55,-21.56,.4,2.1,.08,palaceMaterials.stone);
      piece(g,new T.CylinderGeometry(.37,.31,.24,12),palaceMaterials.gold,x,base+3.05,-22);
    }
    // Side-wall bands leave the walkable 3.6m wall tops exposed.
    for(const x of [-12,12]){
      const base=api.terrain(x,-21),g=part('palace-court-side',x,base+1.8,-21,4),face=x-Math.sign(x)*.56;
      trim(g,face,base+.5,-21,.08,.35,21.8,palaceMaterials.blue);
      trim(g,face,base+3.08,-21,.08,.22,21.8,palaceMaterials.blue);
      for(const z of [-29,-25,-17,-13])trim(g,face-Math.sign(x)*.02,base+1.85,z,.09,1.5,.16,palaceMaterials.gold);
    }
    palaceParts.forEach(({g,r})=>{api.scenery(g);api.fadeScenery(g,r);});
    ESTHER.palaceArt=palaceParts.map(p=>p.g);
    // END PALACE THEATER ART
  },

  // A short play on the existing palace floor. One family, one Esther at a time.
  // All actions are shared. No response can change the account or cost a life.
  _banquet(api) {
    const E=ESTHER,T=api.THREE;
    const b=E.feast={phase:'waiting',served:new Set(),spots:[],age:0};
    const hall=b.hall=new T.Group();hall.name='Esther’s banquets';hall.visible=false;api.add(hall);
    const gold=0xf6c44b,cream=0xffe9b3,red=0x932b49;
    function part(parent,geo,c,x,y,z){
      const m=new T.Mesh(geo,api.mat(c));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;
    }
    const box=(g,x,y,z,w,h,d,c)=>part(g,new T.BoxGeometry(w,h,d),c,x,y,z);
    const disc=(g,x,y,z,r,h,c)=>part(g,new T.CylinderGeometry(r,r*.89,h,16),c,x,y,z);
    const bead=(g,x,y,z,r,c)=>part(g,new T.SphereGeometry(r,10,7),c,x,y,z);
    function label(parent,name,y){
      const sign=api.worldSign([name],1.95);
      if(sign){sign.position.set(0,y,0);parent.add(sign);}
      return sign;
    }
    function actor(name,robe,scarf){
      const a=api.storyPerson(robe,scarf,1.1,{register:false,witness:name,courtCrown:true});
      a.name=name;hall.add(a);return a;
    }
    const haman=b.haman=actor('Haman',0x512451,0x942935);
    const hat=haman.userData.storyActor.head;
    disc(hat,0,.6,0,.37,.19,0x5b233c);disc(hat,0,.53,0,.38,.055,gold);
    bead(hat,0,.61,.37,.066,0x65d5c1);
    label(haman,'Haman',2.57);
    const queen=b.queen=actor('Esther',0xb12053,0xffd987);
    const head=queen.userData.storyActor.head;
    disc(head,0,.58,0,.335,.18,gold);
    for(let i=0;i<7;i++){
      const a=i*Math.PI*2/7;
      bead(head,.29*Math.sin(a),.71,.29*Math.cos(a),.075,i?gold:0x42bfcc);
    }
    const king=b.king=actor('King',0x572796,gold);
    disc(king.userData.storyActor.head,0,.6,0,.38,.24,gold);
    label(king,'King',2.6);king.position.set(0,.18,-29.15);
    const table=b.table=new T.Group();hall.add(table);
    box(table,0,.075,-27,10.4,.07,5.9,gold);
    box(table,0,.12,-27,10.22,.07,5.72,0x1c5965);
    box(table,0,.165,-27,9.74,.045,5.32,0x80223d);
    for(const x of [-2.22,2.22]){
      box(table,x,.52,-27.65,.32,.85,1.2,0x603225);
      for(const z of [-28.5,-26.8])disc(table,x,z===-28.5?1.03:.98,z,.23,.08,gold);
    }
    box(table,0,.87,-27.65,5.6,.19,1.96,0x583623);
    box(table,0,.99,-27.65,5.68,.08,2.02,gold);
    box(table,0,1.05,-27.65,5.56,.06,1.9,0x256c79);
    box(table,0,1.09,-27.65,1,.035,1.92,red);
    for(const x of [-2,0,2]){
      disc(table,x,1.13,-27.7,.39,.07,gold);
      disc(table,x,1.17,-27.7,.33,.04,cream);
      disc(table,x+.52,1.27,-28,.065,.33,gold);
      disc(table,x+.52,1.47,-28,.155,.2,gold);
    }
    for(const side of [-1,1]){
      const x=side*5.65;
      box(hall,x,1.9,-29.8,.25,3.8,.25,gold);
      box(hall,x,2.53,-29.72,1.28,2.4,.11,red);
      box(hall,x,1.42,-29.63,1.28,.1,.1,gold);
      box(hall,x,2.42,-29.62,.56,.56,.11,gold).rotation.z=.785;
      disc(hall,x,1.12,-26.75,.12,2.24,gold);
      disc(hall,x,2.2,-26.75,.36,.2,gold);
      const flame=bead(hall,x,2.52,-26.75,.2,0xffbb42);flame.scale.y=1.65;
      flame.material=flame.material.clone();flame.material.emissive.setHex(0xe47712);
    }
    const plates=[];
    for(const side of [-1,1]){
      const dish=new T.Group();table.add(dish);plates.push(dish);
      disc(dish,0,0,0,.54,.095,cream);
      for(let j=-1;j<=1;j++){
        if(side<0)bead(dish,j*.26,.15,0,.18,0xeeb151).scale.set(.78,.75,1.65);
        else for(let k=-1;k<=1;k++)bead(dish,j*.19,.15+(j===0?.14:0),k*.18,.14,k?0x9b3851:0x87a53c);
      }
      box(table,side*4.7,.53,-25.35,1.2,.98,1.06,0x70422b);
      box(table,side*4.7,1.05,-25.35,1.3,.09,1.14,gold);
    }
    const ledger=b.ledger=new T.Group();hall.add(ledger);
    ledger.position.set(-3.85,0,-27.1);
    box(ledger,0,.64,0,1.8,1.28,1.2,0x754025);
    box(ledger,0,1.31,0,1.94,.1,1.34,gold);
    box(ledger,0,1.41,0,1.43,.08,1,cream);
    for(let i=0;i<4;i++)box(ledger,0,1.46,i*.2-.3,1.02,.02,.046,0x673d28);
    label(ledger,'Royal records',2.25);
    const mord=actor('Mordecai',0x214789,0xffdb6e);
    mord.position.set(-2.2,0,-27.9);const mordLabel=label(mord,'Mordecai',2.54);
    const horse=new T.Group();hall.add(horse);
    box(horse,0,.82,0,1.65,.72,.65,0x99552f);
    box(horse,.76,1.42,0,.49,.92,.54,0x874627).rotation.z=-.3;
    box(horse,1.09,1.8,0,.84,.47,.5,0x99552f);
    for(const d of [-1,1]){
      bead(horse,1,1.88,d*.262,.046,0x291c1b);
      box(horse,.81,2.1,d*.16,.13,.24,.11,0x6b3723);
      for(const x of [-.59,.59])box(horse,x,.35,d*.21,.2,.7,.18,0x713d27);
    }
    box(horse,0,1.17,0,.88,.22,.81,gold);
    box(horse,0,1.22,0,.76,.21,.84,0x692988);
    // Esther 8:8–14. Only the second decree can be written and sealed.
    const order=b.order=new T.Group();order.visible=false;hall.add(order);
    order.position.set(0,0,-27.45);
    box(order,-1.7,.47,-1.7,1.65,.94,1.15,0x754025);
    box(order,-1.7,.96,-1.7,1.75,.08,1.22,gold);
    box(order,0,.62,0,9.4,1.24,1.3,0x754025);
    box(order,0,1.27,0,9.6,.12,1.44,gold);
    const paper=new T.Group();order.add(paper);
    paper.position.y=1.63;paper.rotation.x=.37;
    const sheet=box(paper,0,0,0,1,.06,1.24,cream);
    const roll=x=>{const r=disc(paper,x,.04,0,.135,1.53,0xf4ce83);r.rotation.x=Math.PI/2;return r;};
    roll(-4.22);const edge=roll(-3.8);
    const ink=Array.from({length:3},(_,i)=>box(paper,0,.05,(i-1)*.24,1,.025,.06,0x42212b));
    const wax=b.wax=disc(paper,0,.12,0,.42,.16,0xaf1834);
    const sealMark=box(paper,0,.22,0,.35,.04,.35,gold);sealMark.rotation.y=Math.PI/4;
    const ring=new T.Group();order.add(ring);
    const band=part(ring,new T.TorusGeometry(.33,.085,8,20),gold,0,.42,0);
    band.rotation.y=.2;
    disc(ring,0,.11,0,.32,.16,gold);disc(ring,0,.02,0,.23,.1,0x19a690);
    const letters=[-1,0,1].map(i=>{
      const letter=new T.Group();order.add(letter);
      letter.position.set(3.65+i*.26,1.62,i*.27);
      disc(letter,0,0,0,.15,1.32,cream).rotation.z=Math.PI/2;
      disc(letter,0,0,0,.16,.17,red).rotation.z=Math.PI/2;
      return letter;
    });
    const duties={seal:'Royal scribe',stamp:'Mordecai',dispatch:'Courier'};
    b.writer=()=>{
      const party=cast();
      return party.find(p=>p.storyName===duties[b.phase])||party.find(p=>p.storyName==='Mordecai')||b.lead;
    };
    const marker=new T.Mesh(new T.RingGeometry(.77,.9,32),new T.MeshBasicMaterial({color:0xffdc55,side:T.DoubleSide}));
    marker.rotation.x=-Math.PI/2;hall.add(marker);
    const cast=()=>api.walkingParty().filter(p=>SQ.outing.present(p)&&!p.bubble);
    const attendants=['Palace attendant','Cupbearer','Table servant'].map((name,i)=>({
      name,model:actor(name,[0x296459,0x355389,0x614671][i],0xeadac1)
    }));
    attendants.forEach(a=>a.model.visible=false);
    function role(p){
      b.cast?.end();b.lead=p;queen.visible=false;
      if(p)b.cast=api.storyCast([{name:'Esther',model:queen},...attendants],{
        assign:(i,party)=>i?party.filter(q=>q!==b.lead)[i-1]:b.lead,pose:i=>({
          talking:!i&&['plot','question','verdict'].includes(b.phase)&&b.age<2.7,
          expression:b.phase==='verdict'?'worry':i?'listen':b.phase==='question'?'worry':'calm',
          turn:b.phase==='verdict'?.36:b.phase==='plead'||b.phase==='question'?-.2:0,
          headPitch:b.phase==='question'?.11:0
        })
      });
    }
    function act(phase,line,ref){
      b.phase=phase;b.line=line;b.ref=ref;b.age=0;
      SQ.state.objectiveTimer=0;
      const night=phase==='record'||phase==='honor';
      order.visible=!!duties[phase];
      king.position.set(order.visible?-1.7:0,order.visible?1:.18,-29.15);
      if(mordLabel)mordLabel.visible=!order.visible;
      ledger.visible=phase==='record';table.visible=!night&&!order.visible;
      horse.visible=phase==='honor';
      if(!order.visible)mord.visible=horse.visible;
      haman.visible=!order.visible&&!['prepare','record'].includes(phase);
      if(phase==='record')role(null);
      if(phase==='plead'){
        const ps=cast();role(ps.find(q=>q!==b.first)||ps[0]);
        haman.rotation.set(0,-.65,0);haman.position.set(3.38,.16,-27.65);
      }
      if(phase==='accuse')king.rotation.y=-.25;
      if(phase==='verdict'){king.rotation.y=1.04;api.sfx('hit');}
      if(phase==='seal'){
        b.written=0;
        role(null);
        const party=cast();b.lead=party.find(q=>q!==b.first)||party[0];
        b.cast=api.storyCast([{name:'Esther',model:queen},{name:'Mordecai',model:mord},
          {name:'Royal scribe',model:attendants[0].model},{name:'Courier',model:attendants[1].model}],
          {assign:(i,ps)=>i?ps.filter(q=>q!==b.lead)[i-1]:b.lead});
        king.rotation.y=0;api.sfx('page');}
      if(SQ.Speech.on())SQ.Speech.say(line);
      api.refreshHUD();
    }
    const bounds={minX:-6.4,maxX:6.4,minZ:-26.05,maxZ:-23.25};
    function station(phase,x,z,title,run,extra=()=>true){
      const available=()=>b.phase===phase&&extra();
      const spot=api.interact({x,y:.1,z,r:1.48,vRange:1.8,priority:30,sceneAction:true,available,
        label:title,can:()=>b.age<.4?'Listen, then press again.':true,
        use(p){if(available()&&b.age>=.4)run(p);}});
      b.spots.push(spot);
    }
    b.target=()=>b.procession?b.procession.target():b.spots.find(s=>s.available());
    station('enter',0,-25.4,'Enter the banquet',p=>{
      if(!api.enterSection(bounds,[0,.2,-24.25],'Esther’s banquet'))return api.toast('Put down what you’re carrying and gather your friends.',2400);
      SQ.state.level.sceneActionsOnly=true;LEVEL.hideCheckpoint=true;hall.visible=true;E.king.visible=false;E.court.cast?.end();E.court.lead=null;E.esther.mesh.visible=false;
      b.first=p;role(p);
      E.view.yaw=0;E.view.height=5.6;E.view.back=9;E.view.pull=.84;E.view.focus=[0,1,-26.5];
      act('prepare','The king and Haman are coming. Serve bread on the left and fruit on the right.','Esther 5:4–5');
    });
    for(const side of [-1,1])station('prepare',side*4.7,-24.65,side<0?'Serve bread':'Serve fruit',p=>{
      b.served.add(side);api.sfx('pickup');api.puff(side*4.7,1.5,-25.35,cream,6);
      SQ.state.objectiveTimer=0;
      if(b.served.size===2){
        haman.position.set(3.38,.16,-27.65);haman.rotation.y=-.65;
        act('invite','King · Esther, what would you like me to give you?','Esther 5:6');
      }
    },()=>!b.served.has(side));
    station('invite',0,-25.35,'Invite both back tomorrow',()=>{
      act('plot','Esther · Come back tomorrow with Haman. Then I will tell you.','Esther 5:7–8');
    });
    station('plot',3.4,-25.55,'Hear Haman’s plan',()=>{
      act('threat','Haman · Only I went with the king to Esther’s feast! But what good is it while Mordecai sits at the gate?','Esther 5:12–13');
    });
    station('threat',0,-24.5,'See what happened that night',()=>{
      act('record','Haman built gallows to hang Mordecai. That night the king could not sleep. He asked to hear the royal records.','Esther 5:14–6:1');
    });
    station('record',-3.85,-25.6,'Read the royal records',p=>{
      if(LEVEL.liveOpening){
        if(!api.enterSection({minX:-6,maxX:6,minZ:-7.7,maxZ:32.8},[0,.1,29],'The royal horse'))return;
        act('honor','The king remembered Mordecai! Haman had to lead him through the city on the king’s horse.','Esther 6:1–11');
        b.procession=estherRide(api,p,()=>{
          if(!api.enterSection(bounds,[0,.2,-24.25],'The second banquet'))return false;
          b.procession=null;
          hall.add(haman);hall.visible=true;
          act('plead','King · Queen Esther, what is your request?','Esther 7:1–2');
          api.narrate('Haman returned home in shame. The king’s officials came to hurry him to Esther’s second banquet.','Esther 6:12–14');
          return true;
        });
        return;
      }
      if(api.storyPart?.('honorRide',()=>act('honor','Haman returned in shame. The king’s attendants came to hurry him to Esther’s second banquet.','Esther 6:12–14')))return;
      act('honor','Mordecai once saved the king’s life! The king ordered Haman to lead Mordecai through town on the royal horse.','Esther 6:2–11');
    });
    station('honor',3.85,-25.6,'Return for the second banquet',()=>{
      act('plead','King · Queen Esther, what is your request?','Esther 7:1–2');
    });
    station('plead',0,-25.45,'Ask the king to spare your people',()=>{
      act('question','Esther · Spare my life and the lives of my people! We have been sold to be killed.','Esther 7:3–4');
    });
    station('question',-2.3,-25.55,'Hear the king’s answer',()=>{
      act('accuse','King · Who would dare to do this?','Esther 7:5');
    });
    station('accuse',3.38,-25.55,'Name Haman',()=>{
      act('verdict','Esther · Our enemy is this wicked Haman! Haman was terrified.','Esther 7:6');
    });
    station('verdict',0,-25.45,'Hear what happened to Haman',()=>{
      act('seal','Haman was hanged on his own gallows. The order still stood. Esther pleaded again.','Esther 7:9–8:6');
    });
    station('seal',-3.85,-24.8,'Unroll the new decree',p=>{
      b.pen=p;api.sfx('page');
      act('stamp','The king allowed a new order. The Jews could defend their lives. Jump on the ring or use Action.','Esther 8:8–11');
    });
    function stamp(){
      if(b.phase!=='stamp'||b.age<.4)return;
      b.written=1;
      api.sfx('hit');api.puff(0,1.62,-27.45,gold,9);
      act('dispatch','Sealed with the king’s ring! Take the letters on the right to the riders.','Esther 8:10–14');
    }
    station('stamp',0,-24.8,'Press the king’s ring',stamp);
    station('dispatch',3.85,-24.8,'Send Mordecai’s new decree',()=>{
      if(!api.enterSection(null,[0,.1,-24.4],'The king’s letters'))return api.toast('Put down what you’re carrying first.',2000);
      role(null);SQ.state.level.sceneActionsOnly=false;LEVEL.hideCheckpoint=false;hall.visible=false;b.phase='sent';b.line=null;
      E.view.height=9;E.view.back=11;E.view.pull=.4;E.view.focus=[0,1,-29];
      E.king.visible=true;E.esther.mesh.visible=true;E.esther.mesh.position.set(-1.52,.1,-27);
      api.task('banquet');
      api.story([{art:'📜',title:'The first law could not be erased',text:'With the king’s permission, Mordecai wrote a new order. The Jews could gather and defend their lives against anyone who attacked them. Esther 8:8–14.'}],()=>{
        E.satchel.hidden=false;E.satchel.mesh.visible=true;
        // Optional horses for the family, including anyone joining during the dispatch.
        E.courierMounts=[-6,-4,-2,0].map(x=>api.follower({
          x,z:-15,kind:'horse',ride:true,rideSpeed:1.35,seat:1.48,call:false,waitForRider:true
        }));
        api.toast('Esther 8:10 · Get the letter bag. Ride or run past all five riders!',4200);
        E.cd=api.countdown({seconds:100,label:'Royal riders',onEnd:()=>api.toast('Keep going! The letters still matter.',2200)});
      });
    });
    const beats={plot:3.32,threat:4.65,question:3.4,verdict:3.48};
    b.tick=dt=>{
      b.age+=dt;
      if(b.procession){b.procession.tick(dt);return;}
      if(!hall.visible)return;
      if(LEVEL.liveOpening){
        // Let the exchange play while players move. Action can still advance it.
        if(b.age>=beats[b.phase]){
          const next=b.target();
          if(next)next.use(b.lead);
        }
      }
      if(b.lead&&!cast().includes(b.lead)){
        if(order.visible)b.lead=cast()[0];else role(cast()[0]);
      }
      if(order.visible){
        const writing=b.phase==='stamp',sent=b.phase==='dispatch';
        if(writing){
          // The pen follows the player's crossing. A waiting sibling can finish it.
          const progress=cast().includes(b.pen)?(b.pen.pos.x+3.85)/3.85:0;
          b.written=Math.max(b.written,Math.min(1,Math.max(progress,b.age/3)));
        }
        const right=sent?4.2:-3.55+4.15*b.written;
        sheet.scale.x=right+4.22;sheet.position.x=(right-4.22)/2;edge.position.x=right;
        ink.forEach((stroke,i)=>{
          stroke.visible=b.written>.02;
          stroke.scale.x=(3.16-i*.26)*b.written;stroke.position.x=-3.85+stroke.scale.x/2;
        });
        ring.visible=writing||sent;
        ring.position.y=sent?1.82+(SQ.state.gentleMotion?1:Math.min(1,b.age*3)):2.26;
        wax.visible=sealMark.visible=sent;
        letters.forEach(letter=>letter.visible=sent);
      }
      const target=b.target();
      if(target)marker.position.set(target.x,.23,target.z);
      if(b.phase==='stamp'){
        // A deliberate landing is an alternative to Action, never a walk-through.
        const airborne=new Set();
        for(const p of cast()){
          if(Math.hypot(p.pos.x-target.x,p.pos.z-target.z)>1.4)continue;
          if(!p.onGround&&(p.pos.y>.65||b.above?.has(p)))airborne.add(p);
          if(p.onGround&&b.above?.has(p)&&b.age>=.4){stamp();break;}
        }
        b.above=airborne;
      }
      plates.forEach((dish,j)=>{
        const side=j?1:-1,served=b.served.has(side);
        dish.position.set(side*(served?1.11:4.7),1.22,served?-27.42:-25.35);
      });
      if(horse.visible){
        const marcher=cast().includes(b.parade)?b.parade:cast()[0];
        const u=b.parade&&marcher?Math.max(0,Math.min(1,(marcher.pos.x+3.85)/7)):Math.min(1,b.age/3.6);
        const x=-3.8+u*5.6;
        horse.position.set(x,0,-27.65);mord.position.set(x,1.24,-27.65);
        haman.position.set(x+2.05,0,-27.65);haman.rotation.y=u<1?1.57:-.65;
      }
      // Esther 7:6. Act out Haman's fear without moving the interaction target.
      const afraid=b.phase==='verdict',still=SQ.state.gentleMotion;
      const startle=afraid&&!still?Math.sin(Math.PI*Math.min(1,b.age/.6)):0;
      const shake=afraid&&!still?.028*Math.sin(23*b.age)*Math.max(0,1-b.age/2.4):0;
      api.posePerson(haman,{dt,talking:b.phase==='threat'&&b.age<3.3,
        stride:horse.visible&&b.age<3.6?.8:0,expression:afraid?'worry':'calm',
        turn:afraid?(b.age<.68?.3:-.36):0,headPitch:afraid?.38-.57*startle:0,
        grip:afraid?[[ -.16,.74,.41],[.15,.83,.42]]:undefined});
      haman.rotation.z=shake-.13*startle;
      if(afraid)haman.position.z=-27.65-.26*startle;
      api.posePerson(king,{dt,talking:['invite','plead','accuse'].includes(b.phase)&&b.age<2.5,
        expression:afraid?'worry':b.phase==='question'?'wonder':'listen',
        turn:afraid?.29:-.12,headPitch:afraid?-.1:0});
    };
    b.begin=()=>{b.lead=E.court.lead;act('enter','Esther invited the king and Haman to a banquet. Meet them by the throne.','Esther 5:4');};
  },

  _sceptre(api) {
    ESTHER.sceptre.rotation.x = 1.2; ESTHER.sceptre.position.set(0.3, 1.1, 0.7);
    api.sfx('fanfare');
    api.story([
      { art: '👑', text: 'And it was so, when the king saw Esther the queen standing in the court, that she obtained favour in his sight: and the king held out to Esther the golden sceptre that was in his hand. So Esther drew near, and touched the top of the sceptre.', ref: 'Esther 5:2' }
    ], ESTHER.feast.begin);
  },

  update(api, dt) {
    ESTHER.plot?.update(dt);
    ESTHER.court.update(dt);
    ESTHER.feast.tick(dt);
    if (ESTHER.satchel.got && !api.taskDone('letters')) {
      ESTHER.letters.forEach((L, k) => {
        if (L.delivered) return;
        const p = api.near(L.x, L.z, 2.8)[0];
        if (!p) return;
        L.delivered = true;
        api.task('letters'); api.servant(p, 4, 'for running the good news!');
        ESTHER.riders[k].go = api.time; api.sfx('coin');
        if (api.taskDone('letters') && ESTHER.cd && !ESTHER.cd.over) { ESTHER.cd.stop(); api.activePlayers().forEach((q) => api.servant(q, 5, 'the posts were hastened!')); }
      });
    }
    ESTHER.courierTip=null;
    ESTHER.riders.forEach((r) => {
      const nearby=!ESTHER.feast.procession&&r.go===undefined&&api.near(r.x,r.z,7).length>0;
      const stage=ESTHER.satchel.got?2:ESTHER.satchel.hidden?0:1;
      if(nearby)ESTHER.courierTip=[
        'Call people on foot. Riders wait for letters.',
        'Get the letter bag from the table first.',
        'Run past each rider. They take a letter automatically.'
      ][stage];
      r.tags.forEach((sign,i)=>{if(sign)sign.visible=nearby&&i===stage;});
      if (r.go === undefined) return;
      const k = Math.min(1, (api.time - r.go) / 3);
      const moving=!SQ.state.gentleMotion;
      for(const leg of r.legs)leg.rotation.x=moving?.45*Math.sin(api.time*14+leg.userData.phase):0;
      r.g.position.set(r.x + r.dx * k * 14, moving?Math.abs(Math.sin(api.time * 14)) * 0.15:0, r.z + r.dz * k * 14);
      if (k >= 1) r.g.visible = false;
    });
  },

  objective(api) {
    const plot=ESTHER.plot;
    if(plot?.step===0)return [plot.x,api.terrain(plot.x,plot.z-4)+1.5,plot.z-4];
    if(plot?.step===1)return [-7,1.5,-15];
    const ps = api.activePlayers();
    if (!ps.length) return null;
    const c = ps[0].pos;
    const near = (list) => list.sort((a, b) => Math.hypot(a[0] - c.x, a[2] - c.z) - Math.hypot(b[0] - c.x, b[2] - c.z))[0];
    if (!api.taskDone('gather')) {
      const nextRoof=plot?.streets.next(c);
      if(nextRoof)return nextRoof;
      if (ESTHER.people.some((f) => f.state === 'follow')&&(!plot||!ESTHER.people.some(f=>f.state==='idle'))) return [ESTHER.MORDECAI[0], 1.5, ESTHER.MORDECAI[1]];
      return near(ESTHER.people.filter((f) => f.state === 'idle').map((f) => [f.pos.x, f.pos.y + 2, f.pos.z])) || null;
    }
    const e = ESTHER.esther;
    if (!api.taskDone('court')) return ESTHER.court.lead ? [ESTHER.THRONE[0], 1.5, ESTHER.THRONE[1] + (ESTHER.court.offered?-1:3)] : [e.pos.x, e.pos.y + 2, e.pos.z];
    if(!api.taskDone('banquet')){
      const next=ESTHER.feast.target();
      return next?[next.x,1,next.z]:null;
    }
    if (!ESTHER.satchel.got) return [ESTHER.satchel.x, ESTHER.satchel.y + 1, ESTHER.satchel.z];
    return near(ESTHER.letters.filter((L) => !L.delivered).map((L) => [L.x, 2, L.z])) || null;
  },

  finale: {
    message: '🎉 Everyone gather with Mordecai: a day of joy!',
    beacon: [ESTHER.MORDECAI[0], 3, ESTHER.MORDECAI[1]],
    inZone(p) { return Math.hypot(p.pos.x - ESTHER.MORDECAI[0], p.pos.z - ESTHER.MORDECAI[1]) < 6; },
    onUpdate(api, t) {
      if (t > 0.5 && !ESTHER.done) {
        ESTHER.done = true;
        ESTHER.people.forEach((f) => { f.mesh.scale.y = 1; });
        api.story([
          { art: '🎉', text: 'The Jews had light, and gladness, and joy, and honour.', ref: 'Esther 8:16' },
          { art: '🤲', title: 'A day called Purim', text: 'The Jews defended themselves. Many enemies died. Their sorrow turned to joy. They celebrated with feasts, gifts of food and help for the poor. Esther 9:1–22.' },
          ...(api.shownRef('Romans 8:28') ? [] : [{ art: '💛', text: 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.', ref: 'Romans 8:28' }])
        ], () => { ESTHER.endT = api.time; });
      }
      return ESTHER.endT !== undefined && api.time - ESTHER.endT > 2;
    }
  }
};

// The warning crosses the city on the playable route. Splitting up is optional.
if(window.SQJourney&&!LEVEL.excursion){
  LEVEL.liveOpening=true;
  LEVEL.startMessage='As Mordecai, listen near the officers at the gate.';
  LEVEL.tasks.unshift({id:'warn',icon:'📜',label:'Listen at the gate and warn Esther',total:1});
  LEVEL.tasks[1].lockedUntil='warn';
  const build=LEVEL.build;
  LEVEL.build=function(api){
    build.call(this,api);
    const T=api.THREE,[x,z]=LEVEL.spawn;
    const plot=ESTHER.plot={step:0,x,z};
    const gateZ=z-4;
    // Each person can take the message straight back to Mordecai.
    const streets=[
      [[-10,24],[-10,13],[-4,8]],
      [[11,24],[10,14],[4,8]],
      [[-16,5],[-10,5]],[[17,5],[10,5]],[[1,26],[1,16]]
    ];
    ESTHER.people.forEach((f,i)=>{
      f.callable=()=>api.taskDone('warn')||'First warn Esther about the plot.';
      f.guidePair=()=>{
        const path=streets[i];
        while(path.length&&Math.hypot(f.pos.x-path[0][0],f.pos.z-path[0][1])<.65)path.shift();
        return path[0]||ESTHER.MORDECAI;
      };
    });
    const guard=(d)=>{
      const m=api.storyPerson(d<0?0x33516a:0x60415c,0xd2a04b,1.08,{register:false,beard:true});
      m.position.set(x+d*1.54,api.terrain(x+d*1.54,gateZ),gateZ);
      m.rotation.y=-d*1.1;api.add(m);return m;
    };
    plot.streets=estherStreets(api);
    const officers=[guard(-1),guard(1)];
    const queen=ESTHER.esther.mesh;
    const clerk=api.storyPerson(0x2b6573,0xffd789,1,{beard:true,register:false});
    clerk.position.set(3,api.terrain(3,15),15);api.add(clerk);
    const ledger=new T.Group();
    for(const d of [-1,1]){
      const page=new T.Mesh(new T.BoxGeometry(.48,.064,.68),api.mat(0xffe4ae));
      page.position.x=d*.245;page.rotation.z=d*.17;ledger.add(page);
    }
    ledger.position.set(3,1.05,15.61);ledger.rotation.x=.5;api.add(ledger);
    const use=(a,b,step,label,fn)=>api.interact({x:a,z:b,r:2.75,priority:45,label,
      available:()=>plot.step===step,use(p){
        if(plot.step!==step)return;
        this.remove();plot.step++;fn(p);
      }});
    function listen(){
      plot.at=api.time;
      api.narrate('Bigthan and Teresh planned to kill the king! Mordecai heard them. Cross the courtyards and warn Queen Esther.','Esther 2:21–22');
    }
    use(x,gateZ,0,'Listen to Bigthan and Teresh',listen);
    // A team that passed the gate can still overhear the officers in town.
    use(2,14,0,'Listen to Bigthan and Teresh',listen);
    use(-7,-15,1,'Warn Queen Esther',()=>{
      plot.cast?.end();
      api.narrate('Esther warned the king in Mordecai’s name. The plot was investigated and both men were put to death. The record was kept in the royal chronicles.','Esther 2:22–23');
      officers.forEach(m=>m.visible=false);
      ESTHER.gateMord.visible=true;
      plot.at=api.time;api.task('warn');plot.streets.begin();
    });
    plot.update=dt=>{
      if(plot.step===0){
        if(plot.z>35&&api.activePlayers().some(p=>p.pos.z<32)){
          plot.z=18;plot.x=2;
          officers.forEach((m,i)=>m.position.set(2+(i?1:-1)*1.54,api.terrain(2,14),14));
        }
        for(let i=0;i<2;i++)api.posePerson(officers[i],{dt,talking:(Math.floor(api.time)%2)===i,headPitch:.16,expression:'worry'});
      }else if(plot.step===1){
        officers.forEach((m,i)=>m.rotation.y=(i?1:-1)*Math.min(1,api.time-plot.at));
        api.posePerson(queen,{dt,headPitch:-.09,expression:'worry'});
      }else if(plot.step===2&&api.time-plot.at>4.4){
        plot.step++;
        api.narrate('Mordecai would not bow to Haman. Haman got the king’s permission to destroy all the Jews. Esther asked them to fast with her for three days.','Esther 3–4');
      }
      plot.streets.tick(dt);
      api.posePerson(clerk,{dt,headPitch:.36,expression:'listen'});
    };
  };
  LEVEL.onPlay=api=>{
    ESTHER.gateMord.visible=false;
    ESTHER.plot.cast=api.storyCast([{name:'Mordecai',robe:0x21416d,scarf:0xdbb978,look:{beard:true,age:'elder'}}],{allowSwap:true});
  };
}


// The call from the rooftops is an alternative to finding each family on
// foot. The same five people travel their own streets on either route.
function estherStreets(api){
  const T=api.THREE,e=ESTHER,b=e.feast,plot=e.plot;
  const city={signals:0};
  const path=[[-3.52,5.7,1.15],[-6.71,8.23,2.05,[2,0]],[-7.9,11.96,2.91],
    [-5.4,15.42,3.12],[-2.26,17.45,2.44,[4]],[1.3,16.39,2.94],
    [4.63,15.1,2.19],[7.68,12.52,1.78,[1,3]],[8.65,8.63,.84]];
  city.roofs=path.map(([x,z,h,group])=>{
    const floor=api.box({x,z,y:h-.38,h:.38,w:2.88,d:2.76,hidden:true,
      tex:'weave',house:false,color:group?0xfcd269:0x9f3d77});
    for(const side of [-1,1]){
      const post=new T.Mesh(new T.CylinderGeometry(.06,.082,h-.38,6),api.texMat(0x72382a,'wood'));
      post.position.set(side*1.32,-h*.5,-1.25);floor.mesh.add(post);
    }
    const target={x,z,h,group,floor};
    if(!group)return target;
    const signal=new T.Mesh(new T.RingGeometry(.78,1.04,24),new T.MeshBasicMaterial({color:0xfff5a2}));
    signal.rotation.x=-Math.PI/2;signal.position.y=.23;floor.mesh.add(signal);
    target.signal=signal;
    const label=api.worldSign(['Call families'],3.56);
    if(label){label.position.set(0,2.15,-.98);floor.mesh.add(label);target.label=label;}
    return target;
  });
  const wanted=a=>a.group?.some(i=>e.people[i].state==='idle');
  city.next=p=>{
    if(!city.on||p.x< -10||p.x>10||p.z>20)return null;
    if(wanted(city.roofs[1])&&p.z<5.5)return [-3.52,2,5.7];
    const top=city.roofs.find(wanted);
    return top?[top.x,top.h+1,top.z]:null;
  };
  city.begin=()=>{
    city.on=true;
    for(const a of city.roofs)a.floor.show(true);
    api.add(b.haman);
    b.haman.visible=true;b.haman.position.set(1.6,0,-4);
    b.haman.rotation.y=.03;
    api.toast('Gold rooftops call a whole street. You can still call people on foot.',3800);
  };
  city.close=()=>{
    city.on=false;
    for(const a of city.roofs)a.floor.show(false);
    b.hall.add(b.haman);b.haman.visible=false;
    b.haman.position.set(3.38,.16,-27.65);b.haman.rotation.y=-.65;
  };
  const jumping=new Set();
  city.tick=dt=>{
    if(!city.on)return;
    const age=api.time-plot.at;
    const u=Math.min(1,age/3.65);
    b.haman.position.z=-4+8.6*u;
    api.posePerson(b.haman,{dt,stride:u<1?.67:0,expression:'worry',talking:u===1&&age<7});
    for(const p of api.activePlayers()){
      if(!p.onGround){
        if(p.vel.y>1)jumping.add(p);
        continue;
      }
      if(!jumping.delete(p))continue;
      const a=city.roofs.find(a=>wanted(a)&&Math.abs(a.h-p.pos.y)<.16&&Math.hypot(a.x-p.pos.x,a.z-p.pos.z)<1.52);
      if(!a)continue;
      for(const i of a.group){
        const f=e.people[i];if(f.state!=='idle')continue;
        f.state='follow';f.leader=p;f.joyT=api.time;
        api.puff(f.pos.x,f.pos.y+1,f.pos.z,0xffed93,8);
      }
      p.callT=.6;api.sfx('call');api.bell(2*++city.signals);
      api.puff(a.x,a.h+.27,a.z,0xffcf58,8);
      if(city.signals===3)api.teamDiscovery('shushan-voices','Call across Shushan');
    }
    for(const a of city.roofs)if(a.signal&&!wanted(a)){
      a.signal.material.color.setHex(0x83ffcf);
      if(a.label)a.label.visible=false;
    }
  };
  return city;
}


// Esther 6. The official who asked for Mordecai’s death is now made
// to lead him in honor. The banner jumps are only a game challenge.
function estherRide(api,first,returnToHall){
  const T=api.THREE,e=ESTHER,b=e.feast;
  const route=[[-2.32,22.9],[2.15,16.37],[-2.14,10.24],[2.42,3],[0,-4.42]];
  const ride={lead:first,next:0,leaps:0};
  const view=api.camZone({minX:-6.2,maxX:6.2,minZ:-7,maxZ:33,yaw:.02,back:12.8,height:8.15});
  b.hall.visible=false;
  e.gateMord.visible=false;
  api.add(b.haman);b.haman.visible=true;b.haman.rotation.set(0,Math.PI,0);
  b.haman.position.set(0,0,26.6);
  const gates=route.map(([x,z],i)=>{
    const g=new T.Group();g.position.set(x,0,z);api.add(g);
    const mat=new T.MeshBasicMaterial({color:i?0xffbd5b:0xffe395});
    const light=new T.Mesh(new T.RingGeometry(1.43,1.65,32),mat);
    light.position.y=.17;light.rotation.x=-Math.PI/2;g.add(light);
    for(const side of [-1,1]){
      const pole=new T.Mesh(new T.CylinderGeometry(.052,.083,2.86,6),api.texMat(0x692437,'wood'));
      pole.position.set(side*1.81,1.45,0);g.add(pole);
      const flag=new T.Mesh(new T.BoxGeometry(.47,1.26,.062),api.texMat(side>0?0x652969:0xb13e6e,'weave'));
      flag.position.set(side*2.03,1.99,0);g.add(flag);
      const top=new T.Mesh(new T.OctahedronGeometry(.18),mat);top.position.set(side*1.81,2.96,0);g.add(top);
    }
    return {x,z,g,mat,light};
  });
  const f=ride.horse=api.follower({x:first.pos.x,z:first.pos.z,kind:'horse',ride:true,
    rideSpeed:1.18,call:false,waitForRider:true,seat:1.45});
  f.rideInter.remove();
  function saddle(p){
    f.pos.copy(p.pos);f.mesh.rotation.y=Math.PI;
    SQ._mount(p,f);
  }
  saddle(first);
  const royal=api.storyCast([
    {name:'Mordecai',robe:0x27438f,scarf:0xffda68,look:{beard:true,age:'elder'}},
    ...['Herald','Royal attendant','City messenger'].map((name,i)=>({name,robe:[0x504671,0x236663,0x8a4264][i],scarf:0xfae6b7}))
  ],{assign:(i,party)=>i?party.filter(q=>q!==ride.lead)[i-1]:ride.lead,
    pose:i=>i?{}:{grip:[[-.22,.82,.32],[.22,.82,.32]],expression:'wonder'}});
  const send=()=>{
    if(f.rider)SQ._dismount(f.rider);
    if(!api.canEnterSection())return;
    royal.end();f.state='parked';f.mesh.visible=false;view.minX=10;
    gates.forEach(a=>a.g.visible=false);e.gateMord.visible=true;
    b.banners=ride.leaps;
    returnToHall();
  };
  api.narrate('Haman wanted to hang Mordecai. Instead the king made Haman lead him on the royal horse and announce his honor!','Esther 6:4–11');
  api.toast('Follow Haman to the palace. Jump between the gold banners for a bonus!',4200);
  ride.target=()=>gates[Math.min(route.length-1,ride.next)];
  ride.tick=dt=>{
    const ps=api.walkingParty().filter(p=>!p.bubble);
    if(ride.next===route.length){send();return;}
    if(!ps.length)return;
    if(!ps.includes(ride.lead)){
      if(f.rider)SQ._dismount(f.rider);
      ride.lead=ps[0];saddle(ride.lead);
    }else if(!ride.lead.riding)saddle(ride.lead);
    const p=ride.lead,t=ride.target();
    const next=gates[ride.next+1];
    // Haman reaches each pair of banners slightly ahead of the horse.
    const v=b.haman.position,motion=Math.hypot(p.pos.x-v.x,p.pos.z-v.z);
    if(!t.leading&&motion<2.6&&next&&Math.hypot(t.x-v.x,t.z-v.z)<1.9)t.leading=true;
    const aim=t.leading?next:t;
    const dx=aim.x-v.x,dz=aim.z-v.z,d=Math.hypot(dx,dz);
    const step=Math.min(dt*(p.pos.z<v.z?15:10.3)/(d||1),1);
    if(motion<4.8||p.pos.z<v.z){
      v.x+=dx*step;v.z+=dz*step;v.y=api.terrain(v.x,v.z);
      if(d>.17)b.haman.rotation.y=Math.atan2(dx,dz);
    }
    api.posePerson(b.haman,{dt,stride:d>.36&&motion<5?.88:0,talking:ride.next%2===0,expression:'worry'});
    t.mat.color.setHex(0xfffabc);t.light.scale.setScalar(1+.06*Math.sin(api.time*5));
    if(!t.air&&ps.some(q=>q.pos.y>.56&&!q.onGround&&Math.hypot(q.pos.x-t.x,q.pos.z-t.z)<1.74))t.air=true;
    if(Math.hypot(p.pos.x-t.x,p.pos.z-t.z)>1.71)return;
    t.g.visible=false;api.puff(t.x,.7,t.z,0xffce72,9);api.bell(ride.next+1);
    if(t.air)ride.leaps++;
    ride.next++;SQ.state.objectiveTimer=0;
    if(ride.next===route.length){
      if(ride.leaps>=3)api.teamDiscovery('royal-banners','Through the royal banners');
      send();
    }
  };
  return ride;
}
