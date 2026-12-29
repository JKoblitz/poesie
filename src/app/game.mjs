export const duration = 90000
export const tasks = [
  'Erzähl aus der Ich-Perspektive des Begriffs.',
  'Mach Werbung für den Begriff.',
  'Gib deine Hinweise als Fragen.',
  'Warne vor dem Begriff, als wäre er gefährlich.',
  'Erkläre den Begriff einem Mammut, das ihn noch nie gesehen hat.'
]

export function shuffle(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function orderFor(players, mode, round) {
  const ids = players.map((_, i) => i)
  if (mode !== 'teams') return ids
  const split = Math.ceil(ids.length / 2)
  const left = ids.slice(0, split)
  const right = ids.slice(split)
  const offset = left.length === right.length ? 0 : (round - 1) % split
  return left.flatMap((_, i) => [left[(i + offset) % split], ...right.slice(i, i + 1)])
}

export function newGame(config) {
  return {...config, players: [...config.players], round: 1, index: 0,
    phase: 'pass', turns: [], actions: [], card: null, deadline: 0, remaining: duration}
}

export const duel = g => g.mode === 'alle' && g.players.length === 2

// Keep the original two-player record keys for saved games.
export function recordKey(g) {
  const size = g.players.length
  if (g.mode !== 'pair' || !g.rounds || g.partial || g.turns.length !== g.rounds * size) return null
  return (size === 2 ? '' : size + '-') + g.rounds + '-' + g.stories
}

export function summarize(g) {
  g.phase = 'summary'
  if (g.card) {
    g.actions.push({...g.card, value:0, unfinished:true})
    g.card = null
  }
}

export function current(g) {
  return orderFor(g.players, g.mode, g.round)[g.index]
}
export function side(g, id) {
  return g.mode === 'teams' ? Number(id >= Math.ceil(g.players.length / 2))
    : g.mode === 'pair' ? 0 : id
}
// Pro Durchgang erscheint jede Lösung einmal, mit zufälligem ersten Grundwort.
export function shuffledPairs(cards, last) {
  const groups = new Map()
  for (const card of cards) {
    if (!groups.has(card.variant)) groups.set(card.variant, [])
    groups.get(card.variant).push(card)
  }
  const rounds = []
  for (const group of groups.values()) {
    shuffle(group).forEach((card, i) => (rounds[i] ??= []).push(card))
  }
  const queue = []
  for (const round of rounds) {
    const batch = shuffle(round)
    if (batch.length > 1 && batch[0].variant === last) batch.push(batch.shift())
    last = batch.at(-1).variant
    queue.push(...batch)
  }
  return queue.reverse()
}

export function draw(deck, cards) {
  if (!deck.queue.length) deck.queue = shuffledPairs(cards, deck.last)
  const card = deck.queue.pop()
  deck.last = card.variant
  return card
}
export function score(g, deck, cards, value, now) {
  if (g.phase !== 'play' || now >= g.deadline || ![-1,1,3].includes(value)) return false
  g.actions.push({...g.card, value})
  g.card = draw(deck, cards)
  return true
}
export function undo(g, deck) {
  if (!g.actions.length) return
  deck.queue.push(g.card)
  const {word, variant} = g.actions.pop()
  g.card = {word, variant}
  deck.last = variant
}
export const total = actions => actions.reduce((sum, a) => sum + a.value, 0)
export function finishTurn(g, early = false) {
  if (g.phase !== 'pass') g.turns.push({id: current(g), points: total(g.actions)})
  g.actions = []
  g.card = null
  g.remaining = duration
  if (early || (g.round === g.rounds && g.index === g.players.length - 1)) {
    g.partial = !g.turns.length || g.turns.length % g.players.length !== 0 || (early && g.phase !== 'pass' && g.phase !== 'summary')
    g.phase = 'reveal'
    return
  }
  g.index = (g.index + 1) % g.players.length
  if (!g.index) g.round++
  g.phase = 'pass'
}
export function results(g) {
  const names = g.mode === 'teams' ? ['Mammut','Bison'] : g.mode === 'pair' ? ['Gemeinsam'] : g.players
  const rows = names.map((name,id) => ({name,id,points:0,count:0}))
  for (const turn of g.turns) {
    const row = rows[side(g,turn.id)]
    row.count++
    row.points += turn.points
  }
  const average = g.mode === 'teams' && rows[0].count !== rows[1].count
  for (const r of rows) r.value = average && r.count ? r.points / r.count : r.points
  return {average, rows:rows.sort((a,b)=>b.value-a.value)}
}
