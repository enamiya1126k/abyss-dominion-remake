import {createGmCityFixtureBase653} from '../services/SaveService.js';
import {createMonster,calculatedStats} from '../models/Monster.js';
import {maxMp} from '../battle/SkillSystem.js';
import {nextCampaignStoryScene,acknowledgeCampaignStoryScene} from '../core/CampaignStorySystem.js?v=3.1.42-build362';
import {authorizeChapterThreeGm633,prepareChapterThreePreview633} from './ChapterThreeGm633.js';
import {openPracticeFrame450} from '../practice/PracticeFrame450.js';

export function createCityStandaloneFixture653(){
 const s=createGmCityFixtureBase653();
 s.player.currentFloor=1;s.player.maxFloor=100;s.player.inRun=false;s.activeBattle=null;
 s.monsters=Array.from({length:4},()=>createMonster('slime',{level:50}));s.party=s.monsters.map(m=>m.id);s.equipment=[];delete s.player.homePartySlots;
 Object.assign(s.settings,{explorePartyHudCollapsed:true,contextualGuide:{disabled:true},audioEnabled:false,autoBattle:false,battleSpeed:4});
 s.campaign100.finalUnlocked=true;s.campaign100.finalCompleted=true;
 s.chapterTwo376={introComplete:true,epilogueComplete:true,clears:1,serial:0,run:null,areaClears378:{0:1,1:1,2:1,3:1,4:1},runs378:{},endingComplete378:true,alliance380:{presentationAcknowledged396:true},dungeonHint377:false};
 s.primordial422={phase:'cleared',cleared:true,endingRead:true,introRead:true,completionSeen424:true,position:{x:10,y:19},dialogues:{}};
 for(let i=0;i<50;i++){const scene=nextCampaignStoryScene(s);if(!scene)break;acknowledgeCampaignStoryScene(s,scene.id);}
 return s;
}
export function bindCityStandalone653(doc=document,{authorize=authorizeChapterThreeGm633,launch=openPracticeFrame450}={}){
 const form=doc.querySelector('#gm-city-form'),input=doc.querySelector('#gm-city-code'),button=doc.querySelector('#gm-city-open'),status=doc.querySelector('#gm-city-status');
 let busy=false,opened=false;
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||opened)return;busy=true;button.disabled=true;
  const code=input.value;input.value='';status.textContent='GM認証中…';
  try{
   const grant=await authorize({code,serverUrl:'https://stumble-mountain-lego.ngrok-free.dev'});
   if(!grant.ok){status.textContent=grant.message;return;}
   const prepared=prepareChapterThreePreview633(createCityStandaloneFixture653(),{statsFor:calculatedStats,mpFor:maxMp});
   if(!prepared.ok){status.textContent=prepared.message;return;}
   opened=true;await launch({state:prepared.state,opponent:prepared.opponent,preview634:true,city649:true,onClose:()=>{opened=false;button.disabled=false;status.textContent='試遊を終了しました。試遊データは破棄されました。';}});
  }catch{opened=false;status.textContent='都市探索の起動に失敗しました。ページを再読み込みしてください。';}
  finally{busy=false;if(!opened)button.disabled=false;}
 });
 button.disabled=false;status.textContent='運営PCで設定したGMコードを入力してください。';
}
if(typeof document!=='undefined'&&document.querySelector('#gm-city-form'))bindCityStandalone653();
