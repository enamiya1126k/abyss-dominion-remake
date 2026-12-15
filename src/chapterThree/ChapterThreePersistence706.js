// The authoritative Chapter III checkpoint projection. A future normal-mode
// entry must save this object with the same SaveService state transaction as
// currencies, inventory and owned monsters; do not use a second storage key.
// This build deliberately does not enable normal play or write a GM snapshot.
import {CHAPTER_THREE_SAVE_VERSION706,object706,require706,point706,validateBattleBasis706,initialBattleBasis706,bindBattleBasis706,withNormalChapterThreeDraft706,copyCityState711} from './ChapterThreeSaveCodec706.js';
import {chapterThreeUnlocked632,CHAPTER_THREE_PUBLIC_ENABLED706,CHAPTER_THREE_SAVE_KEY706} from './ChapterThreeGate632.js';
export {CHAPTER_THREE_PUBLIC_ENABLED706,CHAPTER_THREE_SAVE_KEY706};
import {createCityRun649,exportCapital706,restoreCapital706} from './CityWorld649.js';
import {exportCityGuardian706,restoreCityGuardian706,cityGuardianRecord681} from './CityGuardian681.js';
import {exportRegionalTrials706,restoreRegionalTrials706,regionalTrialRecord686} from './RegionalTrials686.js';
import {exportForest706,restoreForest706} from './CityRegion684.js';
import {exportHarbor706,restoreHarbor706} from './HarborRegion687.js';
import {exportMine706,restoreMine706} from './MineRegion688.js';
import {exportTrade706,restoreTrade706} from './TradeRegion689.js';
import {exportHistory706,restoreHistory706} from './HistoryRegion690.js';
import {exportRegionalMemory706,restoreRegionalMemory706} from './RegionalCityPolish697.js';
import {exportGuardianSummon706,restoreGuardianSummon706} from './GuardianSummon702.js';
import {exportProgressClaims706,restoreProgressClaims706} from './ChapterThreeProgress703.js';
import {exportRoyalCampaign706,restoreRoyalCampaign706} from './RoyalCampaign691.js';

const regions={filnea:[exportForest706,restoreForest706,'elvard','valgrow'],riveria:[exportHarbor706,restoreHarbor706,'nerevas','thalass'],granbel:[exportMine706,restoreMine706,'gradios','ferrogon'],mercadia:[exportTrade706,restoreTrade706,'velx','mercadia_mimic'],valdia:[exportHistory706,restoreHistory706,'alzeon','valdia_wraith']};
const regionIds=Object.keys(regions);

export function newChapterThreeCheckpoint706(state,deps){
 require706(chapterThreeUnlocked632(state),'Chapter II not complete');
 require706(!state.player?.inRun&&!state.activeBattle,'Finish the current expedition');
 return exportChapterThreeCheckpoint706(createCityRun649(),initialBattleBasis706(state,deps));
}
export function exportChapterThreeCheckpoint706(run,basis){
 require706(!run.world?.pastThreshold704,'GM-only Chapter IV is not a normal checkpoint');
 const data={
  version:CHAPTER_THREE_SAVE_VERSION706,basis:validateBattleBasis706(basis),position:{...run.position},
  capital:exportCapital706(run),guardian:exportCityGuardian706(run),trials:exportRegionalTrials706(run),
  regions:Object.fromEntries(regionIds.map(id=>[id,regions[id][0](run)])),
  memories:exportRegionalMemory706(run),summon:exportGuardianSummon706(run),progressClaims:exportProgressClaims706(run),royal:exportRoyalCampaign706(run)
 };
 // Never let a malformed projection escape into a persisted checkpoint.
 restoreChapterThreeCheckpoint706(data);return data;
}
export function restoreChapterThreeCheckpoint706(data){
 object706(data,['version','basis','position','capital','guardian','trials','regions','memories','summon','progressClaims','royal']);
 require706(data.version===CHAPTER_THREE_SAVE_VERSION706,'Unknown Chapter III save version');
 const basis=validateBattleBasis706(data.basis),run=restoreCapital706(createCityRun649(),data.capital);
 restoreCityGuardian706(run,data.guardian);restoreRegionalTrials706(run,data.trials);
 const unlocked=id=>id==='elvard'?cityGuardianRecord681(run).cleared:regionalTrialRecord686(run,id).cleared;
 require706(!cityGuardianRecord681(run).attempts||run.routeBriefings680.includes('forest_road'));
 const guardianRoute={nerevas:'harbor_road',gradios:'mine_road',velx:'trade_road',alzeon:'historic_road'};
 for(const [id,route] of Object.entries(guardianRoute))require706(!regionalTrialRecord686(run,id).attempts||run.routeBriefings680.includes(route));
 require706(!regionalTrialRecord686(run,'royal_marshal').attempts||run.defenseBriefed690);
 object706(data.regions,regionIds);const worlds={};let active=null;
 for(const id of regionIds){
  const [,restore,guardian,boss]=regions[id],rec=restore(run,data.regions[id]);
  require706(!regionalTrialRecord686(run,boss).attempts||unlocked(guardian)&&rec,'Regional boss without unlocked region');
  if(rec){worlds[id]=rec.world;if(rec.active){require706(active===null&&!run.interiorId,'Multiple active cities');active=rec;}}
 }
 if(active){run.world=active.activeWorld;run.room=active.room?1:0;}
 restoreRegionalMemory706(run,data.memories,worlds);
 restoreGuardianSummon706(run,data.summon);
 if(data.royal!==null)require706(run.defenseBriefed690,'Royal campaign without briefing');
 restoreRoyalCampaign706(run,data.royal);restoreProgressClaims706(run,data.progressClaims);
 if(run.exterior.royalAftermath700&&run.interiorId)run.world.royalAftermath700=true;
 run.position=point706(data.position,run.world);bindBattleBasis706(run,basis);
 // Restored runtime is newly allocated. No save/GM identity, combat ticket,
 // DOM, canvas, world arrays or live assets are included in the checkpoint.
 return {run,basis};
}
// Read-only validation entry for ordinary saves. Missing data is deliberately
// not initialized on migration, so a player who never starts chapter III
// receives no additional fields; damaged or future data must not silently reset.
export function readChapterThreeCheckpoint706(state){
 if(!Object.hasOwn(state,CHAPTER_THREE_SAVE_KEY706))return null;
 require706(chapterThreeUnlocked632(state),'Locked Chapter III save');
 return restoreChapterThreeCheckpoint706(state[CHAPTER_THREE_SAVE_KEY706]);
}

// Transaction boundary to be connected by the normal-mode controller. The
// caller must use the returned runtime after success. GM state and read-only
// tabs cannot enter. The mutation callback receives only a draft (including
// freshly decoded ledgers); on rejected mutation/save the original state and
// runtime are unchanged. It must be synchronous and must not perform I/O.
export function commitChapterThreeTransaction706(save,{mutate,initialize,boot}={}){
 const reject=reason=>({ok:false,reason});
 if(boot||globalThis.__practiceBoot450||!save?.coordination621?.ok||save.readOnlyReason621||typeof save.save!=='function'||typeof mutate!=='function')return reject('locked');
 const original=save.state;
 if(!chapterThreeUnlocked632(original)||original.player?.inRun||original.activeBattle)return reject('locked');
 let draft,run,basis,receipt;
 try{
  draft=copyCityState711(original);
  let decoded=readChapterThreeCheckpoint706(draft);
  if(!decoded){if(!initialize)return reject('missing');decoded=restoreChapterThreeCheckpoint706(newChapterThreeCheckpoint706(draft,initialize));}
  ({run,basis}=decoded);
  receipt=withNormalChapterThreeDraft706(draft,run,context=>mutate(draft,run,basis.map(row=>({...row})),context));
  if(!receipt||receipt.ok!==true||typeof receipt.then==='function')return reject('mutation');
  require706(chapterThreeUnlocked632(draft)&&!draft.activeBattle&&!draft.player.inRun);
  draft[CHAPTER_THREE_SAVE_KEY706]=exportChapterThreeCheckpoint706(run,basis);
 }catch{return reject('invalid');}
 if(save.state!==original||!save.coordination621.ok||save.readOnlyReason621)return reject('conflict');
 save.state=draft;
 try{if(save.save()===true)return {ok:true,run,basis,receipt};}
 catch{/* Was not confirmed; do not keep in-memory rewards. */}
 save.state=original;
 return reject('save');
}
