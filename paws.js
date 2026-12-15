// Rock, scissors, paper in winning cyclic order. Each throw commits once.
const signs = ['Камень', 'Ножницы', 'Бумага']
const shapes = [
  '<path fill="#90b1c7" d="M3 19V11L9 5H17L22 12V19Z"/><path fill="#d2e8de" d="M5 11L10 6H14L11 11Z"/>',
  '<path fill="none" stroke="#fff6c2" stroke-width="2.8" d="M7 17L19 3M17 17L5 3"/><g stroke="#ff8372" fill="none" stroke-width="3"><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/></g>',
  '<path fill="#fff3c8" d="M5 2H15L20 7V22H5Z"/><path fill="#de995c" d="M14 2V8H20ZM8 10H17V12H8ZM8 15H16V17H8Z"/>',
]
const sign = (i) => '<svg aria-hidden="true" viewBox="0 0 24 24">' + shapes[i] + '</svg>'
export function validPaws(p) {
  return (
    p === undefined ||
    (!!p &&
      Number.isSafeInteger(p.rounds) &&
      Number.isSafeInteger(p.wins) &&
      p.wins >= 0 &&
      p.wins <= p.rounds &&
      p.rounds < 1e9)
  )
}
export function playRound(s, choice, rng = Math.random) {
  if (![0, 1, 2].includes(choice)) return null
  const rival = Math.floor(3 * rng())
  const result = (rival - choice + 3) % 3
  const score = (s.paws ??= { rounds: 0, wins: 0 })
  score.rounds++
  if (result === 1) score.wins++
  return { choice, rival, result, cone: score.rounds === 3, bow: result === 1 && score.wins === 5 }
}
export function table(g, { menu, scroll, btn, full, sound, opts, portrait }, player, wardrobe) {
  const { s } = g
  function show(turn) {
    const { rounds, wins } = s.paws || { rounds: 0, wins: 0 }
    function play(i) {
      const outcome = playRound(s, i)
      g.save()
      sound(outcome.cone || outcome.bow ? 'loot' : 'lily' + outcome.result)
      show(outcome)
    }
    const playerCard = (name, src, i) =>
      '<div><img alt="" src="' +
      src +
      '"><b>' +
      name +
      '</b><span>' +
      (i === undefined ? '?' : sign(i) + signs[i]) +
      '</span></div>'
    menu('Камень, ножницы, бумага', () =>
      scroll(
        '<div class="paws ' +
          (turn && !opts.calm ? 'throw' : '') +
          '">' +
          playerCard('Ты', player, turn?.choice) +
          playerCard('Шуршик', portrait('tad', 'cone'), turn?.rival) +
          '</div>' +
          '<div class="verdict" aria-live="polite">' +
          (turn ? ['Ничья!', 'Твоя победа!', 'Шуршик победил!'][turn.result] : 'Выбери свой знак') +
          '</div>' +
          '<div class="throws">' +
          signs.map((title, i) => btn(sign(i) + title, () => play(i))).join('') +
          '</div>' +
          '<p class="score">Раундов · ' +
          rounds +
          '　Побед · ' +
          wins +
          '</p>' +
          (turn?.cone || turn?.bow
            ? '<p class="unlocked">✦ В гардеробе ' + (turn.cone ? 'новая шишка!' : 'новый бант!') + '</p>'
            : '') +
          '<small>Шишка · ' +
          (rounds >= 3 ? '✓ открыта' : rounds + '/3 раунда') +
          '　Бант · ' +
          (wins >= 5 ? '✓ открыт' : wins + '/5 побед') +
          '</small>' +
          full('Гардероб', wardrobe, turn?.cone || turn?.bow),
      ),
    )
  }
  show()
}
