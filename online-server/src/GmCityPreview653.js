import fs from 'node:fs';
import path from 'node:path';
export const GM_CITY_ORIGIN653='https://stumble-mountain-lego.ngrok-free.dev';
const PREFIX='/gm-city-preview/';
const types={'.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.otf':'font/otf','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.m4a':'audio/mp4','.mp4':'video/mp4','.webm':'video/webm','.gif':'image/gif','.ico':'image/x-icon'};
export function cityPreviewHtml653(index){
 const styles=[...index.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)].map(m=>m[0]).join('\n');
 const map=index.match(/<script type="importmap">([\s\S]*?)<\/script>/);
 if(!styles||!map)throw Error('Game styles or import map missing');
 JSON.parse(map[1]);
 return '<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="referrer" content="no-referrer"><title>ABYSS DOMINION GM PREVIEW</title>'+styles+'<script type="importmap">'+map[1]+'</script><style>body{background:#101019;color:#eee}#gm-city-panel{width:min(92%,420px);margin:10vh auto;padding:24px;border:1px solid #ab9360;background:#181724;box-sizing:border-box}#gm-city-form{display:grid;gap:12px}#gm-city-form input,#gm-city-form button{width:100%;min-height:44px;box-sizing:border-box}#gm-city-status{font-size:14px}</style></head><body><main id="gm-city-panel"><small>CHAPTER III / BUILD653</small><h1>中央都市アウレシア</h1><p>GM専用・開発版試遊。第2章の攻略は不要です。本編セーブは使用しません。</p><form id="gm-city-form" method="post" autocomplete="off"><label for="gm-city-code">GMコード</label><input id="gm-city-code" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" minlength="32" maxlength="128" required><button id="gm-city-open" type="submit" disabled>GM認証・試遊開始</button><p id="gm-city-status" role="status">読み込み中…</p></form></main><script type="module" src="./src/chapterThree/CityStandalone653.js"></script></body></html>';
}
export function createGmCityPreview653({enabled=false,code,root}={}){
 if(!enabled||!/^[A-Za-z0-9_-]{32,128}$/.test(code??''))return ()=>false;
 let base,index;
 try{base=fs.realpathSync(root);index=cityPreviewHtml653(fs.readFileSync(path.join(base,'index.html'),'utf8'));if(!fs.existsSync(path.join(base,'src/chapterThree/CityStandalone653.js')))throw Error('Development checkout missing');}catch{console.error('[GM CITY] Development checkout is unavailable; preview disabled.');return ()=>false;}
 const headers={'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
 const send=(res,status,body='',extra={})=>{res.writeHead(status,{...headers,...extra});res.end(body);};
 return function handle(req,res){
  const raw=String(req.url??'').split('?')[0];
  if(raw!=='/gm-city-preview'&&!raw.startsWith(PREFIX))return false;
  if(!['GET','HEAD'].includes(req.method)){send(res,405);return true;}
  if(raw==='/gm-city-preview'){send(res,302,'',{location:PREFIX});return true;}
  if(raw===PREFIX){send(res,200,req.method==='HEAD'?'':index,{'content-type':'text/html; charset=utf-8'});return true;}
  try{
   const rel=decodeURIComponent(raw.slice(PREFIX.length)),parts=rel.split('/');
   if(!['src','assets','fonts'].includes(parts[0])||parts.some(p=>!p||p.startsWith('.')||p.includes('\\')||p.includes('\0')||p.includes(':'))){send(res,404);return true;}
   const type=types[path.extname(rel).toLowerCase()];if(!type){send(res,404);return true;}
   const allowed=fs.realpathSync(path.join(base,parts[0])),file=fs.realpathSync(path.join(base,...parts));
   if(!allowed.startsWith(base+path.sep)||!file.startsWith(allowed+path.sep)){send(res,404);return true;}
   const stat=fs.statSync(file);if(!stat.isFile()){send(res,404);return true;}
   res.writeHead(200,{...headers,'content-type':type,'content-length':stat.size});
   if(req.method==='HEAD')res.end();else fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  }catch{if(!res.headersSent)send(res,404);else res.destroy();}
  return true;
 };
}
