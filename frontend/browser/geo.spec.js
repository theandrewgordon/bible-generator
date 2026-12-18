import {test,expect} from '@playwright/test';

// The same bundled game used on the public site is served by the fixture server.
// Each test runs under the existing Desktop Chrome and 390px phone projects.
async function openExpeditionMap(page){
 await page.getByRole('button',{name:/Continue to the Expedition Map/}).click();
 await expect(page.locator('.expedition-board')).toBeVisible();
}

test('Geo Detectives loads, displays a complete watercolor, and plays an answer',async({page},info)=>{
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/static/labs/geo-detectives.html');
 await expect(page.getByRole('heading',{name:'Geo You Know',exact:true})).toBeAttached();
 await expect(page.getByText('Explore the World, One Clue at a Time',{exact:true})).toBeAttached();
 const masthead=page.locator('.atlas-hero');
 await expect(masthead.locator('.atlas-title')).toHaveCSS('clip-path','inset(50%)');
 const artwork=await masthead.evaluate(async el=>{
  const style=getComputedStyle(el,'::before');
  const url=style.backgroundImage.match(/url\(["']?([^"'()]+)["']?\)/)?.[1];
  if(!url)return null;
  const image=new Image();image.src=url;await image.decode();
  const rect=el.getBoundingClientRect();
  return {ratio:image.naturalWidth/image.naturalHeight,renderedRatio:rect.width/rect.height,size:style.backgroundSize};
 });
 expect(artwork).not.toBeNull();
 const expectedRatio=page.viewportSize().width>680?1188/174:3;
 expect(artwork.ratio).toBeCloseTo(expectedRatio,1);
 expect(artwork.renderedRatio).toBeCloseTo(expectedRatio,1);
 expect(artwork.size).toBe('cover');
 await expect(page.locator('.expedition-board')).toHaveCount(0);
 await openExpeditionMap(page);
 await page.getByRole('button',{name:/Ready to explore/}).first().click();
 await expect(page.locator('.mystery-board')).toBeVisible();
 await expect(page.getByRole('button',{name:'Return to Home'})).toBeVisible();
 await expect(page.getByText('Audio narration uses an AI-generated voice.').first()).toBeVisible();
 const scene=page.locator('.mystery-scene .landscape').first();
 await expect(scene).toBeVisible();
 const background=await scene.evaluate(el=>getComputedStyle(el).backgroundImage);
 expect(background).not.toBe('none');
 const lens=page.getByRole('button',{name:'Inspect landscape'});
 await lens.click();
 await expect(page.getByRole('dialog',{name:'Field lens'})).toBeVisible();
 await page.getByRole('button',{name:/Close field lens/}).click();
 await expect(page.getByRole('dialog',{name:'Field lens'})).not.toBeVisible();
 await page.locator('.answer-choices button').first().click();
 await expect(page.locator('.discovery')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2)).toBe(true);
 expect(errors,info.project.name+' page errors').toEqual([]);
});

test('Geo Detectives renders accurate numbered geography choices and zoom controls',async({page},info)=>{
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/static/labs/geo-detectives.html');
 await openExpeditionMap(page);
 await page.locator('.map-stop-world').click();
 await page.getByRole('button',{name:'Europe',exact:true}).click();
 await page.getByLabel('Choose a trail in Europe').selectOption({label:'Find it on the Map'});
 await page.getByRole('button',{name:/Ready to explore/}).first().click();
 await expect(page.locator('.mystery-board.map-mystery')).toBeVisible();
 await expect(page.locator('.location-map').first()).toBeVisible();
 await expect(page.getByRole('button',{name:'Zoom map in'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Focus on markers'})).toBeVisible();
 await expect(page.locator('.location-choices button')).toHaveCount(3);
 await page.locator('.location-choices button').first().click();
 await expect(page.locator('.discovery')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2)).toBe(true);
 expect(errors,info.project.name+' page errors').toEqual([]);
});


test('corrected geographic watercolors load as complete images on both screen sizes',async({page},info)=>{
 await page.goto('/static/labs/geo-detectives.html');
 await openExpeditionMap(page);
 const checks=await page.evaluate(async()=>{
  const artwork=['art-altitude','art-upstream','art-downstream'];
  return await Promise.all(artwork.map(async art=>{
   const tile=document.createElement('div');
   tile.className='landscape '+art;tile.style.width='320px';
   document.body.appendChild(tile);
   const styles=getComputedStyle(tile);
   const url=styles.backgroundImage.match(/url\(["']?([^"'()]+)["']?\)/)?.[1];
   let decoded=false;
   if(url){const image=new Image();image.src=url;try{await image.decode();decoded=image.naturalWidth>=700;}catch{}}
   const result={art,decoded,size:styles.backgroundSize,url};
   tile.remove();return result;
  }));
 });
 for(const item of checks){
  expect(item.url,info.project.name+' '+item.art+' image URL').toBeTruthy();
  expect(item.decoded,info.project.name+' '+item.art+' image decode').toBe(true);
  expect(item.size,info.project.name+' '+item.art+' crop prevention').toBe('contain');
 }
});

test('A child can choose a FaithSparks guide and keep the choice between visits',async({page})=>{
 await page.goto('/static/labs/geo-detectives.html');
 await expect(page.getByRole('heading',{name:'Choose Your Guide'})).toBeVisible();
 await page.getByRole('button',{name:/Choose Millie the Black Labrador for/}).click();
 await expect(page.locator('.geo-guide-card.is-selected .geo-guide-card-name')).toHaveText('Millie');
 await page.getByRole('button',{name:/Continue to the Expedition Map/}).click();
 await page.getByRole('button',{name:/Ready to explore/}).first().click();
 await expect(page.locator('.geo-guide-active')).toContainText('Millie');
 await expect(page.locator('.fox-guide img')).toHaveAttribute('alt','Millie the Black Labrador');
 await page.getByRole('button',{name:'Pause practice'}).click();
 await page.reload();
 await expect(page.locator('.expedition-board')).toBeVisible();
 await page.getByRole('button',{name:/Back to Choose Your Guide/}).click();
 await expect(page.locator('.geo-guide-card.is-selected .geo-guide-card-name')).toHaveText('Millie');
});


test('All six guide illustrations are high resolution and fully visible over the watercolor mountains',async({page})=>{
 await page.goto('/static/labs/geo-detectives.html');
 const cards=page.locator('.geo-guide-card');
 await expect(cards).toHaveCount(6);
 const images=await cards.locator('img').evaluateAll(images=>images.map(img=>({
   ready:img.complete&&img.naturalWidth>=350&&img.naturalHeight>=350,
   fit:getComputedStyle(img).objectFit,
   size:[img.clientWidth,img.clientHeight],
 })));
 for(const image of images){
  expect(image.ready).toBe(true);
  expect(image.fit).toBe('contain');
  expect(Math.abs(image.size[0]-image.size[1])).toBeLessThanOrEqual(2);
 }
 const bg=await page.locator('.geo-guide-picker').evaluate(el=>getComputedStyle(el).backgroundImage);
 expect(bg).toContain('expedition-page-background');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2)).toBe(true);
});


test('Guide picker has two compact rows of three and no personality descriptions on desktop',async({page})=>{
 await page.goto('/static/labs/geo-detectives.html');
 const cards=page.locator('.geo-guide-card');
 await expect(cards).toHaveCount(6);
 await expect(cards.locator('.geo-guide-card-name')).toHaveText(['Thea','Mateo','Everett','Bonnie','Rowdy','Millie']);
 await expect(cards.locator('.geo-guide-card-animal')).toHaveText(['Fox','Quetzal','Eagle','Bunny','Tennessee Walking Horse','Black Labrador']);
 await expect(page.locator('.geo-guide-card-traits')).toHaveCount(0);
 const rects=await cards.evaluateAll(elements=>elements.map(el=>({x:Math.round(el.getBoundingClientRect().x),y:Math.round(el.getBoundingClientRect().y),height:el.getBoundingClientRect().height})));
 const columns=page.viewportSize().width>760?3:2;
 expect(new Set(rects.slice(0,columns).map(rect=>rect.y)).size).toBe(1);
 expect(rects[0].y).toBeLessThan(rects[columns].y);
 expect(Math.max(...rects.map(rect=>rect.height))).toBeLessThan(210);
});


test('Guide selection and Expedition Map are distinct pages with working back and forward navigation',async({page})=>{
 await page.goto('/static/labs/geo-detectives.html');
 await expect(page.getByRole('heading',{name:'Choose Your Guide'})).toBeVisible();
 await expect(page.locator('.geo-guide-card')).toHaveCount(6);
 await expect(page.locator('.expedition-board')).toHaveCount(0);
 await page.getByRole('button',{name:/Choose Thea the Fox for/}).click();
 await openExpeditionMap(page);
 await expect(page).toHaveURL(/#expedition-map$/);
 await expect(page.locator('.geo-guide-card')).toHaveCount(0);
 await expect(page.locator('.geo-stage-explorers')).toBeVisible();
 const guide=page.locator('.geo-stage-explorer');
 await expect(guide).toHaveCount(1);
 const headerBox=await page.locator('.geo-map-stage-header').boundingBox();
 const guideBox=await guide.boundingBox();
 expect(Math.abs((headerBox.x+headerBox.width/2)-(guideBox.x+guideBox.width/2))).toBeLessThan(3);
 await expect(page.getByRole('button',{name:'Return to Home'})).toBeVisible();
 await expect(guide.getByText('Your Guide',{exact:true})).toBeVisible();
 await expect(guide.locator('.geo-stage-guide-name')).toHaveText('Thea');
 await expect(guide.locator('.geo-stage-guide-player')).toHaveText('guiding Guest');
 await expect(guide.getByRole('img',{name:'Thea the Fox'})).toBeVisible();
 const portrait=await guide.locator('img').boundingBox();
 expect(portrait.width).toBeGreaterThanOrEqual(64);
 expect(portrait.height).toBeGreaterThanOrEqual(64);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2)).toBe(true);
 await page.locator('.map-stop').filter({hasText:'Land & ice'}).first().click();
 await page.goBack();
 await expect(page.getByRole('heading',{name:'Choose Your Guide'})).toBeVisible();
 await expect(page.locator('.geo-guide-card.is-selected .geo-guide-card-name')).toHaveText('Thea');
 await expect(page.locator('.expedition-board')).toHaveCount(0);
 await page.goForward();
 await expect(page.locator('.expedition-board')).toBeVisible();
 await expect(page.getByRole('button',{name:/Back to Choose Your Guide/})).toBeVisible();
 await expect(page.locator('.map-stop').filter({hasText:'Land & ice'}).first()).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:/Back to Choose Your Guide/}).click();
 await expect(page.locator('.geo-guide-card.is-selected .geo-guide-card-name')).toHaveText('Thea');
});

test('Guide setup uses a compact responsive parchment sidebar with live controls',async({page})=>{
 await page.goto('/static/labs/geo-detectives.html');
 const side=page.locator('.geo-setup-sidebar'), guides=page.locator('.geo-guide-picker');
 await expect(page.getByRole('button',{name:'Return to Home'})).toHaveCount(0);
 await expect(side.getByRole('heading',{name:'How to Play'})).toBeVisible();
 await expect(side.locator('.labs-player-choices input').first()).toBeVisible();
 await expect(side.getByLabel('Scoring')).toBeVisible();
 const steps=side.locator('.geo-instructions-list');
 if(page.viewportSize().width>760){
  await expect(steps).toBeVisible();
  const a=await side.boundingBox(),b=await guides.boundingBox();
  expect(Math.abs(a.y-b.y)).toBeLessThan(3);
  expect(a.x+a.width).toBeLessThan(b.x);
 }else{
  await expect(steps).not.toBeVisible();
  await side.getByRole('button',{name:'Show steps'}).click();
  await expect(steps).toBeVisible();
  await side.getByRole('button',{name:'Hide steps'}).click();
  await expect(steps).not.toBeVisible();
  const a=await side.boundingBox(),b=await guides.boundingBox();
  expect(a.y+a.height).toBeLessThan(b.y);
 }
 await expect(side.getByLabel('Scoring')).toHaveValue('players');
 await guides.getByRole('button',{name:'Hide portraits'}).click();
 await expect(guides.locator('.geo-guide-card')).toHaveCount(0);
 await expect(guides.getByRole('button',{name:/Continue to the Expedition Map/})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2)).toBe(true);
 await openExpeditionMap(page);
 await expect(page.locator('.geo-map-stage-tip')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Return to Home'})).toBeVisible();
});

test('Globe-led masthead spans the game width without stretching and keeps the navigation first',async({page})=>{
 await page.goto('/static/labs/geo-detectives.html');
 const masthead=page.locator('.atlas-hero');
 const ratio=page.viewportSize().width>680?1188/174:3;
 const home=await masthead.boundingBox();
 const layout=await page.locator('.geo-setup-layout').boundingBox();
 expect(Math.abs(home.width-layout.width)).toBeLessThan(2);
 expect(home.width/home.height).toBeCloseTo(ratio,1);
 const styles=await masthead.evaluate(el=>{
  const style=getComputedStyle(el,'::before');
  return {size:style.backgroundSize,position:style.backgroundPosition};
 });
 expect(styles.size).toBe('cover');
 expect(styles.position).toBe('50% 50%');
 const family=page.locator('.labs-family');
 await expect(family).toBeVisible();
 expect((await family.boundingBox()).y).toBeLessThan(home.y);
 await expect(family.getByRole('link',{name:'Math Fact Adventure'})).toBeVisible();
 await openExpeditionMap(page);
 const map=await masthead.boundingBox();
 const board=await page.locator('.expedition-board').boundingBox();
 expect(Math.abs(map.width-board.width)).toBeLessThan(2);
 expect(map.width/map.height).toBeCloseTo(ratio,1);
 await page.getByRole('button',{name:/Ready to explore/}).first().click();
 await expect(masthead).toHaveClass(/atlas-hero-compact/);
 await expect(masthead).toHaveCSS('aspect-ratio','auto');
 await expect(masthead.getByRole('button',{name:'Pause practice'})).toBeVisible();
 await expect(masthead.getByRole('button',{name:'Return to Home'})).toBeVisible();
 const compactArt=await masthead.evaluate(el=>getComputedStyle(el,'::before').backgroundImage);
 expect(compactArt).toContain('geo-gameplay-watercolor');
 expect((await masthead.boundingBox()).height).toBeLessThan(140);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2)).toBe(true);
});

test('Two teams have independent saved names and animal guides and celebrate their own points',async({page})=>{
 await page.goto('/static/labs/geo-detectives.html');
 await page.getByLabel('Scoring').selectOption('teams');
 const setup=page.locator('.geo-team-setup');
 await expect(setup.getByRole('heading',{name:'Create Your Teams'})).toBeVisible();
 await setup.getByLabel('Team 1 name').fill('Mountain Lions');
 await setup.getByLabel('Team 2 name').fill('River Runners');
 await setup.getByRole('button',{name:'Choose Thea for team 1',exact:true}).click();
 await setup.getByRole('button',{name:'Choose Millie for team 2',exact:true}).click();
 await page.reload();
 await expect(setup.getByLabel('Team 1 name')).toHaveValue('Mountain Lions');
 await expect(setup.getByLabel('Team 2 name')).toHaveValue('River Runners');
 await expect(setup.getByRole('button',{name:'Choose Thea for team 1',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(setup.getByRole('button',{name:'Choose Millie for team 2',exact:true})).toHaveAttribute('aria-pressed','true');
 await openExpeditionMap(page);
 const guides=page.locator('.geo-stage-explorer');
 await expect(guides).toHaveCount(2);
 await expect(guides.nth(0)).toContainText('guiding Mountain Lions');
 await expect(guides.nth(1)).toContainText('guiding River Runners');
 await page.locator('.mission-tabs').getByRole('button',{name:/Compare/}).click();
 await page.getByRole('button',{name:/Ready to explore/}).first().click();
 const scores=page.getByRole('region',{name:'Team scores'}).locator('.team-banner');
 await expect(scores.nth(0)).toContainText('Mountain Lions');
 await expect(scores.nth(0).locator('.geo-turn-badge')).toContainText('YOUR TURN!');
 await expect(scores.nth(1).locator('.geo-turn-badge')).toHaveText('UP NEXT');
 await expect(page.locator('.expedition-status')).toHaveCount(0);
 await expect(page.locator('.geo-score-actions')).toHaveCount(0);
 await expect(page.locator('.geo-play-navigation').getByRole('button',{name:'Pause practice'})).toBeVisible();
 await expect(page.locator('.atlas-hero')).toHaveCSS('aspect-ratio','auto');
 await page.evaluate(()=>window.scrollTo(0,0));
 const board=await page.locator('.mystery-board').boundingBox();
 const heading=await page.locator('.mystery-board h2').first().boundingBox();
 expect(board.y).toBeLessThan(page.viewportSize().height-100);
 expect(heading.y+heading.height).toBeLessThan(page.viewportSize().height);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2)).toBe(true);
 await expect(scores.nth(1)).toContainText('River Runners');
 await expect(scores.nth(0).locator('img')).toHaveAttribute('alt','Thea the Fox');
 await expect(scores.nth(1).locator('img')).toHaveAttribute('alt','Millie the Black Labrador');
 await page.getByRole('button',{name:/see the comparison/}).click();
 await page.getByRole('button',{name:'Good explanation +2'}).click();
 const celebration=page.locator('.geo-point-celebration');
 await expect(celebration).toContainText('Mountain Lions');
 await expect(celebration).toContainText('+2 points earned!');
 await expect(celebration.locator('img')).toHaveAttribute('alt','Thea the Fox');
 await expect(scores.nth(0).locator('strong')).toContainText('2');
 await expect(scores.nth(1).locator('strong')).toContainText('0');
 await page.getByRole('button',{name:/Next discovery/}).click();
 await expect(celebration).toHaveCount(0);
 await expect(scores.nth(1)).toHaveAttribute('aria-pressed','true');
 await expect(scores.nth(1).locator('.geo-turn-badge')).toContainText('YOUR TURN!');
 await page.getByRole('button',{name:/see the comparison/}).click();
 await page.getByRole('button',{name:'Good explanation +2'}).click();
 await expect(celebration).toContainText('River Runners');
 await expect(celebration.locator('img')).toHaveAttribute('alt','Millie the Black Labrador');
 await expect(scores.nth(1).locator('strong')).toContainText('2');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2)).toBe(true);
});

test('Return to Home opens the Geo guide-selection page and preserves the paused expedition',async({page})=>{
 await page.goto('/static/labs/geo-detectives.html');
 await page.getByRole('button',{name:/Choose Millie the Black Labrador for/}).click();
 await openExpeditionMap(page);
 await page.getByRole('button',{name:'Return to Home'}).click();
 await expect(page).toHaveURL(/#choose-your-guide$/);
 await expect(page.getByRole('heading',{name:'Choose Your Guide'})).toBeVisible();
 await expect(page.locator('.geo-guide-card.is-selected .geo-guide-card-name')).toHaveText('Millie');
 await expect(page.getByRole('button',{name:'Return to Home'})).toHaveCount(0);
 await openExpeditionMap(page);
 await page.getByRole('button',{name:/Ready to explore/}).first().click();
 await expect(page.locator('.mystery-board')).toBeVisible();
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('faithsparks.geo.v2')));
 await expect.poll(async()=> (await saved())?.screen).toBe('play');
 const before=await saved();
 await page.getByRole('button',{name:'Return to Home'}).click();
 await expect(page).toHaveURL(/#choose-your-guide$/);
 await expect(page.getByRole('heading',{name:'Choose Your Guide'})).toBeVisible();
 await expect.poll(async()=> (await saved())?.screen).toBe('home');
 const after=await saved();
 expect(after.session).toEqual(before.session);
 expect(after.scores).toEqual(before.scores);
 expect(after.progress).toEqual(before.progress);
 await expect(page.locator('.geo-guide-card.is-selected .geo-guide-card-name')).toHaveText('Millie');
 await openExpeditionMap(page);
 await expect(page.getByRole('button',{name:/Resume/})).toBeVisible();
});
