// Exact reviewed reversible GM-only changes; previous strict comparisons remain enforced.
const patches={
  "src/main.js": [
    [
      "  const modal=topModal();modal.querySelector('[data-modal-primary]').onclick=closeTopModal;\n  modal.querySelectorAll('[data-frontier-story641]').forEach(button=>button.onclick=()=>{\n   if(!modal.isConnected||button.disabled||battle||!game?.preview634)return;\n   modal.remove();openStory641(button.dataset.frontierStory641);\n  });\n  modal.querySelector('[data-frontier-gear640]')",
      "  const modal=topModal();modal.querySelector('[data-modal-primary]').onclick=closeTopModal;\n  modal.querySelector('[data-frontier-gear640]')"
    ],
    [
      "  const entries641=storyEntries641(),read641=entries641.filter(e=>e.complete).length;\n  const story641='<section data-frontier-story-list641><h3>国境の記録 '+read641+'/3</h3>'+entries641.map(e=>'<p><button type=\"button\" class=\"primary\" data-frontier-story641=\"'+e.id+'\" style=\"width:100%\" '+(e.available?'':'disabled')+'>'+escapeAttribute(e.title)+'　'+(e.complete?'回想':e.available?'読む':'未解禁')+'</button></p>').join('')+(frontierStoryComplete641(save.state,run,storyOptions641)?'<p data-frontier-story-ready641>国境の記録を読了。門の奥は開発中です。</p>':'<p>入口・東西の見張り台・守備隊撃破後の順に記録を解禁します。</p>')+'</section>';\n  app.insertAdjacentHTML('beforeend',Modal('第3章・GM探索検証','<div class=\"chapter-two-help\"><h3>境界の荒野（仮）</h3><p>6区画を歩き、泉と検証用宝箱から貸出装備を受け取り、、要塞前広場の検証部隊に挑戦できます。第3章専用の地形と建物・旗などの装飾を試作しています。</p><p>編成画面の控えに第3章の貸出魔物3体を追加しています。勝利時、生存している通常成長の参加魔物に次Lv必要EXPの25%を訓練用に付与します。初勝利後は要塞前広場のこのヘルプから再戦できます。すべてGM内の仮調整で、終了時に破棄されます。</p>'+story641+gear640+training+'</div>','探索へ戻る'));",
      "  app.insertAdjacentHTML('beforeend',Modal('第3章・GM探索検証','<div class=\"chapter-two-help\"><h3>境界の荒野（仮）</h3><p>6区画を歩き、泉と検証用宝箱から貸出装備を受け取りし、要塞前広場の検証部隊に挑戦できます。第3章専用の地形と建物・旗などの装飾を試作しています。</p><p>編成画面の控えに第3章の貸出魔物3体を追加しています。勝利時、生存している通常成長の参加魔物に次Lv必要EXPの25%を訓練用に付与します。初勝利後は要塞前広場のこのヘルプから再戦できます。すべてGM内の仮調整で、終了時に破棄されます。</p>'+gear640+training+'</div>','探索へ戻る'));"
    ],
    [
      " const openStory641=id=>{\n  if(battle||campaignStoryPresenting||!game?.preview634||run!==chapterThreePreviewRun634)return false;\n  const entry=storyEntries641().find(e=>e.id===id),scene=entry?.available?frontierStoryScene641(id,CAMPAIGN_STORY_CHARACTERS):null;\n  if(!scene)return false;\n  const activeGame=game;\n  if(run.auto377)activeGame.chapterTwoToggleAuto();\n  activeGame.saveChapterTwo();activeGame.paused=true;campaignStoryPresenting=true;\n  app.insertAdjacentHTML('beforeend',Modal('第三章・国境の記録',campaignStoryPresentationBody(scene),'次の会話'));\n  const modal=topModal(),primary=modal.querySelector('[data-modal-primary]'),characters=orderedCampaignStoryCharacters(scene),lines=scene.dialogue;\n  let index=entry.complete?0:entry.index,closed=false;\n  modal.classList.add('campaign-story-modal','chapter-two-story-modal','frontier-story-modal641');modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');\n  const close=()=>{if(closed)return;closed=true;modal.remove();campaignStoryPresenting=false;if(game===activeGame){activeGame.paused=false;if(!battle&&screen==='chapterTwoField'&&run===chapterThreePreviewRun634)render();}};\n  const paint=()=>{\n   const line=lines[index],speaker=characters.find(c=>c.id===line.speakerId),box=modal.querySelector('[data-story-dialogue]');\n   box.className='campaign-story-dialogue';box.style.setProperty('--story-speaker-x',((characters.indexOf(speaker)+.5)*100/characters.length)+'%');\n   box.querySelector('[data-story-speaker-title]').textContent=speaker.title;box.querySelector('[data-story-speaker]').textContent=speaker.name;box.querySelector('[data-story-text]').textContent=line.text;\n   modal.querySelectorAll('[data-story-character-id]').forEach(n=>n.classList.toggle('is-speaking',n.dataset.storyCharacterId===line.speakerId));\n   modal.querySelector('[data-story-line-progress]').innerHTML=lines.map((_,n)=>'<i class=\"'+(n===index?'current':n<index?'passed':'')+'\"></i>').join('');\n   modal.dataset.frontierStoryLine641=String(index);primary.textContent=index===lines.length-1?'探索へ戻る':'次の会話';\n  };\n  const advance=()=>{\n   if(closed||!modal.isConnected||game!==activeGame||run!==chapterThreePreviewRun634||battle)return;\n   if(entry.complete){if(index===lines.length-1){close();return;}index++;paint();return;}\n   const result=advanceFrontierStory641(save.state,run,id,index,storyOptions641);\n   if(!result.ok){close();return;}if(result.complete){close();return;}index=result.index;paint();\n  };\n  modal._onDismiss=close;primary.onclick=advance;modal.addEventListener('keydown',e=>{if(e.target===modal&&['Enter',' ','ArrowRight'].includes(e.key)){e.preventDefault();advance();}});\n  paint();requestAnimationFrame(()=>primary.focus());return true;\n };\n const help=()=>{\n  const rematch=canFrontierRematch639",
      " const help=()=>{\n  const rematch=canFrontierRematch639"
    ],
    [
      " const run=chapterThreePreviewRun634,storyOptions641={boot:globalThis.__practiceBoot450};\n const storyEntries641=()=>frontierStoryEntries641(save.state,run,storyOptions641);\n const profile={...CHAPTER_THREE_PREVIEW_PROFILE634,run,objective:r=>{\n  const objective=CHAPTER_THREE_PREVIEW_PROFILE634.objective(r),next=storyEntries641().find(e=>e.available&&!e.complete);\n  return next&&(r.room===0||r.completed)?{...objective,title:'物語：'+next.title}:objective;\n }};",
      " const run=chapterThreePreviewRun634,profile={...CHAPTER_THREE_PREVIEW_PROFILE634,run};"
    ],
    [
      "import {frontierEquipmentStatus640,grantFrontierEquipment640} from './chapterThree/FrontierEquipment640.js';\nimport {frontierStoryEntries641,frontierStoryComplete641,frontierStoryScene641,advanceFrontierStory641} from './chapterThree/FrontierStory641.js';",
      "import {frontierEquipmentStatus640,grantFrontierEquipment640} from './chapterThree/FrontierEquipment640.js';"
    ]
  ],
  "src/chapterThree/ChapterThreeGate632.js": [
    [
      "GM限定訓練EXP・再戦・専用貸出装備・国境の物語3場面を検証できます。",
      "GM限定訓練EXP・再戦・専用貸出装備を検証できます。"
    ]
  ],
  "src/core/config.js": [
    [
      "APP_VERSION=\"3.1.320\"",
      "APP_VERSION=\"3.1.319\""
    ]
  ],
  "src/core/NoticeSystem.js": [
    [
      "export const NOTICE_DEFINITIONS=Object.freeze([\n {\n  id:\"build641-chapter-three-frontier-story\",\n  kind:\"update\",icon:\"📜\",label:\"アップデート\",publishedAt:\"2026-12-10\",requiresChapterThree:true,\n  title:\"第三章・国境の記録\",\n  body:\"GM模擬探索のヘルプに、第2章エンディングから続く国境の物語3場面を追加しました。\",\n  details:[\"入口・東西の見張り台・守備隊撃破後の順に解禁します\",\"会話の途中再開と読了後の回想に対応。専用背景3種を追加しました\",\"GM終了時に破棄。第1・2章の物語・保存・通常戦闘は変更しません。門の奥は開発中です\"]\n },\n",
      "export const NOTICE_DEFINITIONS=Object.freeze([\n"
    ]
  ]
};
export function undoFrontier641(path,source){for(const [after,before] of patches[path]??[]){if(source.split(after).length!==2)throw Error('Unexpected Build641 delta: '+path);source=source.replace(after,()=>before);}return source;}
