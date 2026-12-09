// Presentation state only. Replacing the equipment screen must not discard the
// reader's position; nothing here reads or writes the save or equipment values.
const renderedContexts625=new WeakMap();
const screenSelector625=".equipment-screen-v2";
const detailSelector625="details.equipped-slot-card[data-equipped-item],details.equipment-series-compact,details.series-detail";
const controlSelector625="button,input,select,summary";
const finite625=value=>Number.isFinite(Number(value))?Number(value):0;
const clamp625=(value,max)=>Math.max(0,Math.min(finite625(value),Math.max(0,finite625(max))));

function contextKey625(context){
 return JSON.stringify([context.targetId,context.slot,context.storage,context.sort,Boolean(context.home)]);
}
function detailKey625(detail){
 if(detail.hasAttribute("data-equipped-item"))return`item:${detail.getAttribute("data-equipped-item")}`;
 if(detail.matches(".equipment-series-compact"))return"series-summary";
 const name=detail.querySelector("summary b")?.textContent;
 return name?`series:${name}`:null;
}
function focusState625(root){
 const node=root.ownerDocument?.activeElement;
 if(!node||!root.contains(node)||!node.matches(controlSelector625))return null;
 if(node.id)return{id:node.id};
 const card=node.closest("[data-equipment-card-id]"),detail=node.closest(detailSelector625);
 const attributes=[...node.attributes].filter(attribute=>attribute.name.startsWith("data-")).map(({name,value})=>[name,value]);
 if(!attributes.length&&node.tagName!=="SUMMARY")return null;
 return{tag:node.tagName,cardId:card?.getAttribute("data-equipment-card-id")??null,detailKey:detail?detailKey625(detail):null,attributes};
}
function restoreFocus625(root,focus){
 if(!focus)return;
 let scope=root;
 if(focus.cardId)scope=[...root.querySelectorAll("[data-equipment-card-id]")].find(node=>node.getAttribute("data-equipment-card-id")===focus.cardId);
 else if(focus.detailKey)scope=[...root.querySelectorAll(detailSelector625)].find(node=>detailKey625(node)===focus.detailKey);
 if(!scope)return;
 const node=[...scope.querySelectorAll(controlSelector625)].find(candidate=>focus.id?candidate.id===focus.id:
  candidate.tagName===focus.tag&&focus.attributes.every(([name,value])=>candidate.getAttribute(name)===value));
 if(node&&!node.disabled&&!node.hidden)node.focus({preventScroll:true});
}
function cardState625(page){
 const cards=[...page.querySelectorAll("[data-equipment-card-id]")],top=page.getBoundingClientRect().top,height=page.clientHeight;
 const visible=[];let before=null,after=null;
 for(const card of cards){
  const rect=card.getBoundingClientRect(),anchor={id:card.getAttribute("data-equipment-card-id"),top:rect.top-top};
  if(rect.bottom<=top)before=anchor;
  else if(rect.top>=top+height)after??=anchor;
  else visible.push(anchor);
 }
 return{ids:cards.map(card=>card.getAttribute("data-equipment-card-id")),anchors:visible.length?[...visible,...(after?[after]:[]),...(before?[before]:[])]:[]};
}

export function captureEquipmentScroll625(app,context,{focusItemId=null}={}){
 const root=app.querySelector(screenSelector625),key=contextKey625(context);
 if(!root||focusItemId||renderedContexts625.get(root)!==key)return null;
 const page=root.querySelector(".equipment-page");if(!page)return null;
 const view=root.ownerDocument?.defaultView;
 return{key,top:page.scrollTop,left:page.scrollLeft,x:finite625(view?.scrollX),y:finite625(view?.scrollY),
  openDetails:[...root.querySelectorAll(detailSelector625)].filter(detail=>detail.open).map(detailKey625).filter(Boolean),
  focus:focusState625(root),...cardState625(page)};
}

export function restoreEquipmentScroll625(app,snapshot,context){
 const root=app.querySelector(screenSelector625);if(!root)return false;
 const key=contextKey625(context);renderedContexts625.set(root,key);
 if(!snapshot||snapshot.key!==key)return false;
 const page=root.querySelector(".equipment-page");if(!page)return false;
 const open=new Set(snapshot.openDetails);
 for(const detail of root.querySelectorAll(detailSelector625))if(open.has(detailKey625(detail)))detail.open=true;
 restoreFocus625(root,snapshot.focus);

 let top=snapshot.top;
 const cards=[...page.querySelectorAll("[data-equipment-card-id]")],byId=new Map(cards.map(card=>[card.getAttribute("data-equipment-card-id"),card]));
 const oldIds=new Set(snapshot.ids),survivingBefore=snapshot.ids.filter(id=>byId.has(id));
 const survivingAfter=cards.map(card=>card.getAttribute("data-equipment-card-id")).filter(id=>oldIds.has(id));
 // A favorite/strength change can move a card to the other end of the list.
 // Keep the pixel position in that case instead of following the moved card.
 if(survivingBefore.every((id,index)=>id===survivingAfter[index])){
  const anchor=snapshot.anchors.find(candidate=>byId.has(candidate.id));
  if(anchor){
   const rect=byId.get(anchor.id).getBoundingClientRect();
   const offset=Math.max(anchor.top,Math.min(0,1-(rect.bottom-rect.top)));
   top=page.scrollTop+rect.top-page.getBoundingClientRect().top-offset;
  }
 }
 page.scrollLeft=clamp625(snapshot.left,page.scrollWidth-page.clientWidth);
 page.scrollTop=clamp625(top,page.scrollHeight-page.clientHeight);
 const view=root.ownerDocument?.defaultView;
 if(view&&(view.scrollX!==snapshot.x||view.scrollY!==snapshot.y))view.scrollTo({left:snapshot.x,top:snapshot.y,behavior:"instant"});
 // Deliberately synchronous: no delayed callback can undo the next user scroll.
 return true;
}
