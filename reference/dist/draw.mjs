import {deckAt,prediction} from './engine.mjs'
const sx=x=>182+x*6
const Y=268
const ink='#13383b',pale='#fff1c4',gold='#ffca57',mint='#88f5bd',red='#ff694d'
export function draw(canvas,bg,c,s,next=s,t=0){
  const g=canvas.getContext('2d')
  g.drawImage(bg,0,0)
  const rect=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)}
  function box(x,y,w,h,r,k){g.fillStyle=k;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
  function disk(x,y,r,k){g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
  function line(k,w,...p){
    g.beginPath()
    g.strokeStyle=k;g.lineWidth=w
    g.lineCap='round'
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
    g.stroke()
  }
  function poly(k,...p){
    g.beginPath();g.fillStyle=k
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
    g.closePath();g.fill()
  }
  function label(str,x,y,size,col,align='center'){
    g.textAlign=align;g.textBaseline='middle'
    g.font='750 '+size+'px system-ui,sans-serif'
    g.fillStyle=col;g.fillText(str,x,y)
  }
  function kit(x,y,id,z=1){
    g.save()
    g.translate(x,y);g.scale(z,z)
    box(-8,-25,16,12,4,'#2e3025')
    rect(-4,-22,8,5,pale)
    box(-16,-20,32,22,4,'#30262a')
    box(-14,-18,28,17,3,id==='赤'?'#e44635':'#0d838c')
    rect(-14,-17,28,3,'#ffdfad')
    rect(-5,-10,10,3,'#fff4dd');rect(-1.5,-14,3,11,'#fff4dd')
    g.restore()
  }
  // The open rope ends show where the original footbridge broke.
  const current=deckAt(c,'C',s.frame)
  const left=sx(current.left),right=sx(current.right)
  const wind=Math.sin(s.frame/5)*4
  function cord(a,b,y,depth,col,w){
    g.beginPath()
    g.moveTo(a,y)
    g.quadraticCurveTo((a+b)/2,y+2*depth,b,y)
    g.strokeStyle=col;g.lineWidth=w;g.stroke()
  }
  const segments=[[182,422],[482,left],[right,890]]
  for(const [a,b] of segments){
    cord(a,b,277,66,'#492d28',4)
    cord(a,b,276,66,'#efae65',1)
    cord(a,b,284,68,'#492d28',3)
    for(let i=1;i<=7;i++){
      const t=i/8,xx=a+(b-a)*t,yy=277+264*t*(1-t)
      line('#512d2c',3,xx,yy,xx+1,yy+9)
      const colors=['#fdc32b','#ff7a41','#fdd87c','#3a9382']
      poly(colors[(i+b)%4],xx-7,yy+9,xx+6,yy+9,xx+wind,yy+25)
    }
  }
  for(const post of [left,right]){
    const anchor=post<left+10?607:747
    line('#383532',4,anchor,-5,post,254)
    line('#f7b350',1,anchor+1,-5,post+1,253)
    disk(post,254,7,ink)
  }
  function bridge(p){
    const a=sx(p.left),b=sx(p.right),mid=(a+b)/2
    rect(a-5,Y,b-a+10,16,'#512e25')
    for(let x=a-3;x<b;x+=16){
      const w=Math.min(14,b-x+3)
      rect(x,Y+2,w,10,'#a66038');rect(x,Y+1,w,5,'#e9a956')
    }
    for(const x of [a,b]){
      box(x-5,Y-36,10,66,2,'#613925')
      rect(x-3,Y-33,3,60,'#ce7e45')
      for(const h of [-23,-18,16,21])rect(x-6,Y+h,12,3,'#f5b65f')
      rect(x-7,Y-37,14,6,pale)
      rect(x-6,Y-37,12,3,'#ff5738')
      rect(x-3,Y-6,6,6,red)
    }
    rect(a,Y-4,b-a,4,mint)
    box(mid-40,Y+20,80,28,12,ink)
    label(p.id+'  '+p.name,mid,Y+34,15,s.deck===p.id?gold:pale)
    const pile=s.stock[p.id]
    for(let i=0;i<pile.length;i++){
      let xx=mid
      if(p.id==='A')xx=a+23+i*32
      if(p.id==='D')xx=b-21-i*34
      kit(xx,Y-5-(p.id==='B'||p.id==='C'?i*22:0),pile[i],1)
    }
  }
  for(const p of c.platforms)bridge(deckAt(c,p.id,s.frame))
  const preview=prediction(c,s)
  const inAir=!s.deck&&s.mode!=='lost'
  const markerX=sx(preview.x)
  if(s.mode!=='lost'&&s.mode!=='won'){
    for(let j=1;j<18;j++){
      const t=j/2
      const x=sx(preview.base+t*preview.vx),y=Y+6*t*(t-c.jumpSteps)
      const r=inAir&&t<=s.age?2:3.7
      disk(x,y,r+1.5,'#234445ab')
      disk(x,y,r,preview.deck?'#fcf3ab':'#ff8c5c')
    }
    const color=preview.deck?mint:red
    disk(markerX,Y-5,12,'#153537')
    disk(markerX,Y-5,9,color)
    if(preview.deck)disk(markerX,Y-5,4,ink)
    else{
      line(ink,3,markerX-4,Y-9,markerX+4,Y-1)
      line(ink,3,markerX+4,Y-9,markerX-4,Y-1)
    }
  }
  function figure(x,y){
    g.save();g.translate(x,y);g.scale(s.face,1)
    const lost=s.mode==='lost'
    if(lost)g.rotate(.68)
    const stride=inAir||lost?7:s.vx?Math.sin(s.frame*2)*6:0
    const walk=inAir?6:0
    // Boots and swinging legs
    for(const f of [-1,1]){
      const toe=f*(7+stride)
      line('#222e34',9,f*4,-21,toe,-5-walk)
      box(toe-5,-8-walk,14,8,3,'#2e251e')
      rect(toe-4,-3-walk,12,2,'#f9c16a')
    }
    poly('#6b3828',-11,-40,10,-40,16,-16,-15,-16)
    poly('#f8ad30',-9,-38,8,-38,13,-20,-12,-20)
    rect(-6,-24,19,4,'#b56028')
    box(-25,-41,17,25,4,'#253b37')
    box(-23,-38,13,18,3,'#749561')
    for(let j=0;j<s.pack.length;j++)kit(-19,-22-j*13,s.pack[j],.56)
    // Scarf and wool hat
    poly('#8c2319',-10,-42,-32,-47+wind,-29,-40+wind,-42,-34+wind,-21,-34+wind,-8,-36)
    line('#e34524',5,-7,-39,-22,-42+wind,-33,-40+wind)
    if(lost||s.mode==='won')line('#ffbf47',7,6,-33,20,-48)
    else line('#65442a',9,4,-32,10,-25,17,-27-walk)
    disk(18,lost||s.mode==='won'?-49:-27-walk,5,'#462d22')
    box(-12,-63,27,28,9,'#2d2323')
    box(-4,-57,19,19,7,'#ffd18b')
    disk(10,-49,2,'#1d2927');disk(3,-45,2,'#eb8e52')
    box(-10,-41,24,6,3,'#e74024')
    disk(-1,-62,14,'#c73626')
    box(-17,-64,36,8,4,'#882c23')
    box(-16,-64,34,5,3,'#f75c30')
    disk(-10,-75,6,'#fff2b8')
    g.restore()
  }
  const actual=sx(s.x+(next.x-s.x)*t)
  const px=Math.max(48,Math.min(1152,actual))
  if(actual!==px)label(actual<0?'◀':'▶',actual<48?18:1180,268,22,pale)
  if(s.mode==='lost'){
    figure(px,Y+39)
    s.dropped.forEach((id,i)=>kit(px+(-1+i*2)*23,Y+53+i*13,id,.85))
  }else figure(px,Y+(s.y+(next.y-s.y)*t)*6-4)
  // The cross-section uses the same world origin and scale as the illustration.
  rect(0,386,1200,62,'#0c2c30')
  rect(0,386,1200,2,'#244743')
  rect(34,415,1062,3,'#4f6458')
  for(const p of c.platforms){
    const bar=deckAt(c,p.id,s.frame)
    const a=sx(bar.left),b=sx(bar.right)
    rect(a,412,b-a,8,mint)
    for(const xx of [a,b])rect(xx-2,407,4,17,red)
    label(p.id,(a+b)/2,434,13,pale)
  }
  const target=s.deck?markerX:sx(s.x)
  if(target>0&&target<1100){
    disk(target,416,8,!s.deck||preview.deck?gold:red)
    disk(target,416,4,ink)
  }
  poly(pale,px,411,px-7,397,px+7,397)
  label('地形剖面',1148,405,14,pale)
  label('▼ 人  ◯ 点',1148,430,13,'#a2cabe')
  if(s.mode==='won'||s.mode==='lost'||s.mode==='paused'){
    box(373,37,454,74,15,'#102d30f5')
    label(({paused:'旅途暂停',won:'山站签收 · 2 / 2',lost:s.reason})[s.mode],600,62,25,s.mode==='lost'?'#ff9970':gold)
    label(s.mode==='paused'?'按 Esc 返回绳桥':s.mode==='lost'?'最后落点 '+s.last+'  ·  '+s.lastX+' px   /   R 重来':'两只药箱安全送达   /   R 再来一局',600,90,15,pale)
  }
}
