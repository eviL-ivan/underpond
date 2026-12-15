const paths = {
  play: 'M5 3h3v2h3v2h3v2h3v2h3v2h-3v2h-3v2h-3v2H8v2H5z',
  sound: 'M2 9h4V7h2V5h2V3h3v18h-3v-2H8v-2H6v-2H2zM15 8h2v2h1v4h-1v2h-2zM18 5h2v2h2v10h-2v2h-2v-3h2V8h-2z',
  mute: 'M2 9h4V7h2V5h2V3h3v18h-3v-2H8v-2H6v-2H2zM15 8h2v2h2V8h2v3h-2v2h2v3h-2v-2h-2v2h-2v-3h2v-2h-2z',
  gear: 'M9 2h6v3h2V4h3v4h-1v2h3v5h-3v2h1v3h-4v-1h-2v3H9v-3H7v1H4v-4h1v-2H2V9h3V7H4V4h4v1h1zM10 8v1H9v1H8v4h1v1h1v1h4v-1h1v-1h1v-4h-1V9h-1V8z',
  bag: 'M8 3h8v3h3v2h2v13H3V8h2V6h3zM10 5v2h4V5zM6 11v2h5v2h2v-2h5v-2zM6 16v2h12v-2z',
  pause: 'M5 4h5v16H5zM14 4h5v16h-5z',
  heart: 'M4 4h6v2h4V4h6v2h2v8h-2v2h-2v2h-3v2h-2v2h-2v-2H9v-2H6v-2H4v-2H2V6h2z',
  hop: 'M10 3h4v2h2v2h2v2h2v3h-4v-2h-2v8h-4v-8H8v2H4V9h2V7h2V5h2zM4 20h16v2H4z',
  echo: 'M10 9h4v2h2v3h-2v2h-4v-2H8v-3h2zM6 6h2v3H6v7h2v2H5v-2H4V9h2zM16 6h3v3h1v7h-1v2h-3v-2h2V9h-2zM2 4h2v3H2v10h2v3H2v-2H0V6h2zM20 4h2v2h2v12h-2v2h-2v-3h2V7h-2z',
  star: 'M10 2h4v5h2v2h6v5h-6v2h-2v6h-4v-6H8v-2H2V9h6V7h2z',
  book: 'M2 4h8v2h4V4h8v15h-8v2h-4v-2H2zM4 6v11h6V7H8V6zM16 6v1h-2v10h6V6z',
  close: 'M4 4h4v2h2v2h4V6h2V4h4v4h-2v2h-2v4h2v2h2v4h-4v-2h-2v-2h-4v2H8v2H4v-4h2v-2h2v-4H6V8H4z',
  shell:
    'M6 4h12v2h3v3h2v6h-3v3h-4v3H8v-3H4v-3H1V9h2V6h3zM6 8v4h2v4h2v-4H8V8zM11 7v7h2V7zM16 8v4h-2v4h2v-4h2V8z',
  map: 'M2 4h6v2h8V4h6v15h-6v2H8v-2H2zM7 6v11h2V6zM15 6v12h2V6z',
}
export const icon = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="' +
  paths[k] +
  '"/></svg>'
export function logo(el) {
  const ctx = el.getContext('2d')
  const glyph = {
    U: ['1100011', '1100011', '1100011', '1100011', '1100011', '1100011', '1100011', '1111111', '0111110'],
    N: ['1100011', '1110011', '1111011', '1111011', '1101111', '1101111', '1100111', '1100111', '1100011'],
    D: ['1111100', '1111110', '1100111', '1100011', '1100011', '1100011', '1100111', '1111110', '1111100'],
    E: ['111111', '111111', '110000', '111110', '111110', '110000', '110000', '111111', '111111'],
    R: ['1111110', '1111111', '1100011', '1100011', '1111110', '1111100', '1101110', '1100111', '1100011'],
    P: ['1111110', '1111111', '1100011', '1100011', '1111111', '1111110', '1100000', '1100000', '1100000'],
    O: ['0111110', '1111111', '1100011', '1100011', '1100011', '1100011', '1100011', '1111111', '0111110'],
  }
  const pixels = []
  let x = 20
  Array.from('UNDERPOND').forEach((ch, j) => {
    const rows = glyph[ch],
      off = [5, 3, 1, 0, 0, 0, 1, 3, 5][j]
    rows.forEach((row, i) =>
      Array.from(row).forEach((v, k) => {
        if (v === '1') pixels.push([x + k * 4, 11 + i * 4 + off, i])
      }),
    )
    x += rows[0].length * 4 + 6
  })
  const rect = (x, y, w, h, col) => {
    ctx.fillStyle = col
    ctx.fillRect(x, y, w, h)
  }
  for (let [b, off, col] of [
    [5, 7, '#102d2b'],
    [4, 5, '#143b35'],
    [3, 4, '#215447'],
    [3, 1, '#153730'],
    [2, 0, '#422e23'],
    [1, 2, '#ac5628'],
  ]) {
    for (let [x, y] of pixels) rect(x - b, y - b + off, 4 + 2 * b, 4 + 2 * b, col)
  }
  for (let [x, y, i] of pixels)
    rect(
      x,
      y,
      4,
      4,
      ['#fffcd6', '#fff9bd', '#fff6ad', '#fff39b', '#ffe483', '#ffda64', '#ffcd48', '#ffb737', '#f29b2b'][i],
    )
  for (let [a, b] of pixels) if (!pixels.some(([x, y]) => x === a && y === b - 4)) rect(a, b, 4, 2, '#fffde4')
  for (let side of [0, 1]) {
    ctx.save()
    if (side) {
      ctx.translate(336, 0)
      ctx.scale(-1, 1)
    }
    for (let [x, y, h, w, col] of [
      [2, 31, 9, 10, '#133d31'],
      [5, 36, 9, 11, '#133d31'],
      [4, 33, 5, 6, '#acdd45'],
      [8, 38, 5, 6, '#6dad36'],
      [8, 20, 7, 5, '#113934'],
      [10, 22, 3, 2, '#e8ff9b'],
    ])
      rect(x, y, w, h, col)
    ctx.restore()
  }
}
