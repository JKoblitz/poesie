import {createApp, ref, reactive, computed, watch, nextTick} from './vendor/vue.js'
import {duel, recordKey, summarize, tasks, duration, newGame, current, side, draw, score, undo, total, finishTurn, results, shuffle} from './game.mjs'
import {openStore} from './store.js'

const app = createApp({
 setup() {
  const state = reactive({game:null, deck:{queue:[],last:null}, best:{}})
  const g = computed(()=>state.game)
  const view = ref('home'), ready = ref(false), warning = ref(''), modal = ref('')
  const config = reactive({mode:'teams', rounds:3, players:['','','',''], stories:true})
  const custom = ref(false), count = computed(()=>config.players.length)
  const split = computed(()=>Math.ceil(count.value/2))
  const teams = ['Mammut','Bison']
  const pet = (id,pose) => './assets/mascots/'+(id?'bison':'mammut')+'-'+pose+'.webp'
  const modes = {teams:'Teams',alle:'Alle gegen alle',pair:'Zusammen'}
  const mascots = computed(()=>g.value.mode==='teams' || duel(g.value))
  const ranges = computed(()=>config.mode==='teams' || duel(config) ?
    [config.players.map((_,i)=>i).slice(0,split.value),config.players.map((_,i)=>i).slice(split.value)] :
    [config.players.map((_,i)=>i)])
  const swap = ref(null)
  const player = computed(()=>current(g.value))
  const team = computed(()=>side(g.value,player.value))
  const task = computed(()=>g.value.stories ? tasks[(g.value.round-1)%tasks.length] : 'Frei erklären')
  const board = computed(()=>results(g.value))
  const leaders = computed(()=>board.value.rows.filter(r=>r.count && r.value===board.value.rows[0].value))
  const remaining = ref(duration)
  const time = computed(()=>{
    const s = Math.ceil(remaining.value/1000)
    return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
  })
  const cards = [], correction = ref(false), progress = ref(0)
  let store, sound, frame
  const failed = ()=>warning.value='Lokales Speichern nicht möglich. Lass die Seite geöffnet.'
  const save = ()=>store?.save(state).catch(failed)
  async function load() {
    try {
      const response = await fetch('./data/words.json')
      if (!response.ok) throw Error()
      for (const {word,variants} of await response.json()) {
        for (const variant of variants) cards.push({word,variant})
      }
      if (!cards.length) throw Error()
    } catch { warning.value='Wörter fehlen. Bitte lade die Seite neu.'; return }
    try {
      store = await openStore()
      const saved = await store.load()
      if (saved) {
        Object.assign(state,saved)
        if (state.game?.phase==='summary') summarize(state.game)
      }
    } catch { failed() }
    ready.value=true
  }
  load()
  function size(n) {
    if (n<2) return
    while(count.value<n) config.players.push('')
    config.players.length=n
    if (n<4 && config.mode==='teams') config.mode='alle'
  }
  function exchange(i) {
    const j=swap.value
    if(j===null) { swap.value=i;return }
    const names=config.players
    ;[names[i],names[j]]=[names[j],names[i]]
    swap.value=null
  }
  function prepare() {
    config.players=config.players.map((s,i)=>s.trim()||'Spieler '+(i+1))
    swap.value=null
    view.value='names'
  }
  function begin() {
    config.players=config.players.map((s,i)=>s.trim()||'Spieler '+(i+1))
    correction.value=false
    state.game=newGame(config)
    modal.value=''
    resume()
  }
  function resume() {
    view.value='game'
    const game=g.value
    if(game.phase==='paused') remaining.value=game.remaining
    if(game.phase==='play') game.phase='covered'
    if(game.phase==='covered') tick()
    if(game.phase==='result') progress.value=1
    save()
  }
  function start() {
    try {
      sound ??= new AudioContext()
      sound.resume().catch(()=>{})
    } catch {}
    const game=g.value
    if(game.phase==='covered' && Date.now()>=game.deadline) return tick()
    if(game.phase!=='covered') game.deadline=Date.now()+game.remaining
    game.card ??= draw(state.deck,cards)
    game.phase='play'
    tick()
    save()
  }
  function chime() {
    if(sound?.state!=='running') return
    const osc=sound.createOscillator(), gain=sound.createGain()
    gain.gain.setValueAtTime(.17,sound.currentTime)
    gain.gain.exponentialRampToValueAtTime(.001,sound.currentTime+.55)
    osc.frequency.value=740
    osc.connect(gain).connect(sound.destination)
    osc.start()
    osc.stop(sound.currentTime+.56)
  }
  function tick() {
    const game=g.value
    if(!game || !['play','covered'].includes(game.phase)) return
    remaining.value=Math.max(0,game.deadline-Date.now())
    if(!remaining.value) {
      summarize(game)
      resetGesture()
      save()
      if(view.value==='game') chime()
    }
  }
  setInterval(tick,100)
  function cover() {
    if(g.value?.phase==='play'){
      g.value.phase='covered'
      resetGesture()
      save()
    }
  }
  document.addEventListener('visibilitychange',()=>document.hidden ? cover() : tick())
  window.addEventListener('pagehide',cover)
  window.addEventListener('pageshow',tick)
  function pause() {
    tick()
    if(g.value.phase!=='play') return
    g.value.remaining=remaining.value
    g.value.phase='paused'
    resetGesture()
    save()
  }
  function rollback() {
    undo(g.value,state.deck)
    start()
  }
  function finish(early=false) {
    finishTurn(g.value,early)
    modal.value=''
    correction.value=false
    save()
  }
  function fix(a,value) {a.value=value;save()}
  const dy=ref(0), armed=ref(false), flash=ref(null)
  let pointer, armTimer, flashTimer
  function resetGesture() {
    dy.value=0
    pointer=null
    armed.value=false
    clearTimeout(armTimer)
  }
  function mark(value) {
    resetGesture()
    if(!score(g.value,state.deck,cards,value,Date.now())) return tick()
    save()
    clearTimeout(flashTimer)
    flash.value=value
    flashTimer=setTimeout(()=>flash.value=null,400)
  }
  function discard() {
    if(armed.value) return mark(-1)
    armed.value=true
    armTimer=setTimeout(resetGesture,1000)
  }
  function down(e) {
    if(!e.isPrimary||e.button!==0) return
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e) {
    if(pointer?.id!==e.pointerId) return
    const diff=e.clientY-pointer.y
    if(Math.hypot(diff,e.clientX-pointer.x)>9){
      pointer.moved=true
      armed.value=false
      clearTimeout(armTimer)
    }
    dy.value=Math.max(-100,Math.min(100,diff))
  }
  function up(e) {
    if(pointer?.id!==e.pointerId) return
    move(e)
    const tap=!pointer.moved
    pointer=null
    if(Math.abs(dy.value)>=48) mark(dy.value<0?1:3)
    else if(tap){dy.value=0;discard()}
    else resetGesture()
  }
  function reveal() {
    const game=g.value
    const key=recordKey(game)
    if(key){
      state.best[key]=Math.max(state.best[key]??-Infinity,board.value.rows[0].points)
    }
    game.phase='result'
    save()
    progress.value=0
    const since=performance.now()
    const run=now=>{
      progress.value=Math.min(1,(now-since)/1900)
      if(progress.value<1) frame=requestAnimationFrame(run)
    }
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) skip()
    else frame=requestAnimationFrame(run)
  }
  function barStyle(value) {
    const points=board.value.rows.map(row=>row.value)
    const high=Math.max(0,...points)
    const low=Math.min(0,...points)
    const scale=100/(high-low || 1)
    const height=progress.value*value*scale
    return {top:(high*scale-Math.max(0,height))+'%',height:Math.abs(height)+'%'}
  }
  function cancelDialog() {
    if(modal.value==='end' && g.value.phase==='paused') start()
    modal.value=''
  }
  function skip(){cancelAnimationFrame(frame);progress.value=1}
  function replay() {
    const {mode,players,rounds,stories}=g.value
    Object.assign(config,{mode,players:[...players],rounds,stories})
    custom.value=rounds>3
    begin()
  }
  function home(){
    if(g.value?.phase==='result'){state.game=null;save()}
    view.value='home'
    modal.value=''
  }
  const screen=computed(()=>view.value==='game'?g.value.phase:view.value)
  watch(screen,()=>nextTick(()=>window.scrollTo(0,0)))
  return {state,g,view,screen,modal,ready,warning,config,custom,count,teams,modes,pet,ranges,swap,player,team,task,board,leaders,time,remaining,correction,progress,
    barStyle,cancelDialog,size,duel,mascots,recordKey,exchange,prepare,begin,resume,start,pause,rollback,finish,fix,mark,discard,down,move,up,resetGesture,dy,armed,flash,reveal,skip,replay,home,total,shuffle}
 }
})
app.component('ico',{props:['name'],template:'<span class="icon" :class="\'icon-\'+name" aria-hidden="true"></span>'})
app.mount('#app')
