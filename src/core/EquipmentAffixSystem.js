import{aggregateAffixes}from"../data/equipmentAffixes.js?v=3.1.55-build375";
import{signatureEquipmentOwnerId,signatureEquipmentMatchesMonster}from"./SignatureWeaponSystem.js";
export function equipmentAffixesWithSeries(items,seriesEffects,monster=null){
 const result=aggregateAffixes(items);
 // An authored magic slot overrides the generic slot on that item alone.
 // Preserve the legacy aggregate fallback when no such slot is equipped,
 // including the older fixed authorities which supply their own magic stat.
 const magicAtk=result.matkPct,magicDef=result.mdefPct;
 const appliedAuthorities=new Set();
 for(const item of items??[]){
  if(monster&&signatureEquipmentOwnerId(item)&&!signatureEquipmentMatchesMonster(item,monster))continue;
  // Two different weapon instances may share one authored authority. Their
  // normal stats/affixes both count, but the named fixed authority only fires
  // once so equipping a duplicate in both hands cannot double it.
  const authorityId=item?.floorBossWeaponEffectId??item?.signatureWeaponEffectId??item?.chapterTwoRelic394??null;
  if(authorityId&&appliedAuthorities.has(authorityId))continue;
  if(authorityId)appliedAuthorities.add(authorityId);
  for(const[key,value]of Object.entries(item.fixedEffects??{})){const amount=Number(value);if(Number.isFinite(amount))result[key]=(result[key]??0)+amount}
 }
 function retainGeneric(magic,stat,original){
  if(original==null||result[magic]!==original||!result[stat])return;
  let fallback=result[stat];
  for(const item of items){
   if(item.affixes.some(a=>a.id===magic)){
    for(const a of item.affixes)if(a.id===stat)fallback-=Number(a.value??0);
   }
  }
  result[magic]+=fallback;
 }
 retainGeneric("matkPct","atkPct",magicAtk);
 retainGeneric("mdefPct","defPct",magicDef);
 const addRate=(target,key=target)=>{
  const rate=Number(seriesEffects[key])||0;
  if(rate)result[target]=(result[target]??0)+rate*100;
 };
 for(const key of["fireDamage","healPower","guardPower","dropRate","critDamage","skillPower","freeSkillChance","chainChance","burnChance","execution"])addRate(key);
 addRate("captureRate","capture");
 addRate("regen","hpRegen");
 addRate("mpPct","mp");
 addRate("fireRes");
 addRate("statusResistance","statusRes");
 const mpCost=Number(seriesEffects.mpCost)||0;
 if(mpCost<0)result.mpCostReduction=(result.mpCostReduction??0)+Math.abs(mpCost)*100;
 return result;
}
