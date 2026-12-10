import {frontierPreviewAllowed638} from './FrontierAllies638.js';
import {EQUIPMENT_LIMIT} from '../services/EquipmentStorage.js';

// Original prototype items. These never enter the ordinary drop, summon,
// crafting or equipment base tables. The player receives them only in the
// isolated GM exploration realm, after opening its test chest.
const deepFreeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(deepFreeze);Object.freeze(value);}return value;};
const affix=(id,value)=>({id,value,quality:'good',locked:false});
const art=id=>'assets/ui/chapter-three/gear-'+id+'-640.svg?v=3.1.319-build640';
export const FRONTIER_EQUIPMENT640=deepFreeze([
 {id:'stone-shield',name:'境界石殻の盾',slot:'armor',subslot:'armorSupport',stats:{hp:18,def:6,mdef:3},affixes:[affix('damageReduction',5),affix('defPct',5)],visualAsset:art('stone-shield')},
 {id:'venom-ring',name:'蝕風毒晶の指輪',slot:'accessory',subslot:'accessoryFinger',stats:{mp:8,spd:2},affixes:[affix('statusChance',12),affix('dotDamage',8)],visualAsset:art('venom-ring')},
 {id:'lume-staff',name:'灯晶の導杖',slot:'weapon',subslot:'weaponRight',weaponType:'staff',stats:{matk:7,mp:4},affixes:[affix('healPower',10),affix('mpCostReduction',6)],visualAsset:art('lume-staff')}
]);
export function frontierEquipmentStatus640(state,run,{boot}={}){
 if(!frontierPreviewAllowed638(boot,state)||state===boot.state||!run?.chest||!Array.isArray(state?.equipment)||!Array.isArray(state?.monsters)||!Array.isArray(state?.party)||state.equipment===boot.state.equipment||state.monsters===boot.state.monsters||state.party===boot.state.party)return 'locked';
 if(run.equipmentLoan640===true)return 'claimed';
 const existing=state.equipment.filter(item=>item?.frontierEquipment640);
 if(existing.length)return 'conflict';
 if(state.equipment.length+FRONTIER_EQUIPMENT640.length>EQUIPMENT_LIMIT)return 'full';
 return 'ready';
}
export function grantFrontierEquipment640(state,run,{boot,createEquipment}={}){
 const status=frontierEquipmentStatus640(state,run,{boot});
 if(status!=='ready')return {ok:status==='claimed',reason:status,items:[]};
 if(typeof createEquipment!=='function')return {ok:false,reason:'invalid',items:[]};
 const members=state.party.slice(0,4).map(id=>state.monsters.find(m=>m?.id===id)).filter(Boolean);
 if(!members.length)return {ok:false,reason:'invalid',items:[]};
 // Use the weakest active member's level, capped for the provisional balance.
 // The existing level requirement and equipment growth still apply.
 const level=Math.max(1,Math.min(1000,...members.map(m=>Math.floor(Number(m.level)||1))));
 const pending=[];
 for(const d of FRONTIER_EQUIPMENT640){
  const item=createEquipment(d.slot,{rarity:'R',base:{name:d.name,stats:{...d.stats},weaponType:d.weaponType},weaponType:d.weaponType,ruleOverrides:{...(d.slot==='weapon'?{}:{preferredSubslot:d.subslot}),unsellable:true},affixes:structuredClone(d.affixes)});
  if(!item?.id||item.slot!==d.slot||item.name!==d.name||state.equipment.some(x=>x.id===item.id)||pending.some(x=>x.id===item.id))return {ok:false,reason:'invalid',items:[]};
  Object.assign(item,{level,frontierEquipment640:d.id,visualAsset:d.visualAsset,favorite:true,locked:true,equippedBy:null});
  pending.push(item);
 }
 state.equipment.push(...pending);
 run.equipmentLoan640=true;
 return {ok:true,reason:'granted',items:pending};
}
