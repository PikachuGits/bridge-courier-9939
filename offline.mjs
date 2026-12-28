import assert from 'node:assert/strict'
import {readFileSync as read,readdirSync} from 'node:fs'
import {validate,hit,speed,tick,fresh} from './reference/dist/engine.mjs'
import {ledger,offset} from './rubric/oracle.mjs'
import {demo} from './reference/dist/replay.mjs'
const path=name=>new URL(name,import.meta.url)
const c=validate(JSON.parse(read(path('inputs/case.json'))))
const files=['case.json','ridge.svg','index.html','engine.mjs','main.mjs','draw.mjs','replay.mjs','style.css']
assert.deepEqual(readdirSync(path('reference/dist')).sort(),files.sort())
for(const name of files){
  const source=(name==='case.json'||name==='ridge.svg'?'inputs/':'reference/src/')+name
  assert.deepEqual(read(path(source)),read(path('reference/dist/'+name)))
}
let bad=0
for(const x of [undefined,null,false,'1','',-1,1.1,3,Infinity,NaN]){
  assert.throws(()=>validate({...c,x}),/x 背负/)
  bad++
}
for(const key of Object.keys(c).filter(k=>k!=='x')){
 const e=structuredClone(c)
 delete e[key]
 assert.throws(()=>validate(e),q=>q.message.startsWith(key))
 bad++
}
for(let i=0;i<4;i++)for(const k of Object.keys(c.platforms[i])){
 const e=structuredClone(c)
 delete e.platforms[i][k]
 assert.throws(()=>validate(e),q=>q.message.startsWith('platforms['+i+'].'+k))
 bad++
}
assert.deepEqual([0,1,2,3,4,5,10].map(n=>speed(c,n)),[6,5,4,3,2,2,2])
for(let t=0;t<96;t++){
 for(const p of c.platforms){
   const dx=offset(p,t)
   for(const [x,want] of [[p.left-1,null],[p.left,p.id],[p.right,p.id],[p.right+1,null]])assert.equal(hit(c,x+dx,t),want)
 }
}
for(const x of [0,1,2]){
 const preset={...c,x}
 const s=fresh(preset,'playing')
 const expected=ledger(c,x)
 for(const row of expected){
   const keys=demo(preset).filter(e=>e.ms===s.frame*c.stepMs).map(e=>e.key)
   tick(preset,s,keys)
   const decorated={...s,load:s.pack.length,delivered:s.stock.D.length}
   for(const name of Object.keys(row))assert.deepEqual(decorated[name],row[name],'初始 '+x+' 第 '+s.frame+' 步 '+name)
 }
 assert.equal(s.mode,'won')
}
console.log('离线通过。8 个发布文件，'+bad+' 个非法输入，7 组速度含下限，1536 处接触边界，三条路线各 57 步。')
