import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {placeQuestions} from '../geo/places.js';

const directory=fileURLToPath(new URL('../geo/',import.meta.url));
const file=(name)=>path.join(directory,name);
const data=JSON.parse(readFileSync(file('data.json'),'utf8'));
const cssFiles=['art.css','art-replacements.css'];
const css=cssFiles.map(name=>readFileSync(file(name),'utf8')).join('\n');
const rules=new Map();
for(const match of css.matchAll(/\.([a-z0-9-]+)\s*\{\s*background-image\s*:\s*url\(["']?(\.\/[^)"']+)/g)){
 rules.set(match[1],match[2].slice(2));
}
const allArtwork=[...data.quest.map(q=>({label:q.answer,style:q.art})),
 ...data.compare.flatMap(q=>q.arts.map((style,i)=>({label:q.terms[i],style})))];
const illustratedPlaces=placeQuestions.filter(q=>/^g\d{4}$/.test(q.id));

test('all 125 geographic mysteries and 55 comparisons resolve to actual artwork',()=>{
 assert.equal(data.quest.length,125);
 assert.equal(data.compare.length,55);
 for(const {label,style} of allArtwork){
  assert.ok(rules.has(style),`No CSS artwork mapping for ${label}: ${style}`);
  const p=file(rules.get(style));
  assert.ok(existsSync(p),`Missing picture for ${label}: ${p}`);
  assert.match(p,/\.(webp|svg)$/);
 }
});

test('all 90 place illustrations have a one-to-one, correctly named question',()=>{
 assert.equal(illustratedPlaces.length,90);
 const ids=new Set(illustratedPlaces.map(q=>q.id));
 const assets=readdirSync(file('place-art')).filter(name=>name.endsWith('.webp'));
 assert.equal(assets.length,90);
 for(const name of assets){
  assert.ok(ids.has(name.slice(0,-5)),`Orphaned or incorrectly numbered place picture: ${name}`);
 }
 for(const id of ids){
  assert.ok(existsSync(file('place-art/'+id+'.webp')),`Missing place picture: ${id}`);
 }
});

test('image data is nonempty, compact, and not reused for unrelated answers',()=>{
 const seen=new Map();
 const assets=new Set([
  ...allArtwork.map(({style})=>rules.get(style)),
  ...illustratedPlaces.map(q=>'place-art/'+q.id+'.webp'),
 ]);
 for(const rel of assets){
  const p=file(rel);
  const size=statSync(p).size;
  assert.ok(size>=1000&&size<=1024*1024,`Unexpected file size for ${rel}: ${size}`);
  const bytes=readFileSync(p);
  if(rel.endsWith('.webp')){
   assert.equal(bytes.toString('ascii',0,4),'RIFF',rel);
   assert.equal(bytes.toString('ascii',8,12),'WEBP',rel);
  }else{
   assert.match(bytes.toString('utf8'),/<svg\b/,rel);
  }
  const digest=createHash('sha256').update(bytes).digest('hex');
  assert.ok(!seen.has(digest),`Duplicate picture content: ${rel} and ${seen.get(digest)}`);
  seen.set(digest,rel);
 }
});

test('wide map/place pictures retain their entire geography on phone and desktop',()=>{
 const source=readFileSync(file('main.jsx'),'utf8');
 assert.ok(source.indexOf("import './art-replacements.css'")>source.indexOf("import './style.css'"),
  'Artwork display overrides must load after default landscape styles');
 const overrides=readFileSync(file('art-replacements.css'),'utf8');
 assert.match(overrides,/\.landscape\.place-landscape\s*,\s*\.landscape\.art-branch\s*\{[^}]*background-size:\s*contain/s);
});
