import {CITY_DISTRICTS648,CITY_ROUTES648,createCitySession648} from './CitySession648.js?v=city648';
const CSS="\ndialog[data-city648-dialog]{box-sizing:border-box;width:min(100% - 20px,480px);max-height:calc(100% - 20px);padding:0;border:2px solid #ad9462;border-radius:8px;background:#191f1a;color:#f0e6d2;font:14px/1.45 system-ui,sans-serif;box-shadow:0 10px 40px #0009;overflow:auto;overscroll-behavior:contain;color-scheme:dark}\ndialog[data-city648-dialog]::backdrop{background:#080b09dc}\n[data-city648-dialog] *{box-sizing:border-box}\n[data-city648-dialog] .city648-content{padding:12px;display:grid;gap:10px}\n[data-city648-dialog] h2,[data-city648-dialog] p{margin:0}\n[data-city648-dialog] .city648-head{display:flex;justify-content:space-between;align-items:start;gap:8px}\n[data-city648-dialog] .city648-sub{font-size:11px;color:#cab98d;letter-spacing:.04em}\n[data-city648-dialog] h2{font-size:19px;color:#f8e6bb;line-height:1.3}\n[data-city648-dialog] button{font:inherit;min-height:42px;color:#f4ead6;background:#303b31;border:1px solid #817450;border-radius:4px;padding:7px 8px;touch-action:manipulation;overflow-wrap:anywhere;cursor:pointer}\n[data-city648-dialog] button:disabled{opacity:.45;cursor:default}\n[data-city648-dialog] button:focus-visible{outline:2px solid #edc77b;outline-offset:1px}\n[data-city648-dialog] .city648-map{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;padding:5px;border:1px solid #6f7859;background:#25352a;border-radius:4px}\n[data-city648-dialog] .city648-tile{display:grid;place-content:center;min-height:42px;text-align:center;padding:3px 2px;background:#344237;border:1px solid #59654e;border-radius:2px;color:#b7bdab;font-size:10px;line-height:1.2;overflow-wrap:anywhere}\n[data-city648-dialog] .city648-tile[data-visited=true]{background:#4d6045;color:#f5ecd5}\n[data-city648-dialog] .city648-tile[data-gate=true]{border-color:#b38d5a}\n[data-city648-dialog] .city648-tile[aria-current=true]{background:#887142;color:#fff9e7;border:2px solid #efd79b;font-weight:bold}\n[data-city648-dialog] .city648-scene{border:1px solid #807551;background:#242d25;padding:10px;border-radius:4px;display:grid;gap:8px}\n[data-city648-dialog] .city648-place{color:#ffe3a3;font-size:16px;font-weight:700}\n[data-city648-dialog] .city648-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}\n[data-city648-dialog] .city648-message{min-height:52px;border-left:3px solid #ae9460;background:#24241d;padding:8px 10px;font-size:13px}\n[data-city648-dialog] .city648-controls{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;align-items:center}\n[data-city648-dialog] .city648-controls button{font-size:12px;min-height:44px}\n[data-city648-dialog] .city648-counter{font-size:11px;text-align:center;color:#dfce9c}\n";
const directions=[['north','北',2],['west','西',4],['east','東',6],['south','南',8]];
const unavailable={ok:false,message:'都市探索を開始できません。'};
export function openCityPreview648({isEligible,doc=globalThis.document}={}){
 if(typeof isEligible!=='function'||!isEligible()||!doc?.body||doc.querySelector('[data-city648-dialog]'))return unavailable;
 const dialog=doc.createElement('dialog');
 if(typeof dialog.showModal!=='function')return {ok:false,message:'このブラウザは都市探索の試作画面に対応していません。'};
 const session=createCitySession648();
 dialog.setAttribute('data-city648-dialog','');dialog.setAttribute('aria-labelledby','city648-heading');
 const style=doc.createElement('style');style.textContent=CSS;dialog.append(style);
 const content=doc.createElement('div');content.className='city648-content';dialog.append(content);
 const el=(tag,text,cls)=>{const node=doc.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;};
 const button=(text,action,value)=>{const b=el('button',text);b.type='button';b.dataset.city648Action=action;if(value!==undefined)b.dataset.city648Value=value;return b;};
 const tileById=new Map(CITY_DISTRICTS648.map(d=>[d.id,d]));
 const gateIds=new Set(CITY_ROUTES648.map(r=>r.gate));
 function close(){if(!session.snapshot().closed)session.act('close');if(dialog.open)dialog.close();dialog.remove();}
 function render(){
  const view=session.snapshot();
  if(view.closed)return;
  content.replaceChildren();
  const header=el('header',undefined,'city648-head'),heading=el('div');
  heading.append(el('div','CHAPTER III・GM都市探索試作','city648-sub'));
  const title=el('h2','中央都市 アウレシア');title.id='city648-heading';heading.append(title);
  header.append(heading,button('終了','close'));content.append(header);
  content.append(el('p','都市踏破 '+view.visited.length+' / 25　施設訪問 '+view.entered.length+' / 14　小話 '+(view.quest==='complete'?'1':'0')+' / 1','city648-sub'));
  const map=el('div',undefined,'city648-map');map.setAttribute('aria-label','中央都市の区画地図');
  for(const d of CITY_DISTRICTS648){
   const cell=el('div',d.name,'city648-tile');cell.dataset.district=d.id;
   cell.dataset.visited=String(view.visited.includes(d.id));cell.dataset.gate=String(gateIds.has(d.id));if(d.id===view.districtId)cell.setAttribute('aria-current','true');map.append(cell);
  }
  content.append(map);
  const scene=el('section',undefined,'city648-scene');
  scene.append(el('div',(view.inside?'屋内｜':'街道｜')+view.place,'city648-place'),el('p',view.desc));
  const actions=el('div',undefined,'city648-actions');actions.append(button(view.npc[0]+'と話す','talk'));
  if(view.entrance)actions.append(button(view.entrance+'に入る','enter',view.entrance));
  for(const object of view.objects)actions.append(button(object.label+'を調べる','inspect',object.id));
  if(view.gate)actions.append(button(view.gate.guardian.name+'に話す','gate',view.gate.id));
  if(view.inside)actions.append(button('建物の外へ','exit'));
  scene.append(actions);content.append(scene);
  const message=el('p',view.message,'city648-message');message.setAttribute('role','status');message.setAttribute('aria-live','polite');content.append(message);
  const controls=el('nav',undefined,'city648-controls');controls.setAttribute('aria-label','移動');
  if(view.inside){const b=button('外へ戻る','exit');b.style.gridColumn='1 / -1';controls.append(b)}
  else{
   for(const [direction,label,pos] of directions){
    const next=tileById.get(view.neighbors[direction]),b=button(label+' '+(next?.name??'—'),'move',direction);
    b.disabled=!next;b.style.gridArea=Math.ceil(pos/3)+' / '+((pos-1)%3+1);controls.append(b);
   }
   const counter=el('span','現在地','city648-counter');counter.style.gridArea='2 / 2';controls.append(counter);
  }
  content.append(controls,el('p','GM試作：地図・会話・施設のみ。本編の装備・GOLD・進行は変更されません。','city648-sub'));
 }
 content.addEventListener('click',event=>{
  const b=event.target?.closest?.('button[data-city648-action]');
  if(!b||!content.contains(b)||b.disabled)return;
  if(b.dataset.city648Action==='close'){close();return;}
  if(!isEligible()){close();return;}
  const action=b.dataset.city648Action,value=b.dataset.city648Value;
  if(session.act(action,value).ok){
   render();
   // Restore keyboard focus to the same command when still available.
   const next=[...content.querySelectorAll('button[data-city648-action]')].find(node=>node.dataset.city648Action===action&&node.dataset.city648Value===value&&!node.disabled);
   next?.focus({preventScroll:true});
  }
 });
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 dialog.addEventListener('close',close);
 dialog.addEventListener('keydown',event=>event.stopPropagation());
 try{render();doc.body.append(dialog);dialog.showModal();}
 catch{close();return unavailable;}
 return {ok:true};
}
