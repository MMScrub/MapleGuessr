import { icon } from './icons.mjs?v=card1'
import {
  rotation,
  shareCard,
  sourceFeedback,
  act,
  classes,
  inspect,
  makeRun,
  normalize,
  restore,
  search,
} from './game.mjs?v=card1'

document.addEventListener(
  'error',
  (event) => {
    const el = event.target
    if (el instanceof HTMLImageElement && el.matches('.gear-icon')) el.remove()
  },
  true,
)
const $ = (id) => document.getElementById(id)
const esc = (value) =>
  String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const labels = ['Equip level', 'Class', 'Category', 'Upgrade slots', 'Dropped by / source']
const date = () => new Date().toISOString().slice(0, 10)
function storage(key, value) {
  try {
    if (value === undefined) return localStorage.getItem('exp1.' + key)
    localStorage.setItem('exp1.' + key, value)
  } catch {
    $('warning').textContent = 'Storage unavailable. Keep this tab open to play.'
  }
}
let pool,
  deck,
  hearth,
  run,
  mode,
  state,
  options = [],
  active = 0,
  openBag = true
const input = $('query')
const list = $('list')
const fields = (i) => [
  i.level,
  classes(i.job),
  i.category,
  i.slots ?? 'Unknown',
  i.sources?.join(' · ') || 'Unknown',
]
function start(which, fresh = false) {
  mode = which
  const day = mode === 'daily' ? date() : 'practice'
  run =
    (!fresh && restore(storage(mode), day, pool)) || makeRun(pool, rotation(day, deck, hearth), day)
  // Allow new guesses without changing an existing board or its saved clues.
  const savedIds = new Set(run.pool.map((i) => i.id))
  run.pool = run.pool.concat(pool.filter((i) => !savedIds.has(i.id)))
  openBag = true
  storage('mode', mode)
  draw()
}
function closeList() {
  list.hidden = true
  input.setAttribute('aria-expanded', 'false')
  input.removeAttribute('aria-activedescendant')
}
function select(index) {
  active = (index + options.length) % options.length
  Array.from(list.children).forEach((el, k) => el.setAttribute('aria-selected', k === active))
  input.setAttribute('aria-activedescendant', 'opt' + active)
  list.children[active]?.scrollIntoView({ block: 'nearest' })
}
function suggest() {
  $('message').textContent = ''
  if (!input.value.trim()) return closeList()
  options = search(run.pool, input.value).slice(0, 8)
  list.innerHTML = options
    .map(
      (i, k) =>
        `<div role="option" id="opt${k}" data-option="${k}">${icon(i)}<span><b>${esc(i.name)}</b> <small>Lv ${i.level} · ${esc(i.category)}</small></span></div>`,
    )
    .join('')
  list.hidden = false
  input.setAttribute('aria-expanded', 'true')
  select(0)
}
input.oninput = suggest
input.onkeydown = (e) => {
  if (e.key === 'Escape') closeList()
  if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
    e.preventDefault()
    if (list.hidden) suggest()
    else select(active + (e.key === 'ArrowDown' ? 1 : -1))
  }
}
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('#guess')) closeList()
})
list.onclick = (e) => {
  const option = e.target.closest('[data-option]')
  if (option) fill(options[option.dataset.option])
}
function fill(i) {
  input.value = i.name
  closeList()
  input.focus()
  $('message').textContent = 'Press Enter or Guess to submit.'
}
$('guess').onsubmit = (e) => {
  e.preventDefault()
  if (!run || state.done) return
  let i = list.hidden
    ? run.pool.find((x) => normalize(x.name) === normalize(input.value))
    : options[active]
  if (!i) {
    suggest()
    $('message').textContent = 'Choose a match or pick from the bag.'
    return
  }
  if (!act(run, i.id)) {
    closeList()
    $('message').textContent = 'Already guessed. Try another item.'
    return
  }
  const previous = state.bag.length
  openBag = false
  draw()
  if (!state.done) {
    const last = state.rows.at(-1)
    $('message').textContent =
      `${previous - state.bag.length} ruled out · ${state.bag.length} left · +${last.earned} coins`
    input.focus()
  } else $('next').focus()
}
function sourcesHTML(item, target) {
  const entries = sourceFeedback(item.sources, target?.sources)
  const solid = target && entries.every((entry) => entry.tone === entries[0].tone)
  const methods = entries
    .map(({ label, mark, tone }) => {
      const color = target || tone === 'craft' ? tone : 'neutral'
      const cue = target ? `<b>${mark}</b> ` : ''
      return `<span class="method ${color}">${cue}${esc(label)}</span>`
    })
    .join('')
  if (!target) return methods
  const style = solid ? 'solid ' + entries[0].tone : 'mixed'
  return `<div class="methods ${style}"><small>${labels[4]}</small>${methods}</div>`
}
function row({ item, marks }) {
  return `<article><strong>${icon(item)}${esc(item.name)}</strong>${fields(item)
    .map((v, k) => {
      if (k === 4) return sourcesHTML(item, state.answer)
      const m = marks[k],
        tone = m === '✓' ? 'yes' : m.includes('≈') ? 'near' : m === '?' ? 'unknown' : 'miss'
      return `<div class="${tone}"><small>${labels[k]}</small><b>${m}</b> ${esc(v)}</div>`
    })
    .join('')}</article>`
}
function drawBag() {
  const left = state.bag.slice().sort((a, b) => a.level - b.level || a.name.localeCompare(b.name))
  $('bag').innerHTML = openBag
    ? left
        .map(
          (i) =>
            `<button data-id="${i.id}">${icon(i)}<span>${esc(i.name)}<small>Lv ${i.level} · ${esc(i.category)} · ${esc(classes(i.job))}</small></span></button>`,
        )
        .join('')
    : ''
}
$('bag').onclick = (e) => {
  const b = e.target.closest('[data-id]')
  if (b) fill(state.bag.find((i) => i.id === +b.dataset.id))
}
function draw() {
  state = inspect(run)
  storage(mode, JSON.stringify(run))
  closeList()
  input.value = ''
  const { answer, rows, won, done, bag, hintText, points, coins, score, streak, wins } = state
  const r = run.rounds[run.index],
    end = done && run.index === 4
  for (const key of ['daily', 'practice']) $(key).setAttribute('aria-pressed', mode === key)
  $('hud').innerHTML =
    `<div class="trail">${run.rounds.map((_, i) => `<span class="${state.rounds[i].done ? (state.rounds[i].won ? 'clear' : 'lost') : i === run.index ? 'current' : ''}">${state.rounds[i].done ? (state.rounds[i].won ? '✓' : '×') : i + 1}</span>`).join('')}</div><div class="stats"><b>${score} pts</b><b>${streak} streak</b><b>🪙 ${coins}</b></div>`
  $('guess').hidden = done
  input.disabled = done
  $('message').textContent = ''
  $('tools').hidden = done
  $('bag').hidden = done
  $('history').innerHTML = rows.length
    ? `<h3>Guess history</h3>` + rows.slice().reverse().map(row).join('')
    : ''
  $('foot').textContent =
    (mode === 'daily' ? 'Daily · ' + run.day + ' · Resets 00:00 UTC' : 'Endless · Random run') +
    '  /  ' +
    run.pool.length +
    ' Classic items'
  if (done) {
    const previous = rows.at(won ? -2 : -1)?.item
    const difference = previous
      ? fields(answer).findIndex(
          (v, i) =>
            v !== fields(previous)[i] && v !== 'Unknown' && fields(previous)[i] !== 'Unknown',
        )
      : -1
    const lesson = previous
      ? difference < 0
        ? 'The name separates these variants.'
        : labels[difference] +
          ' distinguishes it from ' +
          previous.name +
          ' (' +
          fields(previous)[difference] +
          ').'
      : ''
    const best = Math.max(score, Math.min(5000, Number(storage('best')) || 0))
    if (end) storage('best', String(best))
    const share = end ? shareCard(run.day, state) : ''
    $('result').innerHTML =
      `<div class="reveal"><small>${won ? 'FOUND IN ' + rows.length + ' / 6  ·  +' + points + ' PTS' : 'OUT OF GUESSES'}</small><h1>${icon(answer)}${esc(answer.name)}</h1>
      <p>Lv ${answer.level} · ${esc(fields(answer).slice(1, 3).join(' · '))} · Upgrade slots: ${fields(answer)[3]}</p>
      <div class="answer-methods">${sourcesHTML(answer)}</div><p>${esc(lesson)}</p>
      ${end ? `<h2>Run complete · ${wins}/5 found · ${score}/5,000 pts</h2><p>Personal best · ${best}</p><div class="scorecard">${esc(share)}</div><button id="share">Copy scorecard</button><p>${state.rounds.map((x) => esc(x.answer.name) + ' (+' + x.points + ')').join(' · ')}</p>` : ''}
      <button class="primary" id="next">${end ? (mode === 'daily' ? 'Play endless' : 'Play again') : 'Next round →'}</button></div>`
    if (end)
      $('share').onclick = async () => {
        try {
          await navigator.clipboard.writeText(share)
          $('share').textContent = 'Copied!'
        } catch {
          const selection = window.getSelection()
          selection.selectAllChildren(document.querySelector('.scorecard'))
          $('share').textContent = 'Selected — copy manually'
        }
      }
    $('next').onclick = () => {
      if (end) start('practice', mode === 'practice')
      else {
        act(run, 'next')
        openBag = true
        draw()
      }
      if (!state.done) input.focus()
    }
    return
  }
  const sameGear = (i) => JSON.stringify(fields(i)) === JSON.stringify(fields(answer))
  const tied = rows.some(({ item }) => sameGear(item))
  let prefix = 1
  if (tied) {
    const variants = r.board.map((id) => run.pool.find((i) => i.id === id)).filter(sameGear)
    while (prefix < answer.name.length &&
      variants.filter((i) => i.name.startsWith(answer.name.slice(0, prefix))).length > 1)
      prefix++
  }
  const tip = tied ? 'Same stats! Name starts with ' + answer.name.slice(0, prefix)
    : hintText || (rows.length ? 'Bag follows level arrows. Use the other clues to narrow it down.'
      : 'Pick an item to compare with the hidden gear.')
  const hintLabel = r.hint ? 'Hint used' : !rows.length ? 'Hint after a miss'
    : bag.length < 6 ? 'Hint needs 6+ items' : 'Halve bag · 3 coins'
  $('result').innerHTML =
    `<div class="quest"><img src="chest.svg" alt=""><div><small>ROUND ${run.index + 1} / 5  ·  ${6 - rows.length} GUESSES LEFT</small><h1>${bag.length === 1 ? 'One item fits!' : 'What’s in the chest?'}</h1><p>${esc(tip)}</p></div></div>`
  $('tools').innerHTML =
    `<button id="toggle" aria-expanded="${openBag}">${openBag ? '▾' : '▸'} Bag · ${bag.length} left</button><button id="hint" ${coins < 3 || r.hint || !rows.length || bag.length < 6 ? 'disabled' : ''}>${hintLabel}</button>`
  $('toggle').onclick = () => {
    openBag = !openBag
    $('toggle').setAttribute('aria-expanded', openBag)
    $('toggle').textContent = (openBag ? '▾' : '▸') + ' Bag · ' + bag.length + ' left'
    drawBag()
  }
  $('hint').onclick = () => {
    if (act(run, 'hint')) {
      openBag = true
      draw()
    }
  }
  drawBag()
}
$('help').onclick = () => $('rules').showModal()
async function load(name) {
  const response = await fetch('data/' + name + '.json?v=card1', { cache: 'no-cache' })
  if (!response.ok) throw Error(name)
  return response.json()
}
Promise.all([load('pool'), load('daily-v1'), load('daily-v2')])
  .then((data) => {
    pool = data[0]
    deck = data[1]
    hearth = data[2]
    start(storage('mode') === 'practice' ? 'practice' : 'daily')
    $('daily').onclick = () => start('daily')
    $('practice').onclick = () => start('practice')
    setInterval(() => {
      if (mode === 'daily' && run.day !== date()) start('daily')
    }, 15000)
  })
  .catch((error) => {
    console.error(error)
    $('result').textContent = 'Could not load Classic equipment. Refresh to try again.'
  })

const pressed = (value) => document.documentElement.classList.toggle('pressed', value)
window.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button === 0) pressed(true)
})
for (const event of ['pointerup', 'pointercancel', 'blur', 'dragend']) {
  window.addEventListener(event, () => pressed(false))
}
