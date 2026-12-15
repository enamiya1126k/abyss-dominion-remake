import test from 'node:test';
import assert from 'node:assert/strict';
import {createMonster,calculatedStats} from '../src/models/Monster.js';
import {allLearnedSkills,learnedSkills,maxMp} from '../src/battle/SkillSystem.js';
import {chapterReadiness703,guardianAdvice712} from '../src/chapterThree/ChapterThreeProgress703.js';
import {createCityRun649,cityRememberPosition649,cityInteract649} from '../src/chapterThree/CityWorld649.js';
import {openCityGuardian681} from '../src/chapterThree/CityField649.js';
import {regionalIncoming686,regionalBroken686,defenseSupport690} from '../src/chapterThree/RegionalTrials686.js';
import {createRoyalStage691} from '../src/chapterThree/RoyalCampaign691.js';

const deps={statsFor:calculatedStats,mpFor:maxMp,skillsFor:learnedSkills};
const member=(id,options={})=>createMonster(id,{level:300,skillLoadoutInitialized:true,...options});
const team=(...monsters)=>({monsters,party:monsters.map(m=>m.id),equipment:[]});

test('712: count 1 HP, basic attacks and equipped drains, excluding KO and duplicate sources',()=>{
 const bat=member('vampire_bat',{currentHp:1,attribute:'light'}),fallen=member('ember_slime',{currentHp:0});
 const drain=allLearnedSkills(bat).find(s=>s.type==='drain'&&s.element==='dark');
 assert.ok(drain);
 bat.equippedSkills=[drain.id,'extra','buff','random'];
 const extras=[{id:'extra',element:'dark',type:'multiAttack',power:2,hits:3},
  {id:'buff',element:'lightning',type:'buff',power:1},
  {id:'random',element:'fire',type:'attack',power:1,randomElement:true}];
 Object.defineProperty(bat,'_equipmentSkills',{value:extras});
 const s=team(bat,fallen),before=structuredClone(s),p=chapterReadiness703(s,deps);
 assert.ok(calculatedStats(bat).hp>200);
 assert.equal(p.alive,1);
 assert.ok(p.rows[0].alive);
 assert.deepEqual(p.coverage,{fire:0,lightning:0,light:1,dark:1});
 assert.match(guardianAdvice712('alzeon',p),/あと1体/);
 assert.deepEqual(s,before);
 bat.equippedSkills=[drain.id];
 assert.equal(chapterReadiness703(s,deps).coverage.dark,1);
 bat.equippedSkills=[];
 assert.equal(chapterReadiness703(s,deps).coverage.dark,0);
});

test('712: Velx needs two participants, including weapon-based magic, and steel counts each ally once',()=>{
 const fighter=member('orc',{attribute:'fire',currentHp:700}),ally=member('orc',{currentHp:0});
 const s=team(fighter,ally);
 fighter.equipment.weaponRight='book';
 s.equipment.push({id:'book',weaponType:'book'});
 Object.defineProperty(fighter,'_equipmentSkills',{value:[{id:'spark',type:'attack',damageClass:'physical',power:1,element:'thunder'}]});
 fighter.equippedSkills=['spark'];
 const solo=chapterReadiness703(s,deps);
 assert.deepEqual(solo.counters,{physical:1,magic:1,mixed:false,steel:1});
 assert.match(guardianAdvice712('velx',solo),/2体/);
 assert.match(guardianAdvice712('elvard',solo),/計3回/);
 assert.match(guardianAdvice712('nerevas',solo),/計3回/);
 assert.match(guardianAdvice712('gradios',solo),/1層/);
 assert.equal(guardianAdvice712('valdia_wraith',solo),'');
 ally.currentHp=1;
 const pair=chapterReadiness703(s,deps);
 assert.equal(pair.counters.mixed,true);
 assert.match(guardianAdvice712('velx',pair),/別々の仲間/);
 fighter.equippedSkills=[];
 assert.equal(chapterReadiness703(s,deps).counters.physical,1);
 fighter.equipment.weaponRight=null;
 assert.equal(chapterReadiness703(s,deps).counters.magic,0);
});

// Use the real contact checks and panel builder with a detached text-only DOM.
function panelFor(contact,guardianId){
 const state={...team(member('bat',{currentHp:1}),member('orc',{currentHp:300})),
  player:{},inventory:{},chapterTwo376:{areaClears378:{4:1}},primordial422:{cleared:true,endingRead:true}};
 const boot={state:structuredClone(state),city649:true,preview634:true};
 const run=createCityRun649(),target=run.world.objects.find(o=>o.id===contact);
 assert.ok(cityRememberPosition649(run,target));
 assert.ok(cityInteract649(run,target).ok);
 const node=()=>({dataset:{},style:{},children:[],setAttribute(){},addEventListener(){},append(...items){this.children.push(...items);}});
 const stage=Object.assign(node(),{closest:node,ownerDocument:{createElement:node,addEventListener(){}}});
 const g={city649:true,running:true,canvas:{closest:()=>stage}};
 assert.ok(openCityGuardian681(g,{state,run,boot,guardianId,...deps}));
 const text=n=>[n.textContent,...n.children.map(text)].join(' ');
 const section=key=>text(stage.children[0].children.find(n=>Object.hasOwn(n.dataset,key)));
 return {section,run};
}

test('712: advice is specific to the encountered guardian and the royal panel applies support to every wave',()=>{
 const north=panelFor('gate:historic_road','alzeon').section('guardianAdvice712');
 assert.match(north,/あと1体/);
 assert.doesNotMatch(north,/国王|闇属性の街|旧世界/);
 const {section,run}=panelFor('defense:royal_marshal','royal_marshal');
 const aid=defenseSupport690(run),display=section('defenseSupport690');
 assert.match(display,/前哨戦・全5部隊・国王/);
 for(const rate of [aid.hpRate,aid.attackRate,aid.defenseRate])assert.ok(display.includes('−'+Math.round((1-rate)*100)+'%'));
 const king=section('royalReadiness703');
 assert.match(king,/闇 1体・光 0体/);
 assert.match(king,/奇数ターンは闇、偶数ターンは光.*異なる2体.*25%以下/);
 const base={hp:1000,partyHp:4000,atk:100,matk:100,def:100,mdef:100,spd:80,mp:240,level:300};
 for(let stage=1;stage<=6;stage++){
  const helped=createRoyalStage691(stage,base,aid),alone=createRoyalStage691(stage,base,{hpRate:1,attackRate:1,defenseRate:1});
  for(const [i,m] of helped.party.entries())for(const key of ['hp','atk','matk','def','mdef'])assert.ok(m.duel.stats[key]<alone.party[i].duel.stats[key]);
 }
});

test('712: king advice matches the live per-turn, per-source break rules and final phase',()=>{
 const ticket={guardianId:'royal_king'},e={id:'king',cityGuardian681:'royal_king',hp:10000,maxHp:10000};
 const party=[member('bat',{currentHp:1}),member('bat',{currentHp:1})];
 const b={specialBattleType:'practice450',royalCampaignTicket691:ticket,cityGuardianTicket681:ticket,enemies:[e],party,turn:1};
 const hit=(i,element)=>regionalIncoming686(b,e,100,{sourceId:party[i].id,element,damageClass:'physical'});
 hit(0,'dark');hit(0,'dark');hit(1,'light');assert.equal(regionalBroken686(b,e),false);
 b.turn=2;hit(1,'light');hit(0,'dark');assert.equal(regionalBroken686(b,e),false);
 hit(0,'light');assert.ok(regionalBroken686(b,e));
 b.turn=4;e.hp=2500;hit(0,'earth');hit(1,'fire');assert.ok(regionalBroken686(b,e));
});
