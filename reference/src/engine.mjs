export const actions=['ArrowLeft','ArrowRight','Space','KeyE','KeyQ']
export function validate(c){
  const fail=(k,why)=>{throw Error(k+' '+why)}
  if(!Number.isInteger(c?.x)||c.x<0||c.x>2)fail('x','背负药箱数须为 0、1 或 2')
  for(const [key,v] of Object.entries({stepMs:100,jumpSteps:9,speed:6,cost:1,minimum:2})){
    if(c[key]!==v)fail(key,'应为 '+v)
  }
  if(!Array.isArray(c.boxes)||c.boxes.length!==2||c.boxes[0]!=='赤'||c.boxes[1]!=='青')fail('boxes','需要赤、青两个编号')
  if(!Array.isArray(c.platforms)||c.platforms.length!==4)fail('platforms','需要四段台面')
  const names=['药棚','中转','摇桥','山站']
  const ranges=[[-20,0],[40,50],[76,88],[118,145]]
  c.platforms.forEach((p,i)=>{
    const expected={id:'ABCD'[i],name:names[i],left:ranges[i][0],right:ranges[i][1],top:0,amplitude:i===2?4:0,period:i===2?48:0}
    for(const [k,v] of Object.entries(expected))if(p?.[k]!==v)fail('platforms['+i+'].'+k,'应为 '+v)
  })
  return c
}
export function shift(platform,t){
  const {period:p,amplitude:a}=platform
  if(!p)return 0
  const phase=t%p
  return Math.floor(Math.min(phase,p-phase)*4*a/p)-a
}
export function deckAt(c,id,t){
  const p=c.platforms.find(v=>v.id===id)
  const dx=shift(p,t)
  return {...p,left:p.left+dx,right:p.right+dx}
}
export function hit(c,x,t){
  for(const p of c.platforms){
    const {left,right}=deckAt(c,p.id,t)
    if(x>=left&&x<=right)return p.id
  }
  return null
}
export const speed=(c,n)=>Math.max(c.minimum,c.speed-c.cost*n)
export function fresh(c,mode='intro'){
  return {
    frame:0,mode,x:0,y:0,vx:0,vy:0,face:1,deck:'A',last:'A',lastX:0,
    pack:c.boxes.slice(0,c.x),stock:{A:c.boxes.slice(c.x),B:[],C:[],D:[]},dropped:[],
    origin:0,age:0,distance:0,launchLoad:null,reason:'',note:'',until:0,log:[]
  }
}
export function prediction(c,s){
  const length=c.jumpSteps
  const vx=s.deck?s.face*speed(c,s.pack.length):s.vx
  const base=s.deck?s.x+deckAt(c,s.deck,s.frame+1).left-deckAt(c,s.deck,s.frame).left:s.origin
  const x=base+vx*length
  const t=s.frame+length-(s.deck?0:s.age)
  return {x,t,vx,base,deck:hit(c,x,t)}
}
function message(s,msg){
  s.note=msg
  s.until=s.frame+9
}
function transfer(s,put){
  const pile=s.stock[s.deck]
  if(put){
    if(!s.pack.length)return message(s,'背包已空，按 E 取药箱')
    const id=s.pack.pop()
    pile.push(id)
    if(s.stock.D.length===2)s.mode='won'
    else message(s,s.deck==='D'?'已送达一箱，山站还需要一箱':id+'箱放在 '+s.deck+' · 可按 E 取回')
  }else{
    if(s.deck==='D')return message(s,'山站只接收药箱，按 Q 交付')
    if(!pile.length)return message(s,'这里没有待取的药箱')
    const id=pile.shift()
    s.pack.push(id)
    message(s,'装好'+id+'箱 · 当前背负 '+s.pack.length+' 箱')
  }
}
export function tick(c,s,keys=[]){
  if(s.mode!=='playing')return
  const t=++s.frame
  if(s.deck){
    const here=deckAt(c,s.deck,t)
    s.x+=here.left-deckAt(c,s.deck,t-1).left
  }
  if(s.until<=t)s.note=''
  s.vy=0
  if(s.deck)s.vx=0
  for(const key of keys){
    s.log.push({ms:(t-1)*c.stepMs,key})
    if(!s.deck){
      if(key==='KeyE'||key==='KeyQ')message(s,'腾空时不能装卸')
      continue
    }
    if(key==='KeyE'||key==='KeyQ')transfer(s,key==='KeyQ')
    if(s.mode==='won')return
    if(key==='ArrowLeft'||key==='ArrowRight'){
      s.face=key==='ArrowLeft'?-1:1
      const p=deckAt(c,s.deck,t)
      const next=Math.max(p.left,Math.min(p.right,s.x+speed(c,s.pack.length)*s.face))
      s.vx=next-s.x
      s.x=next
    }
    if(key==='Space'){
      s.launchLoad=s.pack.length
      s.origin=s.x
      s.vx=s.face*speed(c,s.launchLoad)
      s.distance=0
      s.age=0
      s.deck=null
      s.note=''
    }
  }
  if(s.deck)return
  const old=s.y
  s.x+=s.vx
  s.distance=Math.abs(s.x-s.origin)
  s.age++
  s.y=s.age*(s.age-c.jumpSteps)
  s.vy=s.y-old
  const crossed=c.platforms.filter(p=>old<p.top&&s.y>=p.top&&s.vy>0)
  if(!crossed.length)return
  const landing=hit(c,s.x,t)
  if(!landing){
    s.mode='lost'
    s.reason=s.pack.length?'药箱坠谷':'空手踏空'
    s.dropped=s.pack.splice(0)
    return
  }
  s.deck=landing
  s.last=landing
  s.lastX=s.x
  s.vx=s.vy=0
}
export function advice(c,s){
  if(s.mode==='intro')return '按 Enter 出发 · 两只药箱都要送到 D 山站'
  if(s.mode==='paused')return '山风暂歇 · 按 Esc 继续，按 R 重新出发'
  if(s.mode==='won')return '护送成功！赤、青两箱已交给山站 · R 再来一趟'
  if(s.mode==='lost')return s.reason+' · 最后落点 '+s.last+' ('+s.lastX+' px) · R 重来'
  if(s.stock.D.length===1&&!s.pack.length)return '只到一箱 · 空手回不了中转台，按 R 重试'
  if(s.note)return s.note
  if(!s.deck)return '腾空 '+s.age+' / '+c.jumpSteps+' · 起跳后方向和负重锁定'
  if(s.deck==='A')return s.pack.length===1?'向右靠近边缘，瞄准 B 再按空格':'先把负重调成一箱 · '+(s.pack.length?'Q 卸下':'E 装上')
  if(s.deck==='B'){
    if(s.pack.length===2)return '瞄准 C 摇桥，落点圈亮起时起跳'
    if(!s.pack.length)return '向左转身，空手跳回 A 取第二箱'
    return s.stock.A.length?'按 Q 暂存第一箱，再空手返回 A':'按 E 背上暂存药箱，再向右出发'
  }
  return s.deck==='C'?'靠右站稳，跳进 D 山站':'按 Q 逐箱交付 · 两箱齐才能通关'
}
