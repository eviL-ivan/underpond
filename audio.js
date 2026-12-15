let ctx,timer,index=0
let options
function tone(f,d=.25,delay=0,end=f,type='sine',v=.08){
 if(!ctx)return
 const now=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.type=type;osc.frequency.setValueAtTime(f,now);osc.frequency.exponentialRampToValueAtTime(end,now+d*.8)
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(v,now+.017);gain.gain.exponentialRampToValueAtTime(.0001,now+d)
 osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+d+.1)
}
export function audio(opt){
 options=opt
 if(!window.AudioContext||opt.mute)return
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 if(timer)return
 const notes=[392,494,587,0,659,587,494,0,440,523,659,0,784,659,523,0,392,494,587,784,880,0,784,0,659,523,440,392,0,0,0,0]
 timer=setInterval(()=>{
   if(options.mute||!options.music||document.hidden)return
   const note=notes[index%notes.length],low=[196,220,196,174.61][Math.floor(index/8)%4]
   if(index%4===0)tone(low,1.4,0,low,'sine',.055)
   if(note)tone(note,.85,0,note,'sine',.028)
   index++
 },355)
}
export function sound(k){
 if(!options||options.mute||document.hidden)return
 if(k==='croak'){tone(420,.24,0,124,'triangle',.17);tone(300,.32,.11,112,'triangle',.13)}
 else if(k==='loot'){[523,659,784,1046].forEach((n,j)=>tone(n,.32,j*.075))}
 else if(k==='mine')tone(435,.14,0,159,'triangle')
 else if(k==='hop')tone(224,.19,0,740)
 else if(k==='cast')tone(730,.14,0,358)
 else if(k==='hurt')tone(174,.23,0,98,'triangle')
 else if(typeof k==='number'){tone(k,.1,0,k*1.1,'triangle');tone(k*1.16,.14,.08,k*.93,'triangle')}
 else tone(531,.11)
}
