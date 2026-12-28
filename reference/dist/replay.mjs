// Timestamps are offsets in simulation time before the receiving step.
export function demo(c){
  const events=[
    [2,'Space'],[11,'KeyQ'],[12,'ArrowLeft'],[13,'Space'],
    [22,'KeyE'],[23,'ArrowRight'],[24,'ArrowRight'],[25,'ArrowRight'],
    [26,'Space'],[35,'KeyE'],[36,'ArrowRight'],[37,'Space'],
    [46,'ArrowRight'],[47,'Space'],[56,'KeyQ'],[57,'KeyQ']
  ]
  if(c.x!==1)events.unshift([1,c.x?'KeyQ':'KeyE'])
  return events.map(([tick,key])=>({ms:(tick-1)*c.stepMs,key}))
}
