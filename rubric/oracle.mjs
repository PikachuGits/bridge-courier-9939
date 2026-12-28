// Independent ledger. No game function or rendered result contributes to the expected value.
export const times=[
  [2,'Space'],[11,'KeyQ'],[12,'ArrowLeft'],[13,'Space'],
  [22,'KeyE'],[23,'ArrowRight'],[24,'ArrowRight'],[25,'ArrowRight'],
  [26,'Space'],[35,'KeyE'],[36,'ArrowRight'],[37,'Space'],
  [46,'ArrowRight'],[47,'Space'],[56,'KeyQ'],[57,'KeyQ']
]
export function first(c,x){
  const v=Math.max(c.minimum,c.speed-x*c.cost)
  const raw=v*c.jumpSteps
  const {left,right}=c.platforms[1]
  const success=raw>=left&&raw<=right
  return {raw,x:raw,y:0,mode:success?'playing':'lost',deck:success?'B':null,
    last:success?'B':'A',age:c.jumpSteps,launchLoad:x,frame:c.jumpSteps,
    load:success?x:0,dropped:success?[]:c.boxes.slice(0,x)}
}
export const offset=(p,t)=>p.id==='C'?p.amplitude-Math.ceil(Math.abs(t%p.period-p.period/2)/(p.period/(4*p.amplitude))):0
const apex=[0,-8,-14,-18,-20,-20,-18,-14,-8,0]
export function ledger(c,cargo=1){
  const box=c.boxes
  const events=cargo===1?times:[[1,cargo===0?'KeyE':'KeyQ'],...times]
  let x=0,face=1,deck='A',load=box.slice(0,cargo)
  const stock={A:box.slice(cargo),B:[],C:[],D:[]}
  let last='A',lastX=0,launch=null,age=0,step=0,distance=0,start=0
  const frames=[]
  const limits=(id,t)=>{
    const p=c.platforms.find(a=>a.id===id)
    const d=offset(p,t)
    return [p.left+d,p.right+d]
  }
  const eventsSeen=[]
  for(let frame=1;frame<=57;frame++){
    if(deck==='C')x+=limits('C',frame)[0]-limits('C',frame-1)[0]
    const action=events.find(a=>a[0]===frame)?.[1]
    if(action)eventsSeen.push({ms:(frame-1)*100,key:action})
    if(action==='KeyE')load=load.concat(stock[deck].splice(0,1))
    if(action==='KeyQ')stock[deck].push(load.pop())
    if(action?.startsWith('Arrow')){
      face=action==='ArrowLeft'?-1:1
      const [a,b]=limits(deck,frame)
      x=Math.min(b,Math.max(a,x+face*[6,5,4][load.length]))
    }
    if(action==='Space'){
      launch=load.length
      start=x
      step=[6,5,4][launch]
      age=0
      deck=null
    }
    if(!deck){
      distance=++age*step
      x=start+face*distance
      if(age===9){
        deck=[...'ABCD'].find(id=>{
          const [a,b]=limits(id,frame)
          return a<=x&&x<=b
        })
        if(!deck)throw Error('独立路线无有效接触 '+frame)
        last=deck;lastX=x
      }
    }
    frames.push(structuredClone({frame,mode:stock.D.length===2?'won':'playing',x,y:apex[age],
      face,deck,age,distance,launchLoad:launch,load:load.length,pack:load,stock,
      last,lastX,delivered:stock.D.length,log:eventsSeen}))
  }
  return frames
}
