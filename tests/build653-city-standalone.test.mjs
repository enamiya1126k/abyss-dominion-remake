import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createGmCityPreview653,cityPreviewHtml653} from '../online-server/src/GmCityPreview653.js';
import {createCityStandaloneFixture653} from '../src/chapterThree/CityStandalone653.js';
import {chapterThreeUnlocked632} from '../src/chapterThree/ChapterThreeGate632.js';
test('standalone fixture is fresh and chapter-three eligible',()=>{
 const a=createCityStandaloneFixture653(),b=createCityStandaloneFixture653();
 assert.ok(chapterThreeUnlocked632(a));assert.equal(a.party.length,4);a.player.gold=0;assert.notEqual(b.player.gold,0);assert.notEqual(a.monsters[0].id,b.monsters[0].id);
});
test('preview is opt-in, strips ordinary boot, rejects traversal and non-GET',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'gm-city-'));try{
 fs.mkdirSync(path.join(root,'src/chapterThree'),{recursive:true});fs.writeFileSync(path.join(root,'src/chapterThree/CityStandalone653.js'),'// fixture');
 const index='<link rel="stylesheet" href="./src/Style.css"><script type="importmap">{"imports":{}}</script><script>navigator.serviceWorker.register("live.js")</script>';fs.writeFileSync(path.join(root,'index.html'),index);
 const html=cityPreviewHtml653(index);assert.match(html,/gm-city-code/);assert.doesNotMatch(html,/serviceWorker/);assert.match(html,/CityStandalone653/);
 const run=(handler,url,method='GET')=>{let status=0,body='';const handled=handler({url,method},{writeHead(s){status=s;},end(s){body=s;}});return {handled,status,body};};
 assert.equal(run(createGmCityPreview653({enabled:false,code:'X'.repeat(43),root}),'/gm-city-preview/').handled,false);
 const h=createGmCityPreview653({enabled:true,code:'X'.repeat(43),root});
 assert.equal(run(h,'/gm-city-preview/').status,200);assert.equal(run(h,'/gm-city-preview/src/%2e%2e/index.html').status,404);assert.equal(run(h,'/gm-city-preview/online-server/data/a.json').status,404);assert.equal(run(h,'/gm-city-preview/','POST').status,405);assert.equal(run(h,'/health').handled,false);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
