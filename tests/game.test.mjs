import test from 'node:test'
import assert from 'node:assert/strict'
import {duel, recordKey, summarize, newGame, current, draw, score, undo, total, finishTurn, results} from '../src/app/game.mjs'

const game = (mode, players, rounds=1) => newGame({mode, players:[...players], rounds})
function turn(g, value) {
  g.phase='summary'
  g.actions=[{value}]
  finishTurn(g)
}

test('Fünf Personen spielen zweimal, mit wechselndem Zusatzplatz', () => {
  const g=game('teams','ABCDE',2)
  const order=[]
  for(let i=0;i<10;i++){
    order.push(current(g))
    turn(g, i%5===3 ? 3 : 1)
  }
  assert.deepEqual(order,[0,3,1,4,2,1,3,2,4,0])
  assert.equal(g.phase,'reveal')
  assert.equal(results(g).average,true)
  assert.deepEqual(results(g).rows.map(r=>r.value),[2,1])
})

test('Bei gleich vielen Zügen zählt die Summe, auch im Minus',()=>{
  const g=game('teams','ABCD')
  for(const n of [-1,1,-1,3]) turn(g,n)
  assert.equal(results(g).average,false)
  assert.deepEqual(results(g).rows.map(r=>r.value),[4,-2])
})

test('Endlos bleibt offen, vorzeitiges Ende zählt nur gespielte Züge',()=>{
  const g=game('alle','ABC',0)
  for(const n of [1,3,-1,3]) turn(g,n)
  assert.equal(g.round,2)
  finishTurn(g,true)
  assert.equal(g.partial,true)
  assert.equal(g.turns.length,4)
  assert.deepEqual(results(g).rows.map(r=>r.points),[4,3,-1])
})

test('Zu zweit gibt es ein gemeinsames Ergebnis',()=>{
  const g=game('pair','AB')
  turn(g,3)
  turn(g,-1)
  assert.equal(results(g).rows[0].points,2)
  assert.equal(g.partial,false)
})

test('Rückgängig stellt die Karte und die Folgekarte wieder her',()=>{
  const cards=['Eisberg','Eisbär','Eiszeit'].map(variant=>({word:'Eis',variant}))
  const deck={queue:[]}
  const g=game('pair','AB')
  Object.assign(g,{phase:'play',deadline:100,card:draw(deck,cards)})
  const first=g.card
  assert.ok(score(g,deck,cards,3,10))
  const next=g.card
  undo(g,deck)
  assert.deepEqual(g.card,first)
  assert.ok(score(g,deck,cards,-1,99))
  assert.deepEqual(g.card,next)
  assert.equal(score(g,deck,cards,1,100),false)
  assert.equal(total(g.actions),-1)
  const third=draw(deck,cards)
  assert.equal(new Set([first,next,third]).size,3)
  assert.notEqual(draw(deck,cards).variant,third.variant)
})

test('Im Duell behalten beide Personen ihre eigenen Punkte und Tiere',()=>{
  const g=game('alle','AB')
  assert.ok(duel(g))
  turn(g,1)
  turn(g,3)
  assert.deepEqual(results(g).rows.map(r=>[r.id,r.points]),[[1,3],[0,1]])
  assert.equal(recordKey(g),null)
})

test('Zusammen trennt Rekorde nach Gruppengröße und behält bisherige Schlüssel',()=>{
  for(const size of [2,3,6]){
    const g=game('pair','ABCDEF'.slice(0,size))
    g.stories=false
    assert.equal(recordKey(g),null)
    for(let i=0;i<size;i++) turn(g,3)
    assert.equal(results(g).rows[0].points,size*3)
    assert.equal(recordKey(g),size===2?'1-false':size+'-1-false')
  }
})

test('Offene Karte bleibt auch ohne vorherige Wertung einmalig korrigierbar',()=>{
  const g=game('alle','AB')
  g.card={word:'Haus',variant:'Haustür'}
  summarize(g)
  summarize(g)
  assert.equal(g.actions.length,1)
  assert.equal(total(g.actions),0)
  assert.equal(g.actions[0].word,'Haus')
  g.actions[0].value=1
  finishTurn(g)
  assert.equal(g.turns[0].points,1)
  assert.equal(g.card,null)
})

test('Beide Grundwörter kommen vor, die Lösungen verteilen sich auf zwei Durchgänge',()=>{
  const cards=[
    {word:'Baum',variant:'Baumhaus'}, {word:'Haus',variant:'Baumhaus'},
    {word:'Boot',variant:'Hausboot'}, {word:'Haus',variant:'Hausboot'},
    {word:'Haus',variant:'Wohnhaus'}
  ]
  const deck={queue:[],last:'Hausboot'}
  const draws=cards.map(()=>draw(deck,cards))
  assert.notEqual(draws[0].variant,'Hausboot')
  assert.equal(new Set(draws.slice(0,3).map(c=>c.variant)).size,3)
  assert.notEqual(draws[2].variant,draws[3].variant)
  assert.deepEqual(new Set(draws),new Set(cards))
})
