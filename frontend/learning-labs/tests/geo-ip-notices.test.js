import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

// Licensing requirements that can be verified mechanically. Passing does NOT
// establish copyright originality or the absence of third-party similarities.
const root=fileURLToPath(new URL('../geo/',import.meta.url));
const file=relative=>readFileSync(path.join(root,relative),'utf8');

test('Geographic source data and OFL font carry required notices in the game',()=>{
 const isc=file('licenses/us-atlas-LICENSE.txt');
 const ofl=file('fonts/Alegreya-OFL.txt');
 const app=file('main.jsx');
 assert.match(isc,/Copyright 2013-2019 Michael Bostock/);
 assert.match(isc,/provided that the above copyright notice/);
 assert.match(ofl,/SIL OPEN FONT LICENSE Version 1\.1/);
 assert.match(ofl,/The Alegreya Project Authors/);
 assert.match(app,/us-atlas ISC copyright and license notice/);
 assert.match(app,/Natural Earth \(public domain\)/);
 assert.match(app,/Alegreya font license/);
});

test('Every Geo Detectives Read Aloud control labels its voice as AI-generated',()=>{
 const app=file('main.jsx');
 const narrationCount=(app.match(/<ReadAloud\b/g)||[]).length;
 const noticeCount=(app.match(/className="geo-ai-narration"/g)||[]).length;
 assert.equal(narrationCount,3);
 assert.equal(noticeCount,narrationCount);
});

test('All current Geo Detectives illustration files are self-contained and byte-distinct',()=>{
 const dirs=['art','art-replacements','place-art','region-maps','guide-art'];
 const hashes=new Map();
 let count=0;
 for(const directory of dirs){
  const folder=path.join(root,directory);
  for(const filename of readdirSync(folder)){
   if(!/\.(webp|svg|avif)$/.test(filename))continue;
   const name=directory+'/'+filename;
   const raw=readFileSync(path.join(folder,filename));
   assert.ok(raw.length>(filename.endsWith('.svg')?80:1000),name+' empty image');
   if(filename.endsWith('.svg')){
    const body=raw.toString('utf8');
    assert.ok(!/<(?:script|foreignObject)\b/i.test(body),name+' includes executable SVG element');
    assert.ok(!/\b(?:href|src)=["']https?:\/\//i.test(body),name+' embeds external graphics');
   } else if(filename.endsWith('.avif')){
    assert.equal(raw.toString('ascii',4,8),'ftyp',name);
    assert.equal(raw.toString('ascii',8,12),'avif',name);
   } else {
    assert.equal(raw.toString('ascii',0,4),'RIFF',name);
    assert.equal(raw.toString('ascii',8,12),'WEBP',name);
   }
   const digest=createHash('sha256').update(raw).digest('hex');
   assert.ok(!hashes.has(digest),'Exact repeated image: '+name+' equals '+hashes.get(digest));
   hashes.set(digest,name);
   count++;
  }
 }
 assert.equal(count,283);
});

// The approved artwork includes lettering; the semantic title remains accessible.
test('Geo You Know masthead uses approved watercolor artwork and accessible title',()=>{
 const css=file('identity.css');
 const app=file('main.jsx');
 const asset=readFileSync(path.join(root,'art/geo-you-know-masthead.webp'));
 const guides=file('guides.css');
 assert.match(guides,/clip-path:inset\(50%\)/);
 assert.doesNotMatch(guides,/\.atlas-hero \.atlas-title h1/);
 assert.match(css,/background: url\('\.\/art\/geo-you-know-masthead\.webp'\)/);
 assert.match(css,/font: italic 800[^;]+Alegreya/);
 assert.match(app,/<h1><span>Geo<\/span>\{' '\}<span>You Know<\/span><\/h1>/);
 assert.match(app,/<p>Explore the World, One Clue at a Time<\/p>/);
 assert.equal(asset.toString('ascii',0,4),'RIFF');
 assert.equal(asset.toString('ascii',8,12),'WEBP');
 assert.match(css,/geo-globe-masthead\.webp/);
 assert.match(guides,/geo-gameplay-watercolor\.webp/);
 for(const name of ['geo-globe-masthead.webp','geo-gameplay-watercolor.webp']){
  const bytes=readFileSync(path.join(root,'art',name));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
 }
});

test('Every FaithSparks animal has a distinct, selectable watercolor portrait',()=>{
 const picker=file('GuidePicker.jsx');
 const css=file('guides.css');
 const app=file('main.jsx');
 for(const name of ['Thea','Mateo','Everett','Bonnie','Rowdy','Millie']){
  assert.match(picker,new RegExp(name));
  const pathToArt='guide-art/'+name.toLowerCase()+'.avif';
  const bytes=readFileSync(path.join(root,pathToArt));
  assert.equal(bytes.toString('ascii',4,8),'ftyp',name);
  assert.equal(bytes.toString('ascii',8,12),'avif',name);
  assert.ok(bytes.length>7000,'Original high-resolution portrait expected: '+name);
 }
 assert.match(picker,/aria-pressed/);
 assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(css,/object-fit:contain/);
 assert.match(css,/expedition-page-background\.webp/);
 assert.match(app,/faithsparks.geo.guides.v1/);
 assert.match(app,/<GuidePicker /);
});


test('Guide picker stays compact with names and animal types only',()=>{
 const picker=file('GuidePicker.jsx');
 const css=file('guides.css');
 assert.doesNotMatch(picker,/geo-guide-card-traits|guide\.traits/);
 assert.match(picker,/geo-guide-card-name/);
 assert.match(picker,/geo-guide-card-animal/);
 assert.match(css,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(css,/max-width:112px/);
 assert.match(css,/object-fit:contain/);
});


test('Geo You Know separates guide setup from the expedition map without resetting the learning journal',()=>{
 const app=file('main.jsx');
 const css=file('guides.css');
 assert.match(app,/setupStage==='guides'/);
 assert.match(app,/setupStage==='map'/);
 assert.match(app,/onContinue=\{\(\)=>showSetupStage\('map'\)\}/);
 assert.match(app,/onClick=\{\(\)=>showSetupStage\('guides'\)\}/);
 assert.match(app,/popstate/);
 assert.match(app,/#expedition-map/);
 assert.match(css,/geo-map-stage-header/);
});
