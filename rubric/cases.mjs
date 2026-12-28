import assert from 'node:assert/strict'
import {first,ledger,times} from './oracle.mjs'
export const screens=[['wide',1280,720],['compact',1024,768]]
export const samples=[[1,45],[2,36],[1,45]]
export const corrupt=src=>process.argv.includes('--paint')
  ?src.replace('const actual=sx(s.x+', 'const actual=54+sx(s.x+')
  :src.replace("dataset.raw=s.age?String(s.distance):''","dataset.raw='45'")
const read=p=>p.locator('#game').evaluate(e=>JSON.parse(e.dataset.snapshot))
const stats=p=>p.evaluate(()=>{
  const q=k=>document.querySelector(k),canvas=q('#game')
  const items=[...document.querySelectorAll('h1,#objective,.stats>div,#result,button,canvas,select')].filter(e=>e.offsetWidth>0).map(e=>e.getBoundingClientRect())
  const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
  const box=canvas.getBoundingClientRect(),metric=q('#distance')
  return {
    raw:metric.dataset.raw===''?null:Number(metric.dataset.raw),
    label:metric.value,field:Number(q('#x').value),state:JSON.parse(canvas.dataset.snapshot),
    result:q('#result').textContent,weight:q('#load').innerText,delivered:q('#delivered').innerText,
    marks:document.querySelectorAll('.slot[data-empty=false]').length,
    overlap:items.some((a,i)=>items.slice(i+1).some(b=>overlap(a,b))),
    clipped:document.documentElement.scrollWidth>innerWidth||items.some(r=>r.left<0||r.top<0||r.right>innerWidth+.1||r.bottom>innerHeight+1),
    bounds:[box.left,box.top,box.width,box.height]
  }
})
function sample(png,box,x,y,rgb,r=2){
  const [a,b,w,h]=box
  const px=Math.round(a+x*w/1200),py=Math.round(b+y*h/448)
  let hits=0
  for(let j=py-r;j<=py+r;j++)for(let i=px-r;i<=px+r;i++){
    const k=(j*png.width+i)*4
    if(rgb.every((v,n)=>Math.abs(v-png.data[k+n])<19))hits++
  }
  return {px,py,hits}
}
async function snapshot(h,id,operation,expected,step){
 const {p,take}=h
 const actual=await stats(p),s=actual.state
 return take(id,operation,expected,actual,(png,row)=>{
    const where=id+' 第'+(step??'-')+'步 x='+actual.field
    if(actual.raw!==expected.raw)throw Error(where+' 首跳 期望 '+expected.raw+' 实际 '+actual.raw)
    assert.equal(actual.label,String(expected.raw??'—'),where+' 读数')
    assert.equal(actual.weight,s.load+' / 2')
    assert.equal(actual.marks,s.load)
    assert.equal(actual.delivered,s.delivered+' / 2')
    assert(!actual.overlap&&!actual.clipped,where+' 页面边界')
    for(const [k,v] of Object.entries(expected)){
      if(k==='raw')continue
      if(k==='message')assert(actual.result.includes(v),where+' '+actual.result)
      else assert.deepEqual(s[k],v,where+' '+k)
    }
    if(s.age)assert.equal(s.distance,actual.raw)
    assert.deepEqual([...s.pack,...Object.values(s.stock).flat(),...s.dropped].sort(),[...h.cfg.boxes].sort(),where+' 两箱守恒')
    // Independently probe the wool cap, position marker and marked B landing pad in the screenshot.
    const actorX=182+6*(expected.x??s.x)
    const lost=s.mode==='lost'
    const hatX=actorX+s.face*(lost?42:-1)
    const hatY=lost?253:196+6*(expected.y??s.y)
    const hat=sample(png,actual.bounds,hatX,hatY,[199,54,38])
    const mark=sample(png,actual.bounds,actorX,401,[255,241,196])
    const deck=sample(png,actual.bounds,433,266,[136,245,189])
    row.actual.probes={hat,mark,deck}
    if(hat.hits<3||mark.hits<3)throw Error(where+' 画面落点不符，目标 x='+expected.x+' '+JSON.stringify({hat,mark}))
    if(s.deck!=='B'&&s.frame===0&&s.launchLoad===null)assert(deck.hits>2)
 })
}
const ready=p=>p.locator('#game[data-state]').waitFor()
export async function rebuilt(h,j){
 const {p,cfg}=h
 await ready(p)
 const [x,value]=samples[j]
 const want=first(cfg,x)
 assert.equal(want.raw,value)
 await p.keyboard.press('Enter')
 await p.keyboard.press('Space')
 await p.clock.runFor(cfg.stepMs*cfg.jumpSteps)
 await snapshot(h,'build'+(j+1),'独立重建 x='+x+'，Enter、空格后推进 900 ms',want,j+1)
}
export async function live(h){
 const {p,cfg}=h
 await ready(p)
 const press=key=>p.keyboard.press(({KeyE:'e',KeyQ:'q'})[key]??key)
 const tick=n=>p.clock.runFor(n*cfg.stepMs)
 const save=(...args)=>snapshot(h,...args)
 const initial={mode:'playing',x:0,y:0,load:1,frame:0,raw:null,deck:'A',last:'A',lastX:0,
   age:0,face:1,distance:0,pack:['赤'],stock:{A:['青'],B:[],C:[],D:[]},held:[],queued:[],log:[],vx:0,vy:0}
 await save('start','初始画面与按键',{...initial,mode:'intro',message:'Enter'})
 await press('Enter')
 await save('go','开始',initial)
 const expected=ledger(cfg)
 async function run(second=false){
   const frames=[]
   for(const e of expected){
     const at=times.find(k=>k[0]===e.frame)
     if(at)await press(at[1])
     await tick(1)
     const s=await read(p)
     const frame=Object.fromEntries(Object.keys(e).map(k=>[k,s[k]]))
     assert.deepEqual(frame,e,'首次差异，动作步 '+e.frame)
     frames.push(frame)
     if(second)continue
     const checkpoint={
       6:['air','背一箱腾空至第 5 步'],10:['relay','落入 B 台面'],11:['leave','Q 将赤箱寄存在 B'],
       21:['back','空手返程 A'],22:['collect','E 背起青箱'],34:['second','带第二箱到 B'],
       35:['both','E 收回寄放药箱'],45:['swing','双箱落在摇桥右端，恰含端点'],
       46:['ride','跟随摇桥左移一像素'],55:['station','到山站，等待卸货'],56:['receipt','第一份签收']
     }[e.frame]
     if(checkpoint)await save(...checkpoint,{...e,raw:e.distance})
   }
   const row=await save(second?'repeat':'win',second?'重开后再完成同一整局':'Q 交付两箱获得胜利',
     {...expected.at(-1),raw:36,message:'护送成功'})
   row.actual.frames=frames
   row.expected.frames=expected
   return frames
 }
 const win=await run()
 const final=await read(p)
 await press('Space');await press('KeyE');await press('ArrowLeft');await tick(60)
 assert.deepEqual(await read(p),final)
 await save('frozen','胜利后继续输入 60 步时长',{raw:36,x:120,frame:57,mode:'won',delivered:2})
 await press('r')
 await save('respawn','完成后 R 还原初始箱位和速度',initial)
 assert.deepEqual(win,await run(true))
 await press('r')
 await press('Space');await tick(3)
 await press('KeyQ');await tick(1);await press('KeyE');await tick(1)
 await save('locked','空中尝试卸箱再装箱',{frame:5,x:25,y:-20,load:1,raw:25,stock:initial.stock,message:'腾空时不能'})
 await press('Escape')
 const stop=await read(p)
 for(let i=0;i<60;i++){
    await press(['KeyQ','ArrowLeft','Space','KeyE'][i%4])
    await tick(1)
 }
 assert.deepEqual(await read(p),stop)
 await save('pause','Esc 暂停 60 步，每步输入一次',{mode:'paused',x:25,y:-20,frame:5,load:1,raw:25,held:[],queued:[]})
 await press('Escape')
 await tick(1)
 await save('resume','恢复首步，无积压按键',{mode:'playing',x:30,y:-18,frame:6,raw:30,held:[],queued:[],log:stop.log})
 await tick(3);await press('KeyQ');await tick(1)
 await save('new','B 落地后响应新卸箱输入',{x:45,deck:'B',load:0,raw:45,stock:{A:['青'],B:['赤'],C:[],D:[]}})
 await press('r');await press('KeyE');await tick(1);await press('Space');await tick(9)
 const lost=await read(p)
 await save('loss','A 取两箱，距离不足落空',{mode:'lost',raw:36,x:36,y:0,dropped:['赤','青'],last:'A',lastX:0,message:'药箱坠谷'})
 await press('KeyQ');await press('Space');await tick(60)
 assert.deepEqual(await read(p),lost)
 await save('over','失败后操作 60 步时长，状态仍冻结',{mode:'lost',raw:36,x:36,message:'最后落点 A'})
 await press('r');await save('restart','失败后 R 重启，清除速度与输入',initial)
 await press('Space');await tick(9);await press('Space');await tick(9)
 await save('early','不等待二次起跳，第 18 步恰好踩到摇桥右端',{raw:45,x:90,frame:18,mode:'playing',deck:'C',lastX:90})
 await press('r')
 await press('Space');await tick(27);await press('Space');await tick(9)
 await save('late','在 B 等 18 步再跳，同一距离错过摇桥',{raw:45,x:90,mode:'lost',last:'B',lastX:45,message:'最后落点 B'})
 await press('r')
 await p.keyboard.down('ArrowLeft');await tick(6);await p.keyboard.up('ArrowLeft')
 await save('bound','长按左键钳制在药棚左柱',{raw:null,x:-20,deck:'A',face:-1})
 await press('r');await press('ArrowLeft');await tick(1);await press('ArrowRight');await tick(1)
 await save('turn','换向回到出发端',{raw:null,x:0,deck:'A',face:1})
 for(const [j,[x]] of samples.entries()){
    await p.selectOption('#x',String(x))
    await p.click('#probe')
    await save('probe'+(j+1),'面板起点负重 '+x+'，点击试跳',first(cfg,x))
 }
 await p.click('#replay');await tick(57)
 await save('demo','按时间戳自动重放示范',{...expected.at(-1),raw:36,auto:true})
}
