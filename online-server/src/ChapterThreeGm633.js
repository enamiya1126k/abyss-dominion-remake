import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
const AUTH='/chapter-three/gm-auth',PREVIEW='/chapter-three/gm-preview';
const CODE=/^[A-Za-z0-9_-]{32,128}$/,TOKEN=/^[A-Za-z0-9_-]{43}$/;
const hash=value=>createHash('sha256').update(value,'utf8').digest();
const ttl=5*60*1000,windowMs=60*1000,maxAttempts=10,maxGrants=32;
const scope='chapter-three-isolation-smoke';
function readSmallJson(request){
 return new Promise((resolve,reject)=>{
  let bytes=0,parts=[],settled=false;
  const fail=()=>{if(!settled){settled=true;parts=[];reject(new Error('invalid body'));}};
  request.on('data',chunk=>{if(settled)return;const b=Buffer.from(chunk);bytes+=b.length;if(bytes>2048){fail();return;}parts.push(b);});
  request.on('end',()=>{if(settled)return;try{const data=JSON.parse(Buffer.concat(parts).toString('utf8'));if(!data||typeof data!=='object'||Array.isArray(data))throw Error('invalid JSON');settled=true;resolve(data);}catch{fail();}});
  request.on('aborted',fail);request.on('error',fail);
 });
}
// Dedicated GM endpoints only. No player/session/store references, and no
// credentials are written to logs or persisted. No default secret.
export function createChapterThreeGm633({code,allowedOrigins=['https://enamiya1126k.github.io'],now=Date.now,random=randomBytes}={}){
 const expected=typeof code==='string'&&CODE.test(code)?hash(code):null;
 const origins=new Set(allowedOrigins.filter(origin=>{try{const u=new URL(origin);return u.protocol==='https:'&&u.origin===origin;}catch{return false;}}));
 const grants=new Map(),attempts=[];
 const prune=t=>{while(attempts.length&&attempts[0]<=t-windowMs)attempts.shift();for(const [key,expiry] of grants)if(expiry<=t)grants.delete(key);};
 const respond=(res,status,payload,origin)=>{
  const headers={'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','vary':'Origin'};
  if(origins.has(origin))headers['access-control-allow-origin']=origin;
  res.writeHead(status,headers);res.end(JSON.stringify(payload));
 };
 return function handle(request,response){
  if(request.url!==AUTH&&request.url!==PREVIEW)return false;
  const origin=request.headers.origin;
  if(!origins.has(origin)){request.resume();respond(response,403,{ok:false,reason:'forbidden'},origin);return true;}
  if(request.method==='OPTIONS'){
   response.writeHead(204,{'access-control-allow-origin':origin,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type, ngrok-skip-browser-warning','access-control-max-age':'300','cache-control':'no-store','vary':'Origin'});response.end();return true;
  }
  if(request.method!=='POST'){request.resume();respond(response,405,{ok:false,reason:'method'},origin);return true;}
  if(!expected){request.resume();respond(response,503,{ok:false,reason:'unavailable'},origin);return true;}
  if(!/^application\/json(?:\s*;|$)/i.test(String(request.headers['content-type']??''))){request.resume();respond(response,415,{ok:false,reason:'invalid'},origin);return true;}
  const auth=request.url===AUTH,t=now();prune(t);
  if(auth&&attempts.length>=maxAttempts){request.resume();respond(response,429,{ok:false,reason:'rate-limit'},origin);return true;}
  if(auth)attempts.push(t);
  void (async()=>{
   try{
    const body=await readSmallJson(request),at=now();prune(at);
    if(auth){
     if(typeof body.code!=='string'||!CODE.test(body.code)||!timingSafeEqual(hash(body.code),expected)){respond(response,401,{ok:false,reason:'denied'},origin);return;}
     if(grants.size>=maxGrants){respond(response,429,{ok:false,reason:'rate-limit'},origin);return;}
     const token=random(32).toString('base64url');if(!TOKEN.test(token))throw Error('invalid grant entropy');
     grants.set(hash(token).toString('hex'),at+ttl);
     respond(response,200,{ok:true,token,expiresIn:ttl/1000},origin);return;
    }
    if(typeof body.token!=='string'||!TOKEN.test(body.token)){respond(response,401,{ok:false,reason:'denied'},origin);return;}
    const digest=hash(body.token).toString('hex'),expiry=grants.get(digest);
    if(!expiry||expiry<=at){respond(response,401,{ok:false,reason:'denied'},origin);return;}
    grants.delete(digest);
    // Future private Chapter III content is served only behind this grant.
    // This stage deliberately returns just a sandbox verification scenario.
    respond(response,200,{ok:true,scope,scenario:'mirror-battle'},origin);
   }catch{if(!response.headersSent&&!response.destroyed)respond(response,400,{ok:false,reason:'invalid'},origin);}
  })();
  return true;
 };
}
