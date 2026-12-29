import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { act, compare, inspect, makeRun, restore, search } from '../js/game.mjs'
const read = (name) =>
  JSON.parse(readFileSync(new URL('../data/' + name + '.json', import.meta.url)))
const pool = read('pool'),
  deck = read('daily-v1'),
  day = '2026-12-28'
const run = () => makeRun(pool, deck, day)
const find = (name) => pool.find((i) => i.name === name)

test('Classic pool and Forgotten Hollow additions', () => {
  assert.equal(new Set(pool.map((i) => i.id)).size, pool.length)
  assert.ok(!pool.some((i) => /elemental wand/i.test(i.name)))
  assert.match(find("Lion's Fang").sources[0], /Sporewood/)
  assert.match(find('Dark Avenger').sources[0], /Duskmander/)
  assert.equal(pool.filter((i) => i.sources?.some((s) => s.includes('Torin'))).length, 30)
  assert.equal(search(pool, 'cromii')[0].name, 'Cromi')
})
test('unknown is never a match, level boundary is inclusive', () => {
  const i = { ...pool[0], sources: null, slots: null }
  assert.deepEqual(compare(i, i).slice(3), ['?', '?'])
  assert.equal(compare(i, { ...i, sources: [] })[4], '?')
  assert.equal(compare(i, { ...i, level: i.level + 5 })[0], '≈↑')
  assert.equal(compare(i, { ...i, level: i.level + 6 })[0], '↑')
})
test('win survives refresh and extra submission', () => {
  const s = run()
  act(s, s.rounds[0].target)
  const saved = restore(JSON.stringify(s), day)
  assert.ok(inspect(saved).won)
  assert.equal(act(saved, pool[0].id), false)
  assert.equal(inspect(saved).score, 1000)
  assert.ok(act(saved, 'next'))
  assert.equal(saved.index, 1)
})
test('schedule stays fixed and snapshot retains in-progress clues', () => {
  const s = run()
  const changed = [...pool].reverse().concat({ ...pool[0], id: 999999 })
  assert.deepEqual(
    makeRun(changed, deck, day).rounds.map((r) => r.target),
    s.rounds.map((r) => r.target),
  )
  act(s, pool.find((i) => i.id !== s.rounds[0].target).id)
  assert.deepEqual(restore(JSON.stringify(s), day), s)
  assert.equal(restore(JSON.stringify(s), '2026-12-29'), undefined)
  assert.throws(() => makeRun(pool.slice(0, 20), deck, day))
})
test('bad saves fail closed', () => {
  for (const raw of ['{', 'null', '[]', '{"version":0}']) assert.equal(restore(raw, day), undefined)
  const s = run()
  s.rounds[0].guesses = [0]
  assert.equal(restore(JSON.stringify(s), day), undefined)
})
test('hint balance, duplicates, loss and streak reset', () => {
  const s = run()
  assert.equal(act(s, 'hint'), false)
  act(s, s.rounds[0].target)
  act(s, 'next')
  assert.ok(act(s, 'hint'))
  assert.equal(act(s, 'hint'), false)
  act(s, s.rounds[1].target)
  assert.equal(inspect(s).score, 1850)
  act(s, 'next')
  for (const i of pool.filter((i) => i.id !== s.rounds[2].target).slice(0, 6)) {
    assert.ok(act(s, i.id))
    assert.equal(act(s, i.id), false)
  }
  assert.equal(inspect(s).streak, 0)
  assert.equal(inspect(s).score, 1850)
  assert.ok(inspect(s).done)
})
test('every scheduled answer stays deducible after guesses', () => {
  for (let d = 0; d < deck.length; d += 5) {
    const s = makeRun(pool, deck, new Date((86400000 * d) / 5).toISOString().slice(0, 10))
    for (const r of s.rounds) {
      act(
        s,
        r.board.find((id) => id !== r.target),
      )
      assert.ok(inspect(s).left.some((i) => i.id === r.target))
      act(s, r.target)
      act(s, 'next')
    }
    assert.equal(inspect(s).wins, 5)
  }
})
test('slots use the answer direction and distinguish zero from missing', () => {
  const item = (slots) => ({ ...pool[0], slots })
  assert.equal(compare(item(0), item(5))[3], '↑')
  assert.equal(compare(item(10), item(7))[3], '↓')
  assert.equal(compare(item(0), item(0))[3], '✓')
  assert.equal(compare(item(0), item(null))[3], '?')
  assert.equal(compare(item(undefined), item(7))[3], '?')
  assert.equal(find('Black Dragon Robe').slots, 10)
  assert.equal(find('Black Huntress Pants').slots, 7)
})
test('existing trade saves keep their answers, guesses and new slot values', () => {
  const s = run()
  act(s, s.rounds[0].target)
  const old = structuredClone(s)
  old.version = 1
  old.pool = old.pool.map(({ slots, ...item }) => ({ ...item, trade: null }))
  const migrated = restore(JSON.stringify(old), day, pool)
  assert.deepEqual(migrated.rounds, s.rounds)
  assert.deepEqual(migrated.pool, s.pool)
  assert.ok(inspect(migrated).won)
  migrated.pool[0].slots = -1
  assert.equal(restore(JSON.stringify(migrated), day, pool), undefined)
})

import { rotation } from '../js/game.mjs'
import { icon, symbol } from '../js/icons.mjs'

test('every catalog entry has a local icon and variants can differ', () => {
  for (const i of pool) {
    assert.ok(symbol(i), i.name)
    assert.match(icon(i), /gear-icon/)
  }
  assert.notEqual(icon(find('Moonlight Antennae')), icon(find('Moss Antennae')))
})
test('December equipment has unique keys and verified sources', () => {
  const patch = read('hearth')
  assert.equal(patch.length, 17)
  for (const i of patch) {
    const item = find(i.name)
    assert.equal(item.id, i.gid ?? -i.nia)
    assert.ok(item.sources.includes(i.source))
    assert.equal(item.slots, i.slots ?? (i.name === 'Firefly Earrings' ? 5 : 7))
  }
  assert.equal(find('Manhole Cover').job, 9)
  assert.equal(find('Kaiser').job, 1)
})
test('old daily boards stay fixed and the new schedule includes the patch', () => {
  const v2 = read('daily-v2')
  const before = '2026-12-29'
  const after = '2026-12-30'
  const original = pool.filter((i) => deck.includes(i.id))
  assert.deepEqual(
    makeRun(pool, rotation(before, deck, v2), before).rounds,
    makeRun(original, deck, before).rounds,
  )
  assert.deepEqual(new Set(v2), new Set(pool.map((i) => i.id)))
  const s = makeRun(pool, rotation(after, deck, v2), after)
  assert.deepEqual(
    s.rounds.map((r) => r.target),
    v2.slice(0, 5),
  )
  assert.ok(s.rounds.some((r) => !deck.includes(r.target)))
})
