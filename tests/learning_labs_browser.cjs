'use strict';
const {chromium}=require('../frontend/learning-labs/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),routes={'/labs/geo-detectives':'static/labs/geo-detectives.html','/labs/math-fact-adventure':'static/labs/math-fact-rally.html','/labs/grammar-grove':'static/labs/grammar-grove.html'};
for(const [subject,legacy] of [['geo','geo-detectives'],['math','math-fact-adventure'],['grammar','grammar-grove']])routes['/labs/learningadventure/'+subject]=routes['/labs/'+legacy];
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};

function latinFixture(){
 const template=fs.readFileSync(path.join(root,'templates/labs_latin_quest.html'),'utf8');
 const modes={meaning:'Latin → English',reverse:'English → Latin',nouns:'Noun detective',verbs:'Verb workshop',grammar:'Grammar cards',mixed:'Mixed quest'};
 const questions=[{id:'test-n:meaning',card:'test-n',mode:'meaning',prompt:'What does via mean in English?',answers:['road'],answer:'road',details:'Noun. first declension. feminine.',hint:'Think of a path.',flash_front:'via, viae',flash_back:'road'},{id:'test-v:meaning',card:'test-v',mode:'meaning',prompt:'What does porto mean in English?',answers:['carry'],answer:'carry',details:'Verb. first conjugation.',hint:'Move something with you.',flash_front:'porto',flash_back:'carry'}];
 let body=template.match(/{% block content %}([\s\S]*?){% endblock %}/)[1];
 body=body.replace(/{% for key,label in latin_modes.items\(\) %}[\s\S]*?{% endfor %}/,Object.entries(modes).map(([key,label])=>'<option value="'+key+'">'+label+'</option>').join(''));
 body=body.replace(/<script[^>]*id="lq-config"[^>]*>[\s\S]*?<\/script>/,'<script id="lq-config" type="application/json">'+JSON.stringify({cardCount:2,questions,modes,memory:{},study:[],csrf:'test',audioVersion:'fixture',ttsUrl:'/labs/latin-quest/tts'})+'</script>');
 body=body.replace(/{{\s*latin_(?:card_count|vocabulary_count|grammar_count)\s*}}/g,'2');
 const head='<link rel="stylesheet" href="/static/theme.css">'+template.match(/<style>[\s\S]*?<\/style>/)[0]+[...template.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)].map(m=>m[0]).join('');
 return '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">'+head+'</head><body>'+body+'</body></html>';
}

(async()=>{
 const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');if(['/labs/latin-quest','/labs/learningadventure/latin'].includes(url.pathname)){res.writeHead(200,{'Content-Type':'text/html'});res.end(latinFixture());return}const file=path.resolve(root,routes[url.pathname]||'.'+url.pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}fs.readFile(file,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(e?'missing':b)})});
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
 try{
  const context=await browser.newContext(),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>window.__copiedGameLink=text}});
   window.Audio=class extends EventTarget{
    constructor(src){super();this.src=src;}
    play(){window.__voice=this;return Promise.resolve()}
    pause(){this.paused=true;this.onpause?.();this.dispatchEvent(new Event('pause'))}
   };
  });
  const spoken=[];
  page.on('console',m=>{if(m.type()==='error')console.log('browser:',m.text())});
  await page.route('**/labs/latin-quest/tts',r=>r.fulfill({status:200,headers:{'Content-Type':'audio/mpeg','X-TTS-Cache':'HIT'},body:Buffer.from('test-clip')}));
  await page.route('**/labs/voice/session',r=>r.fulfill({json:{csrf:'test',version:'v1'}}));
  await page.route('**/labs/voice/tts',r=>{spoken.push(r.request().postDataJSON());return r.fulfill({status:200,headers:{'Content-Type':'audio/mpeg','X-TTS-Cache':'MISS'},body:Buffer.from('test-clip')})});
  if(process.argv.includes('--shared-roster')){
   await page.addInitScript(()=>{
    if(localStorage.getItem('roster-fixture-seeded')||!location.search.includes('seed'))return;
    localStorage.setItem('roster-fixture-seeded','true');
    const players=['Diana','Elsie','Tessa'].map((name,i)=>({name,operations:i===1?['Addition']:['Addition','Subtraction'],level:['Pathfinder','Trailhead','Summit'][i]}));
    localStorage.setItem('mathFactRally.v2',JSON.stringify({settings:{players,rounds:5,activeLearner:'all'},progress:{tessa:{'Addition:2:3':{right:3}}}}));
    localStorage.setItem('faithsparks.latinQuest.players.v1',JSON.stringify({players:[{id:'player-3',name:'Tessa'}],current:'player-3'}));
    localStorage.setItem('faithsparks.latinQuest.player.player-3.progress.v1',JSON.stringify({'test-n:meaning':{attempts:1,correct:1,streak:1}}));
   });
   const math=base+'/labs/math-fact-adventure', geo=base+'/labs/geo-detectives';
   const grammar=base+'/labs/grammar-grove', latin=base+'/labs/latin-quest';
   await page.goto(math+'?seed');
   const tessa=page.getByRole('checkbox',{name:'Tessa'});
   assert(await tessa.isChecked());
   await tessa.uncheck();
   await page.locator('#homeEdit').click();
   assert.deepEqual(await page.locator('#playerFields h3').allTextContents(),['Diana','Elsie']);
   assert.equal(await page.locator('#playerFields .level').first().inputValue(),'Pathfinder');
   await page.locator('#start').click();
   assert.deepEqual(await page.locator('#scoreboard .score div:first-child').allTextContents(),['Diana','Elsie']);
   await page.locator('#restart').click();
   await page.reload();
   assert.equal(await tessa.isChecked(),false);
   await page.getByRole('checkbox',{name:'Diana'}).uncheck();
   await page.getByRole('checkbox',{name:'Elsie'}).click();
   assert(await page.getByRole('checkbox',{name:'Elsie'}).isChecked());
   await page.getByRole('checkbox',{name:'Diana'}).check();
   await tessa.check();
   await page.locator('#homeEdit').click();
   assert.equal(await page.locator('#playerFields .level').last().inputValue(),'Summit');
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('mathFactRally.v2')).progress.tessa['Addition:2:3'].right),3);
   await page.goto(geo);
   await page.getByText('Manage explorers',{exact:true}).click();
   await page.getByRole('textbox',{name:'Explorer name'}).fill('New Explorer');
   await page.getByRole('button',{name:'Add explorer',exact:true}).click();
   await page.getByRole('checkbox',{name:'Elsie'}).check();
   await page.getByRole('checkbox',{name:'Diana'}).uncheck();
   await page.getByRole('button',{name:/Continue to the Expedition Map/}).click();
   await page.getByRole('button',{name:/Ready to explore/}).first().click();
   const geoRound=await page.evaluate(()=>JSON.parse(localStorage.getItem('faithsparks.geo.v2')));
   assert.deepEqual(geoRound.roundPlayers.map(id=>geoRound.learnerNames[id]),['New Explorer','Elsie']);
   await page.goto(grammar);
   await page.getByRole('checkbox',{name:'New Explorer'}).check();
   await page.getByRole('checkbox',{name:'Diana'}).uncheck();
   await page.locator('.art-target[data-mode="words"]').click();
   assert.match(await page.locator('#turn').textContent(),/New Explorer playing/);
   await page.goto(latin);
   await page.waitForSelector('#lq-quick-five');
   assert.equal(await page.locator('#lq-player').inputValue(),'player-3');
   assert.match(await page.locator('#lq-progress-summary').textContent(),/1 of 2.*Tessa/);
   await page.getByRole('checkbox',{name:'New Explorer'}).check();
   await page.getByRole('checkbox',{name:'Tessa'}).uncheck();
   assert.match(await page.locator('#lq-progress-summary').textContent(),/0 of 2.*New Explorer/);
   await page.getByText('Manage players',{exact:true}).click();
   await page.getByLabel('Player to rename').selectOption({label:'Tessa'});
   await page.getByRole('textbox',{name:'Player name'}).fill('Explorer T');
   await page.getByRole('button',{name:'Rename player',exact:true}).click();
   await page.getByRole('checkbox',{name:'Explorer T'}).check();
   await page.getByRole('checkbox',{name:'New Explorer'}).uncheck();
   assert.match(await page.locator('#lq-progress-summary').textContent(),/1 of 2.*Explorer T/);
   await page.goto(math);
   assert(await page.getByRole('checkbox',{name:'Explorer T'}).isChecked());
   assert.equal(await page.getByRole('checkbox',{name:'New Explorer'}).count(),1);
   assert.equal(await page.locator('#math-players .labs-player-portrait').count(),4);
   await page.getByText('Manage players',{exact:true}).click();
   assert.equal(await page.locator('.labs-avatar-option').count(),18);
   await page.getByLabel('Choose explorer to customize').selectOption({label:'Explorer T'});
   assert.equal(await page.getByRole('button',{name:/Use (Flower Fox|Bluebird|Flower Badger|Flower Lynx) icon/}).count(),4);
   for(const name of ['Use Fox icon','Use Flower Fox icon']){
    assert.equal(await page.getByRole('button',{name,exact:true}).innerText(),'Fox');
   }
   await page.getByRole('button',{name:'Use Owl icon'}).click();
   assert.equal(await page.getByRole('button',{name:'Use Owl icon'}).getAttribute('aria-pressed'),'true');
   await page.getByRole('button',{name:'Save Avatar',exact:true}).click();
   assert.equal(await page.evaluate(()=>{
     const roster=JSON.parse(localStorage.getItem('faithsparks.labs.players.v1'));
     const avatarMap=JSON.parse(localStorage.getItem('faithsparks.labs.avatars.v1'));
     return avatarMap[roster.find(player=>player.name==='Explorer T').id];
   }),'owl');
   const paintedPortrait=page.locator('#math-players .labs-player-choices label').filter({hasText:'Explorer T'}).locator('.labs-player-portrait');
   assert(await paintedPortrait.evaluate(el=>{
     const icon=el.getBoundingClientRect(),tile=el.closest('label').getBoundingClientRect();
     return icon.width>40&&icon.height>40&&icon.left>=tile.left&&icon.right<=tile.right&&icon.top>=tile.top&&icon.bottom<=tile.bottom;
   }));
   await page.reload();
   await page.getByText('Manage players',{exact:true}).click();
   await page.getByLabel('Choose explorer to customize').selectOption({label:'Explorer T'});
   assert.equal(await page.getByRole('button',{name:'Use Owl icon'}).getAttribute('aria-pressed'),'true');
   await page.getByRole('button',{name:'Copy game link to share'}).click();
   assert.equal(await page.evaluate(()=>window.__copiedGameLink),'https://faithsparksprintables.com/labs/learningadventure/math');
   const friend=await browser.newPage();
   await friend.goto(math);
   assert(await friend.getByRole('checkbox',{name:'Guest'}).isChecked());
   await friend.getByText('Manage players',{exact:true}).click();
   await friend.getByRole('textbox',{name:'Player name'}).fill('Friend Player');
   await friend.getByRole('button',{name:'Add player',exact:true}).click();
   await friend.goto(grammar);
   assert(await friend.getByRole('checkbox',{name:'Friend Player'}).isChecked());
   assert.equal(await friend.getByRole('checkbox',{name:'Diana'}).count(),0);
   assert.deepEqual(errors,[]);
   console.log('Shared roster, legacy progress, selected rounds and separate browsers passed.');
   return;
  }
  await page.goto(base+'/labs/geo-detectives');
  await page.getByRole('button',{name:/Continue to the Expedition Map/}).click();
  await page.getByText('More Say in How You Play',{exact:true}).click();
  await page.getByLabel('Answer with').selectOption('type');
  await page.getByRole('button',{name:'Start with these options'}).click();
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('faithsparks.geo.v2')).session.ids.length),20);
  const voice=page.locator('.labs-voice-button').first();
  let release;
  await page.route('**/labs/voice/tts',async route=>{await new Promise(resolve=>{release=resolve});await route.fallback()},{times:1});
  const firstRequest=page.waitForRequest('**/labs/voice/tts');
  await page.getByRole('button',{name:'Read it to me',exact:true}).click();
  await firstRequest;
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  assert(release,'The voice request should have started before cancellation');
  const canceledResponse=page.waitForResponse('**/labs/voice/tts');
  release();
  await (await canceledResponse).finished();
  await page.waitForFunction(()=>document.querySelector('.labs-voice-button').dataset.voice==='idle');
  assert.equal(await page.evaluate(()=>Boolean(window.__voice)),false,'Canceled audio cannot start when the response arrives');
  await voice.click();
  await page.getByRole('button',{name:'Stop',exact:true}).waitFor();
  await page.evaluate(()=>window.__voice.onended());
  await page.getByRole('button',{name:'Replay',exact:true}).waitFor();
  assert.equal(spoken.length,1);assert(spoken[0].text.startsWith('Clue 1.'));assert(!spoken[0].text.includes('Clue 2.'));
  const first=spoken[0].text;
  await page.getByRole('button',{name:'Replay',exact:true}).click();
  await page.getByRole('button',{name:'Stop',exact:true}).click();
  assert(await page.evaluate(()=>window.__voice.paused));
  assert.equal(spoken.length,1);
  await page.locator('#geo-answer').fill('draft coastline');await page.reload();assert.equal(await page.locator('#geo-answer').inputValue(),'draft coastline');await page.getByRole('button',{name:'Read it to me',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('.labs-voice-status')?.textContent.includes('saved'));
  assert.equal(spoken.length,1);
  await page.locator('#geo-answer').fill('intentionally incorrect');
  await page.getByRole('button',{name:'Check answer',exact:true}).click();
  await page.getByText('Not quite.',{exact:false}).waitFor();
  await page.getByRole('button',{name:'Read the explanation',exact:true}).click();
  await page.waitForFunction(()=>[...document.querySelectorAll('.labs-voice-status')].at(-1)?.textContent.includes('playing'));
  assert.equal(spoken.length,2);assert.notEqual(spoken[1].text,first);
  // Original masthead and a real, accessible illustrated Math expedition.
  await page.goto(base+'/labs/math-fact-adventure');
  assert.equal(await page.locator('header.journal-banner img').count(),1);
  assert(await page.locator('header.journal-banner img').evaluate(img=>img.complete&&img.naturalWidth>0));
  assert(await page.locator('#math-guide').isVisible());
  assert.equal(await page.locator('[data-math-operation]').count(),5);
  await page.locator('[data-math-operation="Multiplication"]').click();
  assert(await page.locator('#setup').isVisible());
  assert.equal(await page.locator('.op-checkbox:checked').count(),await page.locator('.person').count());
  assert(await page.locator('.op-checkbox:checked').evaluateAll(inputs=>inputs.every(input=>input.value==='Multiplication')));
  assert(await page.locator('.op-checkbox[value="Exponents"]').count()>0);
  await page.locator('#setupBack').click();
  // Every selected operation must occur in the first four turns, for each learner.
  await page.getByText('More say in how you play',{exact:true}).click();
  await page.locator('#answerStyle').selectOption('choice');
  await page.locator('#homeEdit').click();
  await page.locator('.op-checkbox').evaluateAll(nodes=>nodes.forEach(n=>n.checked=n.value!=='Exponents'));
  await page.locator('#rounds').selectOption('5');
  await page.locator('#start').click();
  assert.equal(await page.locator('.creation-note.creation-game').count(),1);
  assert(await page.locator('#mathChoices').evaluate(node=>node.closest('.expedition-main')!==null));
  const observedNotes=new Set();
  const operations=[];
  for(let i=0;i<4;i++){
   operations.push((await page.locator('#who').textContent()).split(' · ')[1]);
   observedNotes.add(await page.locator('#creationNoteTitle').textContent());
   const choices=await page.locator('#mathChoices button').allTextContents();
   assert.equal(choices.length,3);assert.equal(new Set(choices).size,3);
   await page.locator('#mathChoices button').first().click();
   await page.locator('#next').click();
  }
  assert.equal(new Set(operations).size,4);
  assert.equal(observedNotes.size,4,'Creation field notes should rotate, one per question');
  await page.locator('#restart').click();
  await page.getByText('More say in how you play',{exact:true}).click();
  await page.locator('#answerStyle').selectOption('type');
  await page.locator('#exerciseStyle').selectOption('missing');
  await page.locator('#homePlay').click();
  await page.locator('#typedAnswer').fill('');await page.locator('#checkTyped').click();
  assert.match(await page.locator('#message').textContent(),/Enter a number/);
  await page.locator('#typedAnswer').fill('−3');await page.locator('#checkTyped').click();
  await page.locator('#next:not(.hidden)').waitFor();
  // Starting fresh must use the chosen learner, reset round points, and retain learning history.
  await page.locator('#restart').click();
  await page.getByText('Manage players',{exact:true}).click();
  for(const name of ['Learner One','Learner Two']){
   await page.getByRole('textbox',{name:'Player name'}).fill(name);
   await page.getByRole('button',{name:'Add player',exact:true}).click();
  }
  await page.locator('#homePlay').click();
  await page.locator('#typedAnswer').fill('1000000');await page.locator('#checkTyped').click();
  assert.equal(await page.locator('.math-earned').count(),0);
  await page.locator('#restart').click();
  assert(!await page.getByRole('checkbox',{name:'Guest'}).isChecked());
  await page.getByRole('checkbox',{name:'Learner One'}).uncheck();
  assert.equal(await page.getByRole('button',{name:/Resume .*saved game/}).count(),0);
  await page.locator('#homePlay').click();
  assert.match(await page.locator('#who').textContent(),/Learner Two/);
  assert.equal(await page.locator('#turn').textContent(),'Question 1 of 5');
  assert.equal(await page.locator('#scoreboard .score').count(),1);
  assert.equal(await page.locator('#scoreboard strong').textContent(),'0');
  await page.locator('#typedAnswer').fill('42');await page.reload();await page.getByRole('button',{name:/Resume Learner Two/}).click();assert.equal(await page.locator('#typedAnswer').inputValue(),'42');
  await page.locator('#typedAnswer').fill('1000000');await page.locator('#checkTyped').click();
  await page.locator('#next').click();
  await page.locator('#restart').click();
  await page.getByRole('button',{name:/Resume Learner Two/}).click();
  assert.equal(await page.locator('#turn').textContent(),'Question 2 of 5');
  await page.locator('#restart').click();
  await page.locator('#homePlay').click();
  assert.equal(await page.locator('#turn').textContent(),'Question 1 of 5');
  const history=await page.evaluate(()=>JSON.parse(localStorage.getItem('mathFactRally.v2')).progress);
  const roster=await page.evaluate(()=>JSON.parse(localStorage.getItem('faithsparks.labs.players.v1')));
  for(const name of ['Learner One','Learner Two']){
   const learner=roster.find(p=>p.name===name);
   assert(learner&&Object.keys(history[learner.id]||{}).length>0,'Math progress retained for '+name);
  }
  assert(roster.some(p=>p.name==='Guest'&&p.legacy.geo==='player-guest'),'Imported geography guest remains available');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('faithsparks.geo.v2')).session.ids.length),20);
  await page.goto(base+'/labs/grammar-grove');
  await page.locator('[data-mode="words"]:visible').first().click();
  await page.getByRole('button',{name:'Adjective',exact:true}).click();
  await page.locator('#check').click();
  assert.match(await page.locator('#feedback').textContent(),/Well done/);
  await page.locator('#home').click();
  await page.locator('[data-mode="diagram"]:visible').first().click();
  await page.locator('[data-token="0"]').click();await page.locator('[data-slot="s"]').click();
  await page.locator('[data-token="1"]').click();await page.locator('[data-slot="v"]').click();await page.locator('#check').click();
  assert.match(await page.locator('#feedback').textContent(),/Well done/);
  assert.match(await page.locator('#score').textContent(),/: 10/);
  assert.equal(await page.locator('.grove-earned').count(),1);
  await page.locator('#next').click();assert.equal(await page.locator('#sentence').textContent(),'Flowers bloom.');
  assert.equal(await page.locator('.grove-earned').count(),0);
  assert.equal(await page.evaluate(()=>localStorage.getItem('faithsparks.learning.lastSubject')),'grammar');
  // The Roman welcome contains Quick Start one level deeper. The Vite adapter
  // must preserve the visible mode selectors and never move the welcome/cards
  // into the collapsed settings drawer or throw during DOM reparenting.
  await page.goto(base+'/labs/latin-quest');
  await page.waitForSelector('#lq-setup > .lq-primary-options');
  assert.equal(await page.locator('#lq-setup > .lq-primary-options').count(),1);
  assert.equal(await page.locator('.lq-roman-welcome').evaluate(n=>!!n.closest('details')),false);
  assert.equal(await page.locator('.lq-roman-paths').evaluate(n=>!!n.closest('details')),false);
  assert.equal(await page.locator('#latin-quick').evaluate(n=>!!n.closest('details')),false);
  await page.waitForSelector('#lq-quick-five',{state:'visible'});
  assert.equal(await page.locator('[data-lq-preset="quiz"]').isVisible(),true);
  for(const id of ['lq-mode','lq-word-type','lq-response','lq-reviewed-only'])assert.equal(await page.locator('#'+id).evaluate(n=>!!n.closest('details')),false);
  await page.getByRole('checkbox',{name:'Learner One'}).check();
  await page.getByRole('checkbox',{name:'Guest'}).uncheck();
  await page.locator('#lq-quick-five').click();
  const prompt=await page.locator('#lq-question').textContent();await page.locator('#lq-answer').fill(prompt.includes('via')?'road':'carry');await page.locator('#lq-check').click();
  await page.reload();await page.getByRole('button',{name:/Resume Learner One/}).click();
  assert.equal(await page.locator('#lq-round').textContent(),'Question 2 of 2');
  const latinProgress=await page.evaluate(()=>JSON.parse(localStorage.getItem('faithsparks.latinQuest.player.'+document.getElementById('lq-player').value+'.progress.v1')));
  assert.equal(Object.values(latinProgress).reduce((n,r)=>n+r.attempts,0),1);
  // Latin Quest Roman UI cards are real launch controls, not decorative mockup art.
  await page.goto(base+'/labs/latin-quest');
  assert.equal(await page.locator('[data-lq-preset]').count(),4);
  assert.equal(await page.locator('.lq-roman-nav button').count(),5);
  await page.locator('[data-lq-preset="flashcards"]').click();
  assert.equal(await page.locator('#lq-response').inputValue(),'flash');
  assert.equal(await page.locator('#lq-session').isVisible(),true);
  assert.equal(await page.locator('#lq-flash').isVisible(),true);
  await page.locator('#lq-flip').click();
  assert.equal(await page.locator('#lq-flash-known').isEnabled(),true);
  assert.match(await page.locator('#lq-roman-journal-state').textContent(),/Quest in progress/);
  await page.locator('#lq-stop').click();
  assert.equal(await page.locator('#lq-result').isVisible(),true);
  assert.match(await page.locator('#lq-roman-journal-state').textContent(),/completed/);
  await page.getByRole('button',{name:'Choose learner / home',exact:true}).click();
  await page.locator('[data-lq-preset="quiz"]').click();
  assert.equal(await page.locator('#lq-response').inputValue(),'choice');
  assert.equal(await page.locator('#lq-session').isVisible(),true);
  assert.match(await page.locator('#lq-roman-journal-turn').textContent(),/Question/);
  await page.locator('#lq-stop').click();

  for(const [game,url,title]of [['geo','/labs/geo-detectives','Geo You Know'],['math','/labs/math-fact-adventure','Math Fact Adventure'],['latin','/labs/latin-quest','Latin Quest'],['grammar','/labs/grammar-grove','Grammar Grove']]){
   await page.goto(base+'/labs/learningadventure/'+game);
   assert.equal(await page.locator('.labs-family a[aria-current="page"]').textContent(),title);
   assert.equal(await page.locator('.labs-family a').count(),5);
   await page.getByRole('button',{name:'Copy game link to share'}).click();
   assert.equal(await page.evaluate(()=>window.__copiedGameLink),'https://faithsparksprintables.com/labs/learningadventure/'+game);
   assert.match(await page.locator('.labs-copy-status').textContent(),/Learner names/);
  }
  const fallbackContext=await browser.newContext();await fallbackContext.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));const fallbackPage=await fallbackContext.newPage();await fallbackPage.goto(base+'/labs/grammar-grove');await fallbackPage.getByRole('button',{name:'Copy game link to share'}).click();assert.equal(await fallbackPage.locator('.labs-share-fallback input').inputValue(),'https://faithsparksprintables.com/labs/learningadventure/grammar');await fallbackContext.close();
  for(const width of [1360,390]){
   await page.setViewportSize({width,height:900});
   await page.goto(base+'/labs/geo-detectives');
   if(await page.getByRole('button',{name:'Choose trail',exact:false}).count())await page.getByRole('button',{name:'Choose trail',exact:false}).click();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.goto(base+'/labs/grammar-grove');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.goto(base+'/labs/latin-quest');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  assert.deepEqual(errors,[]);
  console.log('Geo narration/cache/typed grading, math operation mixing/answer modes, Grammar diagram grading, desktop/phone overflow passed.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
