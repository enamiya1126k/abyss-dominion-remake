import{ENDGAME_CHARACTERS}from"../../data/endgameCharacters.js?v=3.1.38-build358";
import{equipmentIconMeta}from"../../data/equipment.js?v=3.1.55-build375";

const EQUIPMENT_ART_ROOT="../../assets/ui/equipment";
// Chapter III reward artwork only. Resolve old saved SVG references without rewriting equipment or save data.
const CHAPTER3_REWARD_ART696=Object.freeze({
 "assets/chapter-three/filnea685/spear.svg": "assets/chapter-three/filnea685/spear.webp",
 "assets/chapter-three/filnea685/armor.svg": "assets/chapter-three/filnea685/armor.webp",
 "assets/chapter-three/guardians686/valgrow-amulet.svg": "assets/chapter-three/guardians686/valgrow-amulet.webp",
 "assets/chapter-three/riveria687/trident.svg": "assets/chapter-three/riveria687/trident.webp",
 "assets/chapter-three/riveria687/armor.svg": "assets/chapter-three/riveria687/armor.webp",
 "assets/chapter-three/riveria687/pearl.svg": "assets/chapter-three/riveria687/pearl.webp",
 "assets/chapter-three/granbel688/hammer.svg": "assets/chapter-three/granbel688/hammer.webp",
 "assets/chapter-three/granbel688/armor.svg": "assets/chapter-three/granbel688/armor.webp",
 "assets/chapter-three/granbel688/gear.svg": "assets/chapter-three/granbel688/gear.webp",
 "assets/chapter-three/mercadia689/staff.svg": "assets/chapter-three/mercadia689/staff.webp",
 "assets/chapter-three/mercadia689/mantle.svg": "assets/chapter-three/mercadia689/mantle.webp",
 "assets/chapter-three/mercadia689/seal.svg": "assets/chapter-three/mercadia689/seal.webp",
 "assets/chapter-three/valdia690/sword.svg": "assets/chapter-three/valdia690/sword.webp",
 "assets/chapter-three/valdia690/armor.svg": "assets/chapter-three/valdia690/armor.webp",
 "assets/chapter-three/valdia690/crown.svg": "assets/chapter-three/valdia690/crown.webp"
});
export function equipmentVisualAsset696(value){
 const raw=String(value??"").replace(/["'<>]/g,""),key=raw.startsWith("./")?raw.slice(2):raw;
 return Object.hasOwn(CHAPTER3_REWARD_ART696,key)?CHAPTER3_REWARD_ART696[key]:raw;
}

function safeToken(value){return String(value??"").replace(/[^a-zA-Z0-9_-]/g,"")}

/**
 * 装備名に対応するピクセルアトラスの1セルを描画する。
 * URL は app.css のカスタムプロパティとして使われるため、CSS からの相対パス。
 */
export function equipmentVisual(item,{className="",label=""}={}){
 // Public snapshots from older servers retain names but omit atlas metadata.
 if(item&&!item.iconAtlas&&!item.visualAsset){
  for(const owner of Object.values(ENDGAME_CHARACTERS)){
   const index=owner.gear?.findIndex(gear=>gear.name===item.name&&gear.slot===item.slot)??-1;
   if(index<0)continue;
   const row=Object.values(ENDGAME_CHARACTERS).filter(entry=>entry.faction===owner.faction).findIndex(entry=>entry.id===owner.id);
   item={...item,iconAtlas:`endgame-${owner.faction==='tenGod'?'ten':'abyss'}`,iconColumn:index,iconRow:row,iconIndex:index};break;
  }
 }
 if(item?.visualAsset){
  const source=equipmentVisualAsset696(item.visualAsset);
  return`<span class="equipment-pixel-art equipment-direct-art ${className}" role="img" aria-label="${label||item?.name||"装備"}"><img src="${source}" alt="" draggable="false"></span>`;
 }
 const meta=equipmentIconMeta(item),columns=Math.max(1,meta.columns),rows=Math.max(1,meta.rows),column=Math.min(columns-1,Math.max(0,meta.column)),row=Math.min(rows-1,Math.max(0,meta.row)),x=columns===1?0:column/(columns-1)*100,y=rows===1?0:row/(rows-1)*100,slot=safeToken(meta.slot)||"weapon",atlas=safeToken(meta.atlas)||slot;
 return`<span class="equipment-pixel-art slot-${slot} ${className}" role="img" aria-label="${label||item?.name||"装備"}" style="--equipment-atlas:url('${EQUIPMENT_ART_ROOT}/${atlas}-atlas.png');--equipment-atlas-width:${columns*100}%;--equipment-atlas-height:${rows*100}%;--equipment-x:${x}%;--equipment-y:${y}%"></span>`;
}
