import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createPlayerNamePromptSession628,
  validatePromptPlayerName628,
} from '../src/ui/components/PlayerNamePrompt628.js';

test('only the default name is eligible and dismissal lasts for the page lifetime', () => {
  const session = createPlayerNamePromptSession628();
  assert.equal(session.shouldShow('えなみ'), false);
  assert.equal(session.shouldShow('冒険者'), true);
  assert.equal(session.shouldShow('　冒険者　'), true);
  assert.equal(session.shouldShow(''), true);
  assert.equal(session.shouldShow('冒険者えなみ'), false);
  session.finish();
  session.finish();
  assert.equal(session.shouldShow('冒険者'), false);
  assert.equal(session.shouldShow(''), false);
  assert.equal(createPlayerNamePromptSession628().shouldShow('冒険者'), true);
});

test('prompt validation respects existing normalization and does not accept the default name', () => {
  for (const value of ['', '　 ', '\u0000\u202e', '冒険者', '　冒険者\u2066']) {
    assert.equal(validatePromptPlayerName628(value).ok, false, JSON.stringify(value));
  }
  assert.deepEqual(validatePromptPlayerName628('　ＥＮＡＭＩ\u202e　'), {ok:true, name:'ENAMI'});
  assert.deepEqual(validatePromptPlayerName628('冒険者えなみ'), {ok:true, name:'冒険者えなみ'});
});

test('prompt validation shares the stored name UTF-16 limit, including astral characters', () => {
  assert.equal(validatePromptPlayerName628('あ'.repeat(16)).ok, true);
  assert.equal(validatePromptPlayerName628('あ'.repeat(17)).ok, false);
  assert.equal(validatePromptPlayerName628('🐉'.repeat(8)).ok, true);
  assert.equal(validatePromptPlayerName628('🐉'.repeat(8)+'あ').ok, false);
});
