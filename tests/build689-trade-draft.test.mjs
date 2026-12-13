import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createMercadiaWorld689,createMercadiaRoom689,enterTrade689,tradeRecord689,tradeInteract689,claimTradeReward689,TRADE_ROOMS689,TRADE_REWARDS689} from '../src/chapterThree/TradeRegion689.js';

function flood(w,start){
 const seen=new Set([start.x+','+start.y]),queue=[start];
 for(let i=0;i<queue.length;i++)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const x=queue[i].x+dx,y=queue[i].y+dy,k=x+','+y;
  if(w.tiles[y]?.[x]===0&&!seen.has(k)){seen.add(k);queue.push({x,y});}
 }
 return seen;
}
test('Mercadia draft: west entrance, three interiors and actual east warehouse isolation',()=>{
 const w=createMercadiaWorld689(),reach=flood(w,w.start);
 assert.equal(w.cols,46);assert.equal(w.rows,38);
 assert.equal(w.buildings.filter(b=>b.door).length,3);
 for(const o of w.objects)assert.equal(reach.has(o.x+','+o.y),o.id!=='mercadia:boss-mimic',o.id);
 for(let y=1;y<=36;y++)for(const x of [33,34])assert.equal(w.tiles[y][x],1);
 for(const key of Object.keys(TRADE_ROOMS689)){const room=createMercadiaRoom689(key),r=flood(room,room.start);for(const o of room.objects)assert.ok(r.has(o.x+','+o.y),o.id);}
 assert.equal(createMercadiaRoom689('unknown'),null);
 assert.equal(w.objects.some(o=>o.id==='mercadia:sealed-cache'),false);
});
test('Mercadia draft: no unlock or mutation without a real guardian receipt',()=>{
 const original={chapterTwo376:{areaClears378:[0,0,0,0,1]},primordial422:{cleared:true,endingRead:true},player:{},inventory:{},party:['m'],monsters:[{id:'m'}],equipment:[],magicCircles:{instances:[]}};
 const copy=structuredClone(original),boot={state:original,preview634:true,city649:true},run={world:createMercadiaWorld689(),position:{x:2,y:18},interiorId:null};
 const before=structuredClone(copy);
 assert.equal(enterTrade689(original,run,boot),false);
 assert.equal(enterTrade689(copy,run,boot),false);
 assert.deepEqual(tradeRecord689(run).claimed,[]);
 assert.equal(tradeInteract689(run,run.world.objects[0]).ok,false);
 assert.equal(claimTradeReward689(copy,run,boot,'staff').ok,false);
 assert.deepEqual(copy,before);
 assert.equal(TRADE_REWARDS689.staff.affixes.length,4);
 assert.equal(TRADE_REWARDS689.mantle.affixes.length,4);
});
