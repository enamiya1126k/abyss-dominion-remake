import test from 'node:test';
import assert from 'node:assert/strict';
import {
 NOTICE_DEFINITIONS,SERVER_MAINTENANCE_NOTICE,DAILY_NOTICE_GIFT,
 activeNoticeDefinitions,unreadNoticeIds,noticeAttentionCount,
 markNoticeRead,markAllNoticesRead,setServerMaintenanceState,
 normalizeNoticeState,dailyNoticeGiftStatus,claimDailyNoticeGift,
 enqueueNoticeReward,pendingNoticeRewards,claimNoticeReward,
} from '../src/core/NoticeSystem.js';

const CURRENT='build631-ordinary-enemy-tactics';
const PREVIOUS=['build630-lightning-background','build629-hero-battle-header','build628-endgame-attempt-display'];
const PUBLISHED=[CURRENT,...PREVIOUS];
const GUIDES=['tutorial-guide','codex-guide'];
const ARCHIVED=[
 'v210-battle-presentation','v210-battle-balance','v250-magic-circles',
 'v250-slot-pickup','v250-new-monsters','v250-battle-renewal',
 'alpha-110-112','summon-rates','endgame-emergency','save-stability',
];
const state=()=>({player:{gold:7,crystals:11},inventory:{captureCrystals:3},notices:{readIds:[],rewardInbox:[]}});

test('old articles are retained in the catalog but absent from visible entries and unread badges',()=>{
 const save=state(),catalog=new Map(NOTICE_DEFINITIONS.map(entry=>[entry.id,entry]));
 for(const id of ARCHIVED){
  assert.ok(catalog.has(id),'Preserve historical article '+id);
  assert.equal(catalog.get(id).archived,true);
 }
 assert.equal(NOTICE_DEFINITIONS.filter(entry=>entry.archived===true).length,10);
 assert.deepEqual(activeNoticeDefinitions(save).map(entry=>entry.id),[...PUBLISHED,...GUIDES]);
 assert.deepEqual(unreadNoticeIds(save),[...PUBLISHED,...GUIDES]);
 assert.equal(NOTICE_DEFINITIONS[0].id,'build640-chapter-three-frontier-equipment','Newest update is first in the catalog');
 assert.equal(activeNoticeDefinitions(save)[0].id,CURRENT,'Newest eligible public update stays first');
 for(const [id,action] of [['tutorial-guide','tutorial'],['codex-guide','codex']]){
  assert.equal(activeNoticeDefinitions(save).find(entry=>entry.id===id).action,action);
 }
});

test('publication keeps historical read flags and does not mark archived unread articles as read',()=>{
 const save=state();save.notices.readIds=['v210-battle-presentation','historic-unknown','tutorial-guide'];
 activeNoticeDefinitions(save);
 assert.deepEqual(save.notices.readIds,['v210-battle-presentation','historic-unknown','tutorial-guide']);
 assert.deepEqual(unreadNoticeIds(save),[...PUBLISHED,'codex-guide']);
 markNoticeRead(save,'v250-magic-circles');
 assert.ok(!save.notices.readIds.includes('v250-magic-circles'));
 markNoticeRead(save,CURRENT);
 assert.deepEqual(unreadNoticeIds(save),[...PREVIOUS,'codex-guide']);
 markAllNoticesRead(save);
 assert.deepEqual(unreadNoticeIds(save),[]);
 assert.deepEqual(new Set(save.notices.readIds),new Set(['v210-battle-presentation','historic-unknown',...GUIDES,...PUBLISHED]));
});

test('attention count combines only current unread articles, daily gift and pending rewards',()=>{
 const save=state();
 for(const id of ['ranking-pending','codex-pending'])enqueueNoticeReward(save,{id,title:id,reward:{gold:2}});
 assert.equal(noticeAttentionCount(save),9,'6 current articles + daily gift + 2 pending rewards');
 assert.equal(claimDailyNoticeGift(save).ok,true);
 assert.equal(noticeAttentionCount(save),8);
 markNoticeRead(save,CURRENT);
 assert.equal(noticeAttentionCount(save),7);
 markAllNoticesRead(save);
 assert.equal(noticeAttentionCount(save),2);
 assert.equal(pendingNoticeRewards(save).length,2);
 assert.equal(save.player.gold,7,'Reading articles never grants inbox rewards');
 assert.equal(save.player.crystals,11+DAILY_NOTICE_GIFT.crystals);
 assert.equal(save.inventory.captureCrystals,3+DAILY_NOTICE_GIFT.captureCrystals);
});

test('current maintenance notice appears first only while active and becomes unread on a new outage',()=>{
 const save=state();markAllNoticesRead(save);
 assert.equal(activeNoticeDefinitions(save).some(entry=>entry.id===SERVER_MAINTENANCE_NOTICE.id),false);
 setServerMaintenanceState(save,true,{now:1_700_000_000_000});
 assert.equal(activeNoticeDefinitions(save)[0],SERVER_MAINTENANCE_NOTICE);
 assert.deepEqual(unreadNoticeIds(save),[SERVER_MAINTENANCE_NOTICE.id]);
 markNoticeRead(save,SERVER_MAINTENANCE_NOTICE.id);
 setServerMaintenanceState(save,true,{now:1_700_000_001_000});
 assert.deepEqual(unreadNoticeIds(save),[],'An ongoing outage does not repeatedly mark the notice unread');
 setServerMaintenanceState(save,false,{now:1_700_000_002_000});
 assert.deepEqual(activeNoticeDefinitions(save).map(entry=>entry.id),[...PUBLISHED,...GUIDES]);
 setServerMaintenanceState(save,true,{now:1_700_000_003_000});
 assert.deepEqual(unreadNoticeIds(save),[SERVER_MAINTENANCE_NOTICE.id]);
 assert.ok(activeNoticeDefinitions(save).every(entry=>!ARCHIVED.includes(entry.id)));
});

test('archiving does not reset or duplicate the daily gift and preserves the Tokyo midnight boundary',()=>{
 const save=state(),before='2026-12-08T14:59:59.000Z',after='2026-12-08T15:00:00.000Z';
 assert.equal(claimDailyNoticeGift(save,before).ok,true);
 const receipt={...save.notices.dailyGift};
 activeNoticeDefinitions(save);markAllNoticesRead(save);
 assert.equal(save.notices.dailyGift.claimedDayKey,receipt.claimedDayKey);
 assert.equal(save.notices.dailyGift.claimedAt,receipt.claimedAt);
 assert.equal(claimDailyNoticeGift(save,before).ok,false);
 assert.equal(dailyNoticeGiftStatus(save,after).available,true);
 assert.equal(save.player.crystals,11+DAILY_NOTICE_GIFT.crystals,'A new day is not an automatic payout');
 assert.equal(claimDailyNoticeGift(save,after).ok,true);
 assert.equal(claimDailyNoticeGift(save,after).ok,false);
 assert.equal(save.player.crystals,11+2*DAILY_NOTICE_GIFT.crystals);
 assert.equal(save.inventory.captureCrystals,3+2*DAILY_NOTICE_GIFT.captureCrystals);
});

test('old pending and claimed reward receipts survive archive visibility changes and cannot be paid twice',()=>{
 const save=state();
 enqueueNoticeReward(save,{id:'old-claimed',title:'旧受取済報酬',receivedAt:'2026-08-08T00:00:00.000Z',reward:{gold:50}});
 assert.equal(claimNoticeReward(save,'old-claimed',{now:1_700_000_000_000}).ok,true);
 enqueueNoticeReward(save,{id:'old-pending',title:'旧未受取報酬',receivedAt:'2026-08-08T00:00:00.000Z',reward:{gold:100}});
 const before=structuredClone(save.notices.rewardInbox),gold=save.player.gold;
 activeNoticeDefinitions(save);markAllNoticesRead(save);normalizeNoticeState(save);
 assert.deepEqual(save.notices.rewardInbox,before);
 assert.equal(save.player.gold,gold);
 assert.deepEqual(pendingNoticeRewards(save).map(entry=>entry.id),['old-pending']);
 assert.equal(claimNoticeReward(save,'old-pending',{now:1_700_000_001_000}).ok,true);
 assert.equal(claimNoticeReward(save,'old-pending',{now:1_700_000_002_000}).duplicate,true);
 assert.equal(claimNoticeReward(save,'old-claimed',{now:1_700_000_002_000}).duplicate,true);
 assert.equal(save.player.gold,gold+100);
 assert.equal(pendingNoticeRewards(save).length,0);
});

test('article cleanup never drops unclaimed reward overflow or changes the existing claimed-history limit',()=>{
 const save=state();
 save.notices.rewardInbox=[
  ...Array.from({length:201},(_,i)=>({id:'pending-'+i,title:'未受取',receivedAt:'2026-08-08T00:00:00.000Z',reward:{gold:1}})),
  ...Array.from({length:162},(_,i)=>({id:'claimed-'+i,title:'受取済',receivedAt:'2026-08-08T00:00:00.000Z',claimedAt:'2026-08-09T00:00:00.000Z',reward:{gold:1}})),
 ];
 activeNoticeDefinitions(save);
 assert.equal(pendingNoticeRewards(save).length,201);
 assert.equal(save.notices.rewardInbox.filter(entry=>entry.claimedAt).length,160);
 assert.equal(save.notices.rewardInbox.length,361);
 assert.equal(save.player.gold,7);
});
