import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {once} from 'node:events';
import {createChapterThreeGm633} from '../src/ChapterThreeGm633.js';
const origin='https://enamiya1126k.github.io',secret='fixture_only_not_a_real_gm_secret_123456';
const AUTH='/chapter-three/gm-auth',PREVIEW='/chapter-three/gm-preview';
async function setup(t,options={}){
 let time=1_000_000;
 const handler=createChapterThreeGm633({code:secret,now:()=>time,...options});
 const s=http.createServer((req,res)=>{if(!handler(req,res)){res.writeHead(200);res.end('existing route');}});
 s.listen(0,'127.0.0.1');await once(s,'listening');t.after(()=>{s.closeAllConnections();s.close();});
 const base='http://127.0.0.1:'+s.address().port;
 const post=async(path,body,{from=origin,method='POST',type='application/json'}={})=>{
  const res=await fetch(base+path,{method,headers:{origin:from,'content-type':type},...(method==='POST'?{body:JSON.stringify(body)}:{})});
  return{status:res.status,cache:res.headers.get('cache-control'),cors:res.headers.get('access-control-allow-origin'),body:await res.json()};
 };
 return{post,advance:n=>{time+=n;},base};
}
test('configured code issues an opaque one-time grant; no actual code or save echoed',async t=>{
 const f=await setup(t);const a=await f.post(AUTH,{code:secret});
 assert.equal(a.status,200);assert.equal(a.cors,origin);assert.equal(a.cache,'no-store');assert.match(a.body.token,/^[A-Za-z0-9_-]{43}$/);assert.equal(a.body.expiresIn,300);
 assert.equal(JSON.stringify(a.body).includes(secret),false);
 const b=await f.post(PREVIEW,{token:a.body.token});assert.deepEqual(b.body,{ok:true,scope:'chapter-three-isolation-smoke',scenario:'mirror-battle'});
 assert.equal((await f.post(PREVIEW,{token:a.body.token})).status,401);
});
test('wrong code, untrusted origin, wrong content type, oversized payload and expiry fail closed',async t=>{
 const f=await setup(t);assert.equal((await f.post(AUTH,{code:'wrong'})).status,401);
 assert.equal((await f.post(AUTH,{code:secret},{from:'https://untrusted.github.io'})).status,403);
 assert.equal((await f.post(AUTH,{code:secret},{type:'text/plain'})).status,415);
 assert.equal((await f.post(AUTH,{code:'x'.repeat(4000)})).status,400);
 const a=await f.post(AUTH,{code:secret});f.advance(300001);assert.equal((await f.post(PREVIEW,{token:a.body.token})).status,401);
 assert.equal((await f.post(AUTH,{}, {method:'GET'})).status,405);
 const pre=await fetch(f.base+AUTH,{method:'OPTIONS',headers:{origin,'access-control-request-method':'POST'}});assert.equal(pre.status,204);assert.equal(pre.headers.get('access-control-allow-origin'),origin);
 assert.equal(await(await fetch(f.base+'/health')).text(),'existing route');
});
test('unconfigured or weak code does not enable GM access',async t=>{
 for(const code of [undefined,'short']){const f=await setup(t,{code});assert.equal((await f.post(AUTH,{code:secret})).status,503);}
});
test('bounded global attempt budget resets without affecting the existing server routes',async t=>{
 const f=await setup(t);for(let i=0;i<10;i++)assert.equal((await f.post(AUTH,{code:'wrong'})).status,401);
 assert.equal((await f.post(AUTH,{code:secret})).status,429);assert.equal(await(await fetch(f.base+'/health')).text(),'existing route');
 f.advance(60001);assert.equal((await f.post(AUTH,{code:secret})).status,200);
});
