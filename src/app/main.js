const button = document.querySelector('button')
const status = document.querySelector('#status')

async function start() {
  const response = await fetch('./data/words.json')
  if (!response.ok) throw new Error(response.statusText)
  const groups = await response.json()
  // Ein Kompositum kann unter beiden Bestandteilen stehen. Nur einmal ziehen.
  const entries = new Map()
  for (const { word, variants } of groups) {
    for (const variant of variants) {
      if (!entries.has(variant)) entries.set(variant, [])
      entries.get(variant).push(word)
    }
  }
  if (!entries.size) throw new Error('Wortliste leer')

  let remaining = []
  function next() {
    if (!remaining.length) remaining = [...entries.keys()]
    const index = Math.floor(Math.random() * remaining.length)
    const [compound] = remaining.splice(index, 1)
    const words = entries.get(compound)
    document.querySelector('#word').textContent = words[Math.floor(Math.random() * words.length)]
    document.querySelector('#compound').textContent = compound
    status.textContent = `${entries.size - remaining.length} von ${entries.size}`
  }
  next()
  button.addEventListener('click', next)
  button.disabled = false
}

start().catch(error => {
  console.error(error)
  status.textContent = 'Wortliste konnte nicht geladen werden.'
})
