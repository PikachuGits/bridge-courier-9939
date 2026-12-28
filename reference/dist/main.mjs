import {actions,validate,fresh,speed,tick,advice} from './engine.mjs'
import {demo} from './replay.mjs'
import {draw} from './draw.mjs'
const $=s=>document.querySelector(s)
const canvas=$('#game')
const art=new Image()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
async function init(){
  art.src='ridge.svg'
  const file=await fetch('case.json')
  if(!file.ok)throw Error('case.json HTTP '+file.status)
  const c=validate(await file.json())
  await art.decode()
  const selector=$('#x')
  selector.value=c.x
  let s,sequence=null,timer,raf,pulses=[],held=new Set(),begin
  function render(){
    draw(canvas,art,c,s)
    const load=s.pack.length,delivered=s.stock.D.length
    canvas.dataset.state=s.mode
    canvas.dataset.snapshot=JSON.stringify({...s,load,delivered,held:[...held],queued:pulses,auto:!!sequence})
    $('#result').textContent=advice(c,s)
    $('#load').textContent=load+' / 2'
    $('#delivered').textContent=delivered+' / 2'
    document.querySelectorAll('.slot').forEach((elem,i)=>{
      elem.dataset.empty=String(!s.pack[i])
      elem.setAttribute('fill',s.pack[i]==='赤'?'#ff834e':'#42dcbe')
    })
    $('#distance').textContent=s.age?String(s.distance):'—'
    $('#distance').dataset.raw=s.age?String(s.distance):''
    $('#status').textContent=({intro:'待出发',playing:sequence?'示范中':s.deck?s.deck+' · '+c.platforms.find(p=>p.id===s.deck).name:'腾空 '+s.age+' / 9',lost:'护送失败',won:'任务完成',paused:'已暂停'})[s.mode]
    $('#pace').textContent=s.mode==='lost'?'落点 '+s.x+' px':'每步 '+speed(c,load)+' px'
    const intro=s.mode==='intro'
    $('#start').hidden=!intro
    $('#pause').hidden=intro
    $('#pause').disabled=!['playing','paused'].includes(s.mode)
    $('#pause').firstChild.textContent=s.mode==='paused'?'继续 ':'暂停 '
  }
  function clear(){
    clearInterval(timer)
    cancelAnimationFrame(raf)
    held.clear()
    pulses=[]
    document.querySelectorAll('[data-key]').forEach(b=>b.dataset.active='false')
  }
  function keys(){
    if(sequence)return sequence.filter(e=>e.ms===s.frame*c.stepMs).map(e=>e.key)
    const list=pulses.slice()
    for(const key of held)if(!list.includes(key))list.push(key)
    return list
  }
  function step(){
    begin=performance.now()
    tick(c,s,keys())
    pulses=[]
    if(s.mode!=='playing')clear()
    render()
  }
  // Render between fixed samples without committing speculative state.
  function animate(now){
    if(s.mode!=='playing')return
    if(!reduced.matches){
      const t=Math.min(1,Math.max(0,(now-begin)/c.stepMs))
      const next=structuredClone({...s,log:[]})
      tick(c,next,keys())
      draw(canvas,art,c,s,next,t)
    }
    raf=requestAnimationFrame(animate)
  }
  function schedule(){
    if(s.mode!=='playing')return
    begin=performance.now()
    timer=setInterval(step,c.stepMs)
    if(!reduced.matches)raf=requestAnimationFrame(animate)
  }
  function start(mode='playing',auto=false,probe=false){
    clear()
    sequence=auto?demo(c):null
    s=fresh(c,mode)
    if(probe){
      for(let i=0;i<c.jumpSteps;i++)tick(c,s,i?[]:['Space'])
    }
    render()
    schedule()
  }
  function toggle(){
    if(s.mode!=='playing'&&s.mode!=='paused')return
    clear()
    s.mode=s.mode==='playing'?'paused':'playing'
    render()
    schedule()
  }
  function key(code,on){
    if(!actions.includes(code)||sequence||s.mode!=='playing')return
    if(on){
      pulses.push(code)
      if(code.startsWith('Arrow'))held.add(code)
    }else held.delete(code)
    $('[data-key="'+code+'"]').dataset.active=String(on)
  }
  window.addEventListener('keydown',e=>{
    const code=e.code
    if(e.target===selector||![...actions,'Escape','Enter','KeyR'].includes(code))return
    if(e.target.tagName==='BUTTON'&&code==='Enter')return
    e.preventDefault()
    if(e.repeat)return
    if(code==='KeyR'||code==='Enter'&&s.mode==='intro')start()
    else if(code==='Escape')toggle()
    else key(code,true)
  })
  window.addEventListener('keyup',e=>key(e.code,false))
  window.addEventListener('blur',()=>{if(s.mode==='playing')toggle()})
  for(const b of document.querySelectorAll('[data-key]')){
    b.addEventListener('pointerdown',e=>{
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      if(s.mode==='intro')start()
      key(b.dataset.key,true)
    })
    b.onlostpointercapture=()=>key(b.dataset.key,false)
    b.onclick=e=>{
      if(e.detail===0){
        if(s.mode==='intro')start()
        key(b.dataset.key,true)
        key(b.dataset.key,false)
      }
    }
  }
  $('#start').onclick=()=>start()
  $('#reset').onclick=()=>start()
  $('#pause').onclick=toggle
  $('#replay').onclick=()=>start('playing',true)
  $('#probe').onclick=()=>start('playing',false,true)
  selector.onchange=()=>{
    c.x=validate({...c,x:Number(selector.value)}).x
    selector.blur()
    start('intro')
  }
  start('intro')
}
init().catch(e=>{
  $('#error').textContent='输入错误 · '+e.message
  $('#result').textContent='请检查 case.json 与 ridge.svg'
  document.querySelectorAll('button,select').forEach(b=>b.disabled=true)
})
