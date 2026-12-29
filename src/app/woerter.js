import {draw} from './game.mjs'

const button = document.querySelector('button')
const status = document.querySelector('#status')

async function start() {
  const response = await fetch('./data/words.json')
  if (!response.ok) throw new Error(response.statusText)
  const groups = await response.json()
  const cards = groups.flatMap(({word, variants}) => variants.map(variant => ({word, variant})))
  if (!cards.length) throw new Error('Wortliste leer')

  const deck = {queue: []}
  function next() {
    const {word, variant} = draw(deck, cards)
    document.querySelector('#word').textContent = word
    document.querySelector('#compound').textContent = variant
    status.textContent = `${cards.length - deck.queue.length} von ${cards.length}`
  }
  next()
  button.addEventListener('click', next)
  button.disabled = false
}

start().catch(error => {
  console.error(error)
  status.textContent = 'Wortliste konnte nicht geladen werden.'
})
