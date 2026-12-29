export const sizes = [12, 20, 32, 48, 64]
export const classes = (mask) =>
  ['Warrior', 'Magician', 'Bowman', 'Thief'].filter((_, i) => mask & (1 << i)).join(' / ') ||
  'All classes'
export const normalize = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++)
      next.push(Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])))
    row = next
  }
  return row[b.length]
}

export function search(items, text) {
  const q = normalize(text)
  function rank(i) {
    const n = normalize(i.name)
    if (n === q) return -3
    if (n.startsWith(q)) return -2
    if (n.includes(q)) return -1
    if (normalize(i.category + classes(i.job)).includes(q)) return 0
    return Math.min(distance(q, n), ...i.name.split(' ').map((w) => distance(q, normalize(w)))) + 1
  }
  return items
    .map((i) => [rank(i), i])
    .sort(([a, x], [b, y]) => a - b || x.name.localeCompare(y.name))
    .map((r) => r[1])
}

function sourceMatch(a, b) {
  if (!a?.length || !b?.length) return '?'
  if (a.some((x) => b.includes(x))) return '✓'
  return a.some((x) => b.some((y) => x.split(':')[0] === y.split(':')[0])) ? '≈' : '×'
}
export function sourceFeedback(sources, target) {
  if (!sources?.length) return [{ label: 'Unknown', mark: '?', tone: 'unknown' }]
  return sources.map((label) => {
    const mark = sourceMatch([label], target)
    const tone = label.startsWith('Craft: ')
      ? 'craft'
      : mark === '✓'
        ? 'yes'
        : mark === '≈'
          ? 'near'
          : mark === '?'
            ? 'unknown'
            : 'miss'
    return { label, mark, tone }
  })
}
function signature(item, target, marks) {
  const details = sourceFeedback(item.sources, target.sources)
  return marks.join() + details.map((entry) => entry.mark).join('')
}
export function compare(g, t) {
  const d = t.level - g.level
  return [
    d === 0 ? '✓' : (Math.abs(d) <= 5 ? '≈' : '') + (d > 0 ? '↑' : '↓'),
    g.job === t.job ? '✓' : !g.job || !t.job || g.job & t.job ? '≈' : '×',
    g.category === t.category ? '✓' : g.group === t.group ? '≈' : '×',
    g.slots == null || t.slots == null
      ? '?'
      : g.slots === t.slots
        ? '✓'
        : g.slots < t.slots
          ? '↑'
          : '↓',
    sourceMatch(g.sources, t.sources),
  ]
}

export function rotation(day, original, hearth) {
  const start = '2026-12-30'
  if (day === 'practice' || day < start) return original
  const shift = (Math.floor(Date.parse(start) / 86400000) * 5) % hearth.length
  return [...hearth.slice(-shift), ...hearth.slice(0, -shift)]
}

export function makeRun(pool, deck, day) {
  const ids = pool.map((i) => i.id)
  const valid = new Set(ids)
  if (
    valid.size < 68 ||
    valid.size !== ids.length ||
    deck.length < 5 ||
    new Set(deck).size !== deck.length ||
    deck.some((id) => !valid.has(id))
  )
    throw Error('Invalid pool or schedule')
  const daily = day !== 'practice'
  const offset = daily ? Math.floor(Date.parse(day) / 86400000) * 5 : 0
  const targets = daily ? sizes.map((_, i) => deck[(offset + i) % deck.length]) : []
  let seed = daily ? offset : Math.floor(Math.random() * 4294967296)
  function pick(list) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return list.splice(Math.floor((seed / 4294967296) * list.length), 1)[0]
  }
  const rounds = sizes.map((size, r) => {
    const bag = (daily && deck.length >= 69 ? deck : ids)
      .filter((id) => !targets.includes(id))
      .sort((a, b) => a - b)
    if (!daily) targets.push(pick(bag))
    const board = [targets[r]]
    while (board.length < size) board.push(pick(bag))
    return { target: targets[r], board: board.sort((a, b) => a - b), guesses: [], hint: false }
  })
  return { version: 3, day, pool, rounds, index: 0 }
}

export function inspect(run) {
  const byId = new Map(run.pool.map((i) => [i.id, i]))
  let coins = run.credit ?? 0,
    score = 0,
    streak = 0,
    wins = 0
  const rounds = run.rounds.map((r) => {
    const answer = byId.get(r.target)
    const rows = r.guesses.map((id) => ({
      item: byId.get(id),
      marks: compare(byId.get(id), answer),
    }))
    const won = r.guesses.at(-1) === r.target
    const done = won || rows.length === 6
    const found = new Set()
    let left = r.board.map((id) => byId.get(id))
    // Keep the exact deduction set separate from the player's level-filtered bag.
    let bag = left
    let hintText = ''
    for (const [index, row] of rows.entries()) {
      const direction = Math.sign(answer.level - row.item.level)
      bag = bag.filter((i) => i.id !== row.item.id && Math.sign(i.level - row.item.level) === direction)
      if (r.hintAt === index + 1) {
        if (bag.length < 6 || row.item.id === r.target) throw Error('Invalid hint')
        const sorted = bag.slice().sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : a.id - b.id)
        const mid = Math.floor(sorted.length / 2)
        const first = sorted.indexOf(answer) < mid
        bag = first ? sorted.slice(0, mid) : sorted.slice(mid)
        hintText = first ? 'First half of the bag (A–Z)' : 'Second half of the bag (A–Z)'
      }
      row.earned = 0
      row.marks.forEach((m, k) => {
        if (/[✓≈]/.test(m) && !found.has(k)) {
          found.add(k)
          coins++
          row.earned++
        }
      })
      const clues = signature(row.item, answer, row.marks)
      left = left.filter(
        (i) => i.id !== row.item.id && signature(row.item, i, compare(row.item, i)) === clues,
      )
    }
    if (r.hint) {
      coins -= 3
      if (!r.hintAt) {
        // Old saves paid for a letter. Keep it working until the round ends.
        bag = bag.filter((i) => i.name[0] === answer.name[0])
        hintText = 'First letter: ' + answer.name[0]
      }
      left = left.filter((i) => bag.includes(i))
    }
    if (won) wins++
    if (done) streak = won ? streak + 1 : 0
    const points = won ? 1100 - 100 * rows.length - (r.hint ? 150 : 0) : 0
    score += points
    return { answer, rows, won, done, left, bag, hintText, points, coins }
  })
  return { coins, score, streak, wins, rounds, ...rounds[run.index] }
}

export function act(run, action) {
  const r = run.rounds[run.index],
    state = inspect(run)
  if (state.done) {
    if (action !== 'next' || run.index === 4) return false
    run.index++
  } else if (action === 'hint') {
    if (state.coins < 3 || r.hint || !r.guesses.length || state.bag.length < 6) return false
    r.hintAt = r.guesses.length
    r.hint = true
  } else {
    if (!run.pool.some((i) => i.id === action) || r.guesses.includes(action)) return false
    r.guesses.push(action)
  }
  return true
}

// Replay the recorded moves so scores and completed rounds always agree.
export function restore(raw, day, catalog = []) {
  try {
    const s = JSON.parse(raw)
    // Preserve existing boards and guesses during catalog migrations.
    const migrating = s.version === 1 || s.version === 2
    if (s.version === 1) {
      const slots = new Map(catalog.map((i) => [i.id, i.slots]))
      if (!slots.size) return
      for (const i of s.pool) {
        i.slots = slots.get(i.id) ?? null
        delete i.trade
      }
      s.version = 2
    }
    if (s.version === 2) {
      const current = new Map(catalog.map((i) => [i.id, i]))
      if (!current.size) return
      for (const item of s.pool) {
        if (current.has(item.id)) item.sources = current.get(item.id).sources
      }
      s.version = 3
    }
    if (
      s.version !== 3 ||
      s.day !== day ||
      !Number.isInteger(s.index) ||
      s.index < 0 ||
      s.index > 4 ||
      s.rounds.length !== 5 ||
      !Array.isArray(s.pool) ||
      s.pool.length < 68
    )
      return
    const ids = new Set()
    for (const i of s.pool) {
      if (
        !Number.isSafeInteger(i.id) ||
        ids.has(i.id) ||
        !Number.isInteger(i.job) ||
        !Number.isInteger(i.level) ||
        ![i.name, i.category, i.group].every((x) => typeof x === 'string' && x.length) ||
        !(i.slots === null || (Number.isSafeInteger(i.slots) && i.slots >= 0)) ||
        !(
          i.sources === null ||
          (Array.isArray(i.sources) && i.sources.every((x) => typeof x === 'string'))
        )
      )
        return
      ids.add(i.id)
    }
    for (const [n, r] of s.rounds.entries()) {
      if (
        !Array.isArray(r.board) ||
        r.board.length !== sizes[n] ||
        new Set(r.board).size !== sizes[n] ||
        !r.board.includes(r.target) ||
        !r.board.every((id) => ids.has(id)) ||
        !Array.isArray(r.guesses) ||
        new Set(r.guesses).size !== r.guesses.length ||
        r.guesses.length > 6 ||
        r.guesses.some(
          (id, j) => !ids.has(id) || (id === r.target && j !== r.guesses.length - 1),
        ) ||
        typeof r.hint !== 'boolean' ||
        (r.hintAt !== undefined && (!r.hint || !Number.isInteger(r.hintAt) ||
          r.hintAt < 1 || r.hintAt > 5 || r.hintAt > r.guesses.length)) ||
        (n > s.index && (r.guesses.length || r.hint))
      )
        return
    }
    if (new Set(s.rounds.map((r) => r.target)).size !== 5) return
    // Honor hints already bought with previous clue rules.
    if (migrating) {
      delete s.credit
      s.credit = Math.max(0, ...inspect(s).rounds.map((r) => -r.coins))
    }
    if (s.credit !== undefined && (!Number.isInteger(s.credit) || s.credit < 0 || s.credit > 10))
      return
    const states = inspect(s).rounds
    if (states.some((r, n) => r.coins < 0 || (n < s.index && !r.done))) return
    return s
  } catch {
    return
  }
}

export function shareCard(day, { rounds, score, wins }) {
  const title = day === 'practice' ? 'Endless' : day
  const lines = rounds.map(({ rows, won, hintText }) => {
    const tiles = rows.map(({ marks }, index) => {
      if (index === rows.length - 1) return won ? '🟩' : '🟥'
      return marks.some((m) => /[✓≈]/.test(m)) ? '🟨' : '⬛'
    })
    return tiles.join('') + '⬜'.repeat(6 - tiles.length) + (hintText ? ' 💡' : '')
  })
  return [
    '🍁 MapleGuessr · ' + title,
    wins + '/5 found · ' + score.toLocaleString('en-US') + ' pts',
    ...lines,
    'https://mmscrub.github.io/MapleGuessr/',
  ].join('\n')
}
