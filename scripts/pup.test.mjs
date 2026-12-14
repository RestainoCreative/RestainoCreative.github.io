import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dogState, careForDog } from '../pup.mjs';

const hour = 3600000;
test('each kind of care contributes to one crown and extra treats never overflow', () => {
  let state = dogState(null, 0);
  assert.deepEqual(
    Object.values(state).map((s) => s.hearts),
    [1, 1, 1]
  );
  for (const action of ['treat', 'bath', 'pet', 'pet', 'treat', 'treat']) {
    const next = careForDog(state, action, 0);
    assert.equal(next.crowned, false);
    state = next.state;
  }
  const award = careForDog(state, 'bath', 0);
  assert.ok(award.earned && award.crowned);
  const again = careForDog(award.state, 'treat', hour);
  assert.ok(again.crowned && !again.earned);
  assert.equal(again.state.treat.hearts, 3);
});

test('offline time lowers each meter independently and never makes a heart count negative', () => {
  const state = careForDog(null, 'bath', 0).state;
  const after = careForDog(JSON.parse(JSON.stringify(state)), 'pet', 5 * hour).state;
  assert.equal(after.treat.hearts, 0);
  assert.equal(after.pet.hearts, 2);
  assert.equal(after.bath.hearts, 2);
  assert.equal(dogState(after, 12 * hour).bath.hearts, 1);
  assert.deepEqual(
    Object.values(dogState(after, 2000 * hour)).map((s) => s.hearts),
    [0, 0, 0]
  );
});

test('bad saved data or a changed clock cannot lock the game', () => {
  const broken = { treat: { hearts: 80, at: 1 }, pet: { hearts: 2, at: 150 }, bath: {} };
  assert.deepEqual(dogState(broken, 10), dogState(null, 10));
});
