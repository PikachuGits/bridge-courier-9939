// Recheck already captured artefacts. No browser, no game-side functions.
import {createRequire} from 'node:module'
import {readFileSync as read} from 'node:fs'
import {first,ledger} from './oracle.mjs'
import assert from 'node:assert/strict'
const {PNG}=createRequire(new URL('../reference/package.json',import.meta.url))('pngjs')
const config=JSON.parse(read(new URL('../inputs/case.json',import.meta.url)))
const raw=name=>read(new URL('./evidence/'+name,import.meta.url))
const data=name=>JSON.parse(raw(name+'.json'))
const damage=process.argv.includes('--fault')
const paint=process.argv.includes('--paint')
const report=data('replay')
const shots=data('session')
function score(image,box,x,y,color){
  const [l,t,w,h]=box
  const px=Math.round(l+x*w/1200),py=Math.round(t+y*h/448)
  let n=0
  for(let b=py-2;b<=py+2;b++)for(let a=px-2;a<=px+2;a++){
    const i=4*(b*image.width+a)
    if(color.every((v,k)=>Math.abs(v-image.data[i+k])<19))n++
  }
  return n
}
function check(row,step=0){
  assert(row&&row.operation&&row.pass==='是')
  const {id,actual,expected}=row
  const {state:s,field}=actual
  const imageFile=paint&&step===2?report.notes[0].screenshot:row.screenshot
  const numeric=damage&&step===2?45:actual.raw
  const where=id+' 第'+step+'步 x='+field
  let want=expected
  if(step){
    assert.equal(field,[1,2,1][step-1])
    want=first(config,field)
    assert.deepEqual(expected,want)
  }
  if(numeric!==want.raw)throw Error(where+' 首跳 期望 '+want.raw+' 实际 '+numeric)
  assert.equal(String(numeric??'—'),actual.label)
  if(numeric!==null)assert.equal(numeric,s.distance)
  for(const [key,value] of Object.entries(want)){
    if(key==='message')assert(actual.result.includes(value))
    else if(key==='frames'){
      const trace=ledger(config)
      assert.deepEqual(trace,value)
      assert.deepEqual(actual.frames,trace)
    }else if(key!=='raw')assert.deepEqual(s[key],value,id+' '+key)
  }
  assert(!actual.clipped&&!actual.overlap)
  assert.equal(actual.marks,s.load)
  assert.equal(s.pack.length,s.load)
  assert.equal(s.stock.D.length,s.delivered)
  assert.deepEqual([...s.pack,...Object.values(s.stock).flat(),...s.dropped].sort(),config.boxes.slice().sort())
  const img=PNG.sync.read(raw(imageFile))
  const px=182+6*(want.x??s.x)
  const lost=s.mode==='lost'
  const cap=score(img,actual.bounds,px+s.face*(lost?42:-1),lost?253:196+6*(want.y??s.y),[199,54,38])
  const mark=score(img,actual.bounds,px,401,[255,241,196])
  if(Math.min(cap,mark)<3)throw Error(where+' 画面落点不符，目标 x='+want.x+'，截图 '+imageFile)
  assert.equal(actual.probes.hat.hits,cap)
  assert.equal(actual.probes.mark.hits,mark)
  if(step)console.log(where,'首跳 期望',want.raw,'实际',numeric,'帽色与脚标命中',cap,mark)
}
try{
  assert.equal(report.notes.length,6)
  assert.equal(shots.notes.length,64)
  assert.deepEqual(report.faults,[])
  assert.deepEqual(shots.faults,[])
  report.notes.forEach((row,i)=>check(row,i%3+1))
  if(damage||paint)throw Error('预设故障未被发现')
  shots.notes.forEach(r=>check(r))
  assert.equal(shots.notes.filter(r=>r.expected.frames).length,4)
  console.log('已复算 70 条归档状态与截图，其中 4 轮各 57 个模拟步逐项一致。未启动浏览器。')
}catch(e){
  console.error(e.message)
  process.exitCode=1
}
