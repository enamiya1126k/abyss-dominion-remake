import test from 'node:test';
import assert from 'node:assert/strict';
import {before,after,makeState} from './formation-fixture.mjs';

const count=(html,re)=>[...html.matchAll(re)].length;
const normalize=html=>html.replace(/>\s+</g,'><').trim();
function omitRequestedDisplays(html){
  return normalize(html
    .replace(/\s*<div class="party-mode-tabs"[\s\S]*?<\/div>/,'')
    .replace(/<details class="preparation-help415">[\s\S]*?<\/details><style>\.preparation-help415[\s\S]*?<\/style>/,''));
}

test('Only the obsolete title tab and spoiler-bearing preparation disclosure disappear',()=>{
  const old=before(makeState()),html=after(makeState());
  assert.match(old,/class="party-mode-tabs"/);
  assert.match(old,/class="preparation-help415"/);
  assert.doesNotMatch(html,/party-mode-tabs|preparation-help415|いつもの4体編成|部隊の備え|Lv\.3,000|Lv\.10,000/);
  assert.equal(normalize(html),omitRequestedDisplays(old));
  assert.match(html,/<h1>編成<\/h1>/);
  assert.match(html,/data-role-guide436/);
});

test('Four slots retain total power, 24 equipment controls, circles, actions, HUD and navigation',()=>{
  const state=makeState(),snapshot=structuredClone(state),html=after(state);
  assert.deepEqual(state,snapshot,'presentation change must not mutate the fixture state');
  assert.equal(count(html,/data-formation-member="/g),4);
  assert.equal(count(html,/data-formation-gear-open="/g),24);
  assert.equal(count(html,/data-formation-circle="/g),4);
  for(const action of ['skills','replace','remove'])assert.equal(count(html,new RegExp('data-formation-'+action+'="','g')),4);
  assert.match(html,/<strong>200703<\/strong>/);
  assert.match(html,/id="goldHud">4,028,366<\/b>/);
  assert.match(html,/id="crystalHud">417<\/b>/);
  assert.match(html,/id="backFormation"/);
  assert.equal(count(html,/data-ui-route="/g),6);
});

test('Empty, partial and full parties preserve editable and exploration read-only behavior',()=>{
  for(const size of [0,2,4])for(const origin of ['home','explore']){
    const options={origin},html=after(makeState(size),options);
    assert.equal(normalize(html),omitRequestedDisplays(before(makeState(size),options)),size+' / '+origin);
    assert.equal(count(html,/data-formation-index="/g),4);
    assert.equal(count(html,/formation-member formation-empty/g),4-size);
    if(origin==='explore'){
      assert.doesNotMatch(html,/data-formation-(?:add|remove|replace|skills)="/);
      assert.equal(count(html,/formation-member formation-empty" disabled/g),4-size);
      assert.equal(count(html,/class="formation-readonly-note"/g),size);
    }else assert.equal(count(html,/data-formation-add="/g),4-size);
  }
});

test('Real pair and long relic disclosure templates remain byte-identical below the removed explanation',()=>{
  for(const origin of ['home','explore']){
    const make=()=>makeState(4,{relics:true,pairs:true}),options={origin};
    const old=before(make(),options),html=after(make(),options);
    assert.equal(normalize(html),omitRequestedDisplays(old),origin);
    assert.equal(count(html,/class="relic394-loadout"/g),4);
    assert.equal(count(html,/<summary>第二章装備・魔法陣の組み合わせ<\/summary>/g),4);
    assert.equal(count(html,/data-twin-pair="fixture-pair"/g),1);
    assert.match(html,/連携可能/);
    assert.match(html,/class="relic394-ready"/);
    assert.match(html,/class="relic394-wait"/);
    assert.equal(count(html,/data-formation-circle="/g),4);
    assert.ok(html.length>30_000,'long details exercise real overflow content');
  }
});
