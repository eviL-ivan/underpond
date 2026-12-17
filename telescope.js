import { aligned, finishLens } from './ramble.js'
const rings = ['Внутри', 'Середина', 'Снаружи']
const point = (i, n) => {
  const radius = 27 + i * 27,
    angle = [-0.4, 2.4, 3.8][i] + (n * Math.PI) / 3
  return [115 + radius * Math.cos(angle), 102 + radius * Math.sin(angle)]
}
function sky(dials) {
  let svg =
    '<svg class="starLens" viewBox="0 0 230 204" role="img" aria-label="Ночное небо. Золотые звёзды должны попасть в кольца."><circle cx="115" cy="102" r="96" fill="#14193b" stroke="#fabc62" stroke-width="4"/>'
  for (let i = 0; i < 74; i++) {
    const r = (i * 17) % 90
    svg +=
      '<circle cx="' +
      (115 + r * Math.sin(61 * i)) +
      '" cy="' +
      (102 + r * Math.cos(61 * i)) +
      '" r="' +
      (i % 3 ? 0.62 : 1.28) +
      '" fill="#c6dcff"/>'
  }
  const line = []
  for (let i = 0; i < 3; i++) {
    const [x, y] = point(i, 0)
    const [a, b] = point(i, dials[i])
    const match = !dials[i]
    const ink = match ? '#72ffd5' : '#ffd05f'
    line.unshift([x, y].join(','))
    svg +=
      '<circle cx="115" cy="102" r="' +
      (27 + 27 * i) +
      '" fill="none" stroke="#8895e3" stroke-dasharray="3 4"/><circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="10" stroke="' +
      ink +
      '" stroke-width="2" fill="#495498"/><g transform="translate(' +
      a +
      ' ' +
      b +
      ')"><path d="M0 -12 L3 -3 10 0 3 3 0 12 -3 3 -10 0 -3 -3Z" fill="' +
      ink +
      '"/><circle r="2" fill="white"/></g>'
  }
  if (aligned(dials))
    svg +=
      '<polyline stroke="#93ffe3" stroke-width="1.5" points="' +
      line.join(' ') +
      ' 158,76 172,102 147,113 140,91" fill="none"/>'
  return svg + '</svg>'
}
export function telescope(g, { menu, scroll, full, btn, sound, close }) {
  const dials = [4, 2, 5]
  function draw() {
    const done = aligned(dials)
    const gift = done && finishLens(g, dials)
    if (done) sound('loot')
    menu('Малый Головастик', () =>
      scroll(
        sky(dials) +
          (done
            ? '<p>Хвост на месте! ' +
              (gift ? 'Угу повесил в твоём домике золотой месяц.' : 'Угу машет тебе с нижнего моста.') +
              '</p>' +
              full('К звёздам', close, true)
            : '<p>Поверни каждую звезду до золотой метки на её орбите.</p><div class="starDials">' +
              rings
                .map((name, i) =>
                  btn(
                    (dials[i] ? '↻ ' : '✓ ') + name,
                    dials[i]
                      ? () => {
                          dials[i] = (dials[i] + 1) % 6
                          sound('lily' + i)
                          draw()
                        }
                      : null,
                    dials[i] ? 'sun' : '',
                  ),
                )
                .join('') +
              '</div><small>Совпало · ' +
              dials.filter((d) => d === 0).length +
              ' / 3</small>'),
      ),
    )
  }
  draw()
}
