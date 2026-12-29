export function pngFor(item, files = globalThis.mapleIcons) {
  if (!Number.isSafeInteger(item.id) || item.id <= 0) return null
  const src = files?.[item.id]
  return typeof src === 'string' && /^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(src)
    ? src
    : null
}

export function icon(item, files = globalThis.mapleIcons) {
  const png = pngFor(item, files)
  return png ? `<img class="gear-icon" alt="" src="${png}" width="38" height="38">` : ''
}
