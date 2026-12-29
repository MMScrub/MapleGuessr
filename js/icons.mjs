// Original miniature equipment drawings. An uploaded PNG can override any one by pool ID.
const custom = new Set()
const colors = {
  blue: '#4986de',
  red: '#e74c42',
  green: '#58aa52',
  yellow: '#ffc139',
  black: '#515065',
  dark: '#5e526b',
  purple: '#a264cc',
  white: '#e4eaf1',
  brown: '#b16a38',
  gold: '#ffb534',
  orange: '#ff8935',
  pink: '#f47bb1',
  sky: '#68c4ea',
  silver: '#a0b5cd',
  bronze: '#cd8750',
  grey: '#9895ac',
  gray: '#9895ac',
  mithril: '#68c3cc',
  steel: '#8ca4ba',
  emerald: '#49c585',
  sapphire: '#3c86df',
  indigo: '#6563b6',
  beige: '#e3be82',
  wood: '#bb7944',
  crimson: '#c5374e',
  blossom: '#fa81a6',
  moonlight: '#aea9ff',
  moss: '#68af64',
  sprout: '#b1d346',
  firefly: '#ffc426',
}
const art = {
  Hat: [
    'M2 10V7H3V5H5V4H11V5H13V7H14V10Z',
    'M2 10H14V12H2Z M7 4V3H9V4Z',
    'M4 8V6H6V8Z M9 10H12V11H9Z',
  ],
  Top: [
    'M3 4H6V5H10V4H13V6H15V10H12V14H4V10H1V6H3Z',
    'M4 11H12V13H4Z M6 4H7V6H9V4H10V7H6Z',
    'M3 6H5V7H3Z M7 11H9V13H7Z M7 8H8V9H7Z',
  ],
  Overall: [
    'M4 2H6V4H10V2H12V4H14V8H11V10H12V12H13V14H3V12H4V10H5V8H2V4H4Z',
    'M5 8H11V10H5Z M3 13H13V14H3Z M6 4H10V5H6Z',
    'M7 8H9V10H7Z M4 4H5V6H4Z M5 11H6V13H5Z',
  ],
  Bottom: [
    'M3 3H13V8H14V14H9V10H7V14H2V8H3Z',
    'M3 3H13V5H3Z M2 12H7V14H2Z M9 12H14V14H9Z',
    'M7 3H9V5H7Z M4 6H5V9H4Z M10 6H11V8H10Z',
  ],
  Shoes: [
    'M2 4H7V9H9V12H1V9H2Z M8 3H13V9H15V13H7V10H8Z',
    'M1 11H7V12H1Z M7 12H15V14H7Z M8 4H13V6H8Z M2 5H7V7H2Z',
    'M9 7H12V8H9Z M9 9H12V10H9Z M3 8H5V9H3Z',
  ],
  Glove: [
    'M3 10H2V6H4V8H5V3H7V6H8V2H10V6H11V3H13V10H12V12H5V11H3Z',
    'M5 11H12V14H5Z M6 7H11V9H6Z',
    'M7 7H9V8H7Z M6 12H8V13H6Z',
  ],
  Shield: [
    'M2 3H6V2H10V3H14V9H13V11H11V13H9V14H7V13H5V11H3V9H2Z',
    'M3 4H13V5H3Z M7 3H9V13H7Z M4 7H12V9H4Z',
    'M7 7H9V9H7Z M4 5H5V7H4Z',
  ],
  Earrings: [
    'M2 7H4V5H6V7H8V10H6V12H4V10H2Z M9 9H11V7H13V9H15V12H13V14H11V12H9Z',
    'M4 2H6V6H4Z M11 4H13V8H11Z',
    'M3 7H5V9H3Z M10 9H12V11H10Z',
  ],
  Antennae: [
    'M1 3H2V2H5V3H6V6H5V7H2V6H1Z M10 3H11V2H14V3H15V6H14V7H11V6H10Z',
    'M4 7H5V9H6V11H10V9H11V7H12V10H11V13H5V10H4Z',
    'M2 3H4V5H2Z M11 3H13V5H11Z',
  ],
  Horn: [
    'M2 3H4V6H5V4H6V8H5V9H7V12H5V10H3V8H1V6H2Z M12 3H14V6H15V8H13V10H11V12H9V9H11V8H10V4H11V6H12Z',
    'M4 11H12V13H4Z',
    'M7 10H9V12H7Z',
  ],
  Bow: [
    'M1 2H7V3H10V5H12V7H14V10H15V15H13V11H12V9H10V7H8V5H5V4H1Z',
    'M1 3L13 15H14L2 3Z M8 6H11V8H8Z',
    'M6 3H8V4H6Z M12 8H13V10H12Z',
  ],
  Crossbow: [
    'M3 2H5V4H8V6H11V8H13V11H15V13H12V11H10V9H8V7H5V5H3Z',
    'M1 13L12 2H14V4L3 15H1Z',
    'M10 2H14V6H13V3H10Z M5 10H7V11H5Z',
  ],
  Claw: [
    'M2 9H4V7H9V9H11V13H9V15H4V13H2Z',
    'M4 7L10 1H12L6 7Z M7 8L13 2H15L9 8Z M10 9L15 4V7L12 10Z',
    'M4 9H7V10H4Z M7 11H9V13H7Z',
  ],
  Wand: [
    'M8 3H10V1H12V3H15V6H13V8H10V7H8Z',
    'M1 13L8 6L10 8L3 15Z M8 7H12V9H8Z',
    'M10 3H12V5H10Z M3 12H4V13H3Z',
  ],
  Staff: [
    'M7 3H9V1H14V3H15V7H13V9H10V7H13V4H10V6H7Z',
    'M1 14L8 5L10 7L3 15Z',
    'M10 2H13V3H10Z M5 10H7V11H5Z',
  ],
  Sword: [
    'M4 9L11 2H15V6L8 13Z',
    'M1 13L5 9L7 11L3 15Z M2 7H5L10 12V14H8L2 8Z',
    'M6 9L12 3H14L7 10Z M4 9H6V11H4Z',
  ],
  Dagger: [
    'M5 9L9 5L15 2L13 7L8 12Z',
    'M1 13L5 9L7 11L3 15Z M3 7L9 13L8 14L2 8Z',
    'M7 9L12 5L8 10Z',
  ],
  Axe: [
    'M5 3H8V4H11L14 7V12H12V10H10V8H8V6H5V7H3V5Z',
    'M1 13L12 2L14 4L3 15Z',
    'M4 5H6V6H4Z M12 7H13V10H12Z M11 3H13V4H11Z',
  ],
  Blunt: [
    'M6 4L9 1H11L15 5V8L12 11H10L6 7Z',
    'M1 13L8 6L10 8L3 15Z M7 4L9 2L14 7L12 9Z',
    'M8 4H10V6H8Z M11 7H13V8H11Z',
  ],
  Spear: ['M8 5L15 1L12 8H8Z', 'M1 14L9 6L10 7L2 15Z M6 7H9V10H6Z', 'M10 5L14 2L11 6Z'],
  'Pole Arm': ['M5 3H10L15 1V5L11 9H8L10 5H5Z', 'M1 14L11 4L12 5L2 15Z', 'M11 5L14 2V4L12 6Z'],
}
const cache = new Map()
export function symbol(item) {
  if (item.name.endsWith('Antennae')) return 'Antennae'
  if (item.name === "Rudolph's Horn") return 'Horn'
  return Object.keys(art).find((k) => item.category.includes(k))
}
export function icon(item) {
  const shape = symbol(item)
  if (!shape) return ''
  const color =
    item.name
      .toLowerCase()
      .split(/\W+/)
      .map((w) => colors[w])
      .find(Boolean) || (item.group === 'Weapon' ? '#9ab6d6' : '#b87b56')
  const key = shape + color
  if (!cache.has(key)) {
    const [base, trim, light] = art[shape]
    const outline = [
      [0, 1],
      [0, -1],
      [-1, 0],
      [1, 0],
    ]
      .map(([x, y]) => `<path transform="translate(${x} ${y})" d="${base} ${trim}"/>`)
      .join('')
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="#37283a" shape-rendering="crispEdges">${outline}<path fill="${color}" d="${base}"/><path fill="#db9240" d="${trim}"/><path fill="#fff9ce" d="${light}"/></svg>`
    cache.set(key, 'data:image/svg+xml,' + encodeURIComponent(svg))
  }
  const src = cache.get(key)
  const file = custom.has(item.id) ? `url(icons/${item.id}.png)` : `url('${src}')`
  return `<span class="gear-icon" aria-hidden="true" style="background-image:${file}"></span>`
}
