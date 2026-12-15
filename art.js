// Pixel art drawn at a constant virtual resolution, independently of display density.
import {objective,clamp,dist,roomId} from './world.js'
import {labels,metals,relics,npcs,buildings} from './content.js'
import {validPlot,sites} from './rules.js'
let c
const U=24, ink='#172c37',gold='#ffd46b',white='#fff7d0',green='#abe441'
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function oval(x,y,w,h,col){
 c.fillStyle=col
 for(let j=-Math.floor(h);j<=h;j++){
   let l=Math.round(w*Math.sqrt(Math.max(0,1-j*j/(h*h+.01))))
   c.fillRect(Math.round(x)-l,Math.round(y)+j,l*2+1,1)
 }
}
function ring(x,y,r,col,w=1){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,y,r,r*.65,0,0,Math.PI*2);c.stroke()
}
function stand(x,y,scale,fn){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);fn();c.restore()
}
function print(txt,x,y,color=white,size=8,bg=true){
 c.save();c.font='900 '+size+'px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle'
 let w=Math.ceil(c.measureText(txt).width/2)+4
 if(bg){box(x-w,y-size/2-2,w*2,size+5,'#132b38ec');box(x-w+1,y+size/2+3,w*2-2,1,'#0e202e')}
 c.fillStyle=color;c.fillText(txt,Math.round(x),Math.round(y)+1);c.restore()
}
function shadow(w){oval(0,0,w,Math.floor(w*.4),'#16213561')}
function frog(kind,phase,dir=1,coat='',weapon=''){
 const hero=kind==='pip'||kind==='twin',skin=hero?green:kind==='dot'?'#ffb989':kind==='tad'?'#60d5cc':kind==='smith'?'#ef9b57':kind==='moss'?'#82d475':'#abc5b4'
 const scarf=kind==='twin'?'#59aefd':kind==='granny'?'#ad76b7':kind==='tad'?'#e5654c':'#ffc138'
 c.save();c.scale(dir,1)
 const bob=phase>0?Math.round(Math.sin(phase)*1.6):0
 c.translate(0,bob)
 oval(-7,-3,5,3,ink);oval(7,-3,5,3,ink);oval(0,-7,9,7,ink)
 oval(-7,-3,4,2,skin);oval(7,-3,4,2,skin)
 oval(0,-7,8,6,coat?({coat:'#d98c55',stars:'#af91df',rain:'#5ebbe1'})[coat]:skin)
 oval(1,-6,5,4,coat?gold:'#fff1ad')
 if(hero){box(-10,-9,6,8,ink);box(-9,-8,4,5,'#ab5835');box(-8,-6,2,2,gold)}
 box(-9,-12,18,4,ink);box(-8,-12,16,3,scarf)
 if(hero){box(-15,-12+bob,8,3,ink);box(-14,-12+bob,7,2,scarf);box(-16,-11+bob,3,2,scarf)}
 oval(0,-16,11,6,ink);oval(0,-16,10,5,skin)
 for(let x of [-6,6]){oval(x,-20,5,5,ink);oval(x,-20,4,4,skin);oval(x,-21,3,2,'#efffbd')}
 oval(1,-14,8,3,'#f9f4b7');box(-2,-14,6,1,ink)
 box(-3,-15,1,1,ink);box(4,-15,1,1,ink)
 for(let x of [-6,6]){
   oval(x+1,-20,3,3,white);oval(x+2,-20,2,3,ink);box(x+1,-22,2,2,'#fff')
   box(x-1,-16,3,1,'#ff9874')
   if(kind==='granny')ring(x+1,-20,4,'#743e45')
 }
 if(kind==='granny'){oval(-5,-25,5,3,ink);oval(-5,-25,4,2,'#fff4d8')}
 if(kind==='tad'){box(-10,-24,20,2,ink);box(-8,-27,15,3,white)}
 if(kind==='moss'||kind==='dot'){flower(-7,-23)}
 if(kind==='smith'){box(-11,-25,21,3,'#702f32');box(-8,-25,13,1,'#ff846a')}
 if(weapon){box(10,-12,2,12,ink);box(11,-11,1,10,'#b3633a');oval(11,-11,4,4,ink);oval(11,-11,3,3,weapon==='wand'?'#64eee0':weapon==='chime'?gold:'#e595ff');box(10,-13,2,2,white)}
 c.restore()
}
function flower(x,y,col='#ff95ae'){
 oval(x,y,4,2,col);oval(x,y,2,4,col);box(x-1,y-1,3,3,'#fff192');box(x-1,y-1,1,1,white)
}
function lily(x,y,r,bloom){
 oval(x,y+2,r+1,r*.59,'#12505b');oval(x,y,r,r*.6,'#418760');oval(x,y-2,r-1,r*.54,'#88bf54')
 oval(x-2,y-r*.27,r*.62,r*.21,'#b1da5d');box(x+1,y,r,1,'#216452')
 if(bloom){flower(x-2,y-5);flower(x+1,y-7,'#ffdee7')}
}
function bush(x,y,w,dark,random){
 const palette=dark?['#0b3944','#155951','#23775c','#3e9464','#80bb60']:['#235044','#347346','#549541','#85be40','#c3db5c']
 oval(x,y,w,w*.6,palette[0])
 for(let i=0;i<8;i++){
   let a=x+(random()-.5)*w*1.6,b=y-random()*w*.65,r=w*(.28+random()*.2)
   oval(a,b,r,r*.75,palette[1]);oval(a,b-2,r*.92,r*.67,palette[2])
   oval(a-1,b-r*.37,r*.76,r*.38,palette[3]);box(a-3,b-r*.68,4,2,palette[4])
 }
}
function hut(x,y,shade){
 stand(x,y,1.12,()=>{
   shadow(31);box(-23,-35,46,34,'#502f30');box(-20,-33,40,31,'#b7633b')
   for(let j=-17;j<=17;j+=6)box(j,-27,2,24,'#854236')
   oval(0,-14,9,13,'#683731');box(-8,-14,17,14,'#5f3530');box(-6,-18,13,17,'#724538')
   box(4,-9,2,2,gold)
   for(let x of [-14,14]){oval(x,-17,6,7,ink);oval(x,-17,4,5,'#ffcc58');box(x-4,-17,9,1,'#bf7237');box(x,-21,1,10,'#ac5934')}
   box(12,-52,7,20,ink);box(13,-51,5,13,'#a95937')
   for(let i=0;i<3;i++){
     oval(0,-29-i*8,32-i*8,10,ink)
     oval(0,-32-i*8,31-i*8,9,shade?'#32887b':'#59813c');oval(-3,-36-i*8,26-i*8,6,shade?'#6fc4a2':'#9bbe48')
   }
   flower(-10,-46);flower(-17,-44,'#ffd174')
 })
}
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function terrain(s){
 let prev=c,tiles=document.createElement('canvas')
 tiles.width=U*34;tiles.height=U*30;c=tiles.getContext('2d');c.translate(5*U,5*U)
 const dark=s.zone!=='festival',d=s.zone==='dungeon'?s.d:-1,random=rng(98+d)
 let ground=d>=0?['#62947a','#63849a','#8178a5'][d]:dark?'#57a38a':'#96c65b'
 let stone=d>=0?['#a7a06e','#82a8b2','#aa93ba'][d]:dark?'#c29764':'#ecc277'
 box(-120,-120,816,720,d===2?'#332f5c':dark?'#145974':'#32889a')
 for(let j=0;j<3200;j++){
   let x=random()*816-120,y=random()*720-120
   box(x,y,2+Math.floor(random()*18),1+Math.floor(random()*2),random()<.5?'#b8ffe831':'#09355935')
   if(j%18===0)lily(x,y,5+random()*11,random()>.7)
 }
 for(let x=-10;x<596;x+=6){
   let a=38+Math.sin(x*.05)*5+random()*3,b=435+Math.sin(x*.09)*6+random()*4
   box(x,a,7,Math.round(b-a)+17,'#90efc17d');box(x,a,7,Math.round(b-a)+13,'#253b45')
   box(x,a,7,Math.round(b-a)+9,'#69473d');box(x,a,7,Math.round(b-a)+4,'#326354');box(x,a,7,Math.round(b-a),ground)
 }
 for(let k=0;k<1100;k++){
   let x=random()*574,y=random()*377+48
   box(x,y,3+Math.floor(random()*8),2,random()<.6?'#182f4122':'#eaffb326')
   if(k%3===0){box(x,y,2,4,'#2958466b');box(x+2,y-2,2,5,'#2c643c7d');box(x+4,y,2,3,'#e8fb9369')}
   if(k%31===0)flower(x,y,k%2?'#fff5cd':'#ffa6b0')
 }
 function path(x1,y1,x2,y2,r){
   const n=Math.hypot(x1-x2,y1-y2)/3
   for(let k=0;k<n;k++){
     let x=x1+(x2-x1)*k/n,y=y1+(y2-y1)*k/n
     oval(x,y,r+random()*3,r+random()*2,stone)
   }
 }
 path(288,50,288,435,25);path(95,246,510,246,19)
 path(198,246,240,240,25)
 for(let i=0;i<1300;i++){
   let x=random()*532+20,y=random()*372+54
   if(Math.abs(x-288)<26||Math.abs(y-246)<18)box(x,y,2+Math.floor(random()*6),2,random()>.45?'#ffe4ac42':'#77503d40')
 }
 if(d<0&&s.zone!=='quarry'){
   hut(135,130,dark);hut(445,109,dark)
   if(!dark){hut(78,267,false);hut(503,310,false)}
 }
 for(let i=0;i<185;i++){
   let x=random()*756-80,y=i<100?random()*135-80:random()*400+28
   if(i>=100&&x>31&&x<550)continue
   bush(x,y,10+random()*29,dark,random)
   if(i%5===0)flower(x,y-10)
 }
 for(let x=0;x<576;x+=23)if(Math.abs(x-288)>38){
   bush(x,434+random()*12,10+random()*7,dark,random);if(random()<.4)flower(x,432)
 }
 for(let i=0;i<7;i++){
   box(259,419+10*i,59,9,'#693e33');box(260,419+10*i,57,7,'#c18252');box(263,419+10*i,50,1,'#ffbb6e')
 }
 if(dark){
   for(let [x,y] of [[225,116],[349,116],[228,341],[353,341],[50,208],[526,209]]){
     box(x-2,y-27,5,27,ink);box(x-6,y-29,13,13,ink);box(x-4,y-27,9,9,gold);box(x-2,y-26,5,6,white)
     let gl=c.createRadialGradient(x,y-23,0,x,y-23,31);gl.addColorStop(0,'#ffdb7199');gl.addColorStop(1,'#ffbb4900');box(x-32,y-55,64,65,gl)
   }
 }
 c=prev;return tiles
}
function thing(k,t){
 shadow(10)
 if(npcs.includes(k)||['granny','dot','twin'].includes(k))return frog(k,t*3)
 if(metals.includes(k)||k==='stone'){
   let color=({copper:'#ff974f',iron:'#97cafa',moon:'#dda3ff',stone:'#b2c1b6'})[k]
   for(let [a,b] of [[6,-5],[-5,-6],[0,-10]]){
     oval(a,b,7,6,ink);oval(a,b,6,5,'#576074');oval(a-1,b-2,5,3,'#828fa0')
     box(a-3,b-5,5,6,color);box(a-2,b-6,3,2,white)
   }
 }else if(k==='reed'||k==='berry'||k==='clue'){
   for(let i=-1;i<=1;i++){
     let h=i===0?19:14
     box(i*5,-h,2,h,'#276549');box(i*5+1,-h+1,1,h-2,green)
     if(k==='reed'){box(i*5-1,-h-3,4,8,'#743d31');box(i*5,-h-2,2,4,gold)}
     else flower(i*6,-h+4,k==='berry'?'#ff4451':'#c8ffff')
   }
 }else if(k==='pad'){
   oval(0,-2,15,7,ink);oval(0,-3,13,6,'#569eb0');ring(0,-4,9,'#a5fff2',2);box(-2,-6,5,4,white)
 }else if(k==='bell'||k==='finish'){
   box(-14,-32,4,33,'#683332');box(10,-32,4,33,'#683332')
   box(-18,-34,36,5,ink);box(-17,-34,34,2,'#de8650')
   oval(0,-24,3,6,ink);oval(0,-15,9,10,ink);oval(0,-15,7,9,'#ee9235');oval(-1,-16,5,7,gold)
   box(-11,-11,23,5,ink);box(-10,-10,21,3,gold);oval(0,-5,2,2,gold)
 }else if(k==='ferry'){lily(0,-4,19,true)}
 else if(k==='kiln'||k==='quarry'||k==='bridge'||k==='exit'){
   oval(0,-10,18,19,ink);oval(0,-10,16,17,'#69778a');box(-17,-12,35,12,'#586278')
   oval(0,-8,11,13,ink);box(-11,-10,23,11,ink)
   if(k==='kiln'){oval(0,-7,7,6,'#ff762a');oval(-1,-5,4,5,gold);box(7,-32,7,13,ink)}
   else {box(-16,-19,4,20,'#a86a41');box(12,-19,4,20,'#a86a41');box(-18,-22,36,4,'#e7974e');print('↑',0,-11,gold,11,false)}
 }else if(k==='pie'){
   box(-18,-11,36,4,'#743a2d');box(-14,-7,4,8,ink);box(10,-7,4,8,ink)
   for(let i of [-8,8]){oval(i,-14,8,5,'#9b4227');oval(i,-16,7,3,'#ffba47');box(i,-19,2,6,'#d66831')}
 }else if(k==='book'||relics.includes(k)){
   box(-9,-16,18,15,ink);box(-8,-15,16,12,k==='book'?'#a771b1':white);box(-1,-15,2,12,'#ae653f');box(-5,-11,10,2,gold)
 }else{
   box(-3,-23,6,24,ink);box(-2,-23,3,22,'#ac6547')
   box(-12,-24,25,15,ink);box(-11,-23,23,12,'#bd7940');box(-10,-22,21,2,'#ffcf68')
   print(k==='back'?'↓':k==='door'?'→':'✦',0,-18,white,10,false)
 }
}
function foe(e,t){
 const colors=['#ec764e','#7cdeef','#a072e3','#e880bd','#faa03c','#ad82ed']
 if(e.boss){
   if(e.kind===0){
     oval(-3,-9,12,12,ink);oval(-3,-9,11,11,'#bd6635');oval(-3,-11,9,8,'#ffa33c');ring(-3,-10,6,'#ae5035',2);box(-5,-12,4,4,white)
     oval(2,-3,15,4,ink);oval(2,-3,14,3,'#c7dd70')
     for(let x of [10,15]){box(x,-14,1,14,ink);oval(x,-14,2,3,ink);box(x,-15,1,2,white)}
   }else if(e.kind===1){thing('book',t);box(-8,-21,17,8,ink);box(-5,-19,3,2,gold);box(3,-19,3,2,gold);flower(0,-24)}
   else for(let j=-1;j<=1;j++)stand(j*10,-6+(j===0?-8:0),.7,()=>foe({kind:5},t))
   return
 }
 const col=colors[e.kind]
 if(e.kind%2)for(let i of [-1,1])oval(8*i,-8+Math.sin(t*15)*2,6,4,'#c9ffff')
 oval(0,-7,9,8,ink);oval(0,-7,8,7,col);oval(-2,-10,4,2,'#ffe9b970')
 for(let x of [-4,3]){box(x,-8,3,4,ink);box(x,-8,2,2,white)}
 if(e.kind>=4){box(-6,-18,2,6,gold);box(5,-18,2,6,gold)}
}
export class Painter{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false})}
 coords(x,y){return {x:(x*this.canvas.width/innerWidth-this.cx)/U,y:(y*this.canvas.height/innerHeight-this.cy)/U}}
 draw(g,place,opts){
   const {canvas}=this,s=g.s,p=g.p,t=g.t
   let factor=Math.max(1.14,Math.min(innerWidth/255,innerHeight/277))
   let W=Math.round(innerWidth/factor),H=Math.round(innerHeight/factor)
   if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
   c=this.ctx;c.imageSmoothingEnabled=false
   const key=s.zone+s.d
   if(this.key!==key){this.bg=terrain(s);this.key=key}
   const x=place?12:p.x,y=place?10:p.y
   const cx=this.cx=Math.round(W/2-clamp(x*U,Math.min(W/2-24,288),Math.max(288,600-W/2)))
   const cy=this.cy=Math.round(H*.5-y*U)
   c.fillStyle='#155969';c.fillRect(0,0,W,H)
   c.save();c.translate(cx,cy);c.drawImage(this.bg,-120,-120)
   if(s.zone==='gate'){
     for(let yy=1;yy<=18;yy++)if(yy!==9&&yy!==8&&yy!==10)lily(13.45*U,yy*U,13,yy%3===0)
     if(!s.gates.includes('rescue')&&!(g.echo&&dist(g.echo,g.objs[0])<1.6))for(let j=0;j<6;j++)box(319,183+j*12,12,10,'#563c3c')
   }
   for(let k=0;k<46;k++){
     let x=(k*139%600)+Math.sin(k+t)*5,y=(k*97%462)+Math.cos(k+t)*8
     c.globalAlpha=.5+.4*Math.sin(k+t*2);box(x,y,2,2,k%3?white:'#94ffff')
   }
   c.globalAlpha=1
   const [_,tracked]=objective(g)
   const near=g.nearest
   if(place){
     const id=place.id
     if(id==='kiln')for(let j=6;j<14;j++)for(let i=8;i<16;i++){
       box(i*U-12,j*U-12,23,23,'#19313493')
     }
     let {x,y}=place
     box(x*U-12,y*U-12,47,id==='kiln'?47:23,validPlot(s,id,x,y)?'#afed74bb':'#ff645ba6')
     stand((x+.5)*U,(y+(id==='kiln'?.5:0))*U,1,()=>{thing(id,t);print(['↑','→','↓','←'][place.rotation],0,-32)})
   }
   for(const h of g.hazards){
     c.globalAlpha=.4;oval(h.x*U,h.y*U,h.r*U,h.r*U*.75,'#df232a');c.globalAlpha=1
     ring(h.x*U,h.y*U,h.r*U,'#ffb197',2);ring(h.x*U,h.y*U,h.r*U*(1-h.t/h.max),'#ff4c3a',2)
   }
   if(g.goal)ring(g.goal.x*U,g.goal.y*U,8+Math.sin(t*6)*2,white)
   for(let o of g.objs){
     if(o.hidden)continue
     stand(o.x*U,o.y*U,1,()=>{
       const sel=tracked===o
       if(o===near||sel)ring(0,0,15,sel?gold:white,1.5)
       thing(o.type,t)
       let y=-(o.type==='pad'?14:33)
       if(!place&&(sel||o===near||['book','postBoss','back','quarry','bridge','exit','finish',...npcs].includes(o.type)))print(o.name,0,y,sel?gold:white)
       if(sel&&!place)print('▼',0,y-11+Math.sin(t*4)*2,'#ffe06e',10,false)
       if(g.mining?.o===o){box(-13,6,26,4,ink);box(-12,7,Math.floor((g.mining.n+g.mining.t/.52)*8),2,gold)}
     })
   }
   if(g.echo)stand(g.echo.x*U,g.echo.y*U,1,()=>{
     c.globalAlpha=.6;frog('twin',t*3);c.globalAlpha=1;ring(0,0,15,'#a6fff7',2);print(Math.ceil(g.echo.left),0,-32,'#a6fff7')
   })
   for(const e of g.enemies)stand(e.x*U,e.y*U,e.boss?1.85:1,()=>{
      shadow(12);c.globalAlpha=e.flash>0?.4:e.kind===1&&!e.boss&&!g.scan?.54:1
      foe(e,t);c.globalAlpha=1
      if(e.boss&&!e.open)ring(0,-10,20,'#adfff7',1)
      box(-12,5,24,3,ink);box(-11,6,Math.ceil(22*e.hp/e.max),1,'#ff7663')
   })
   stand(p.x*U,p.y*U,1,()=>{
     shadow(11)
     if(!opts.calm)c.translate(0,-Math.sin(g.jump/.32*Math.PI)*18)
     if(g.immune>0&&Math.sin(t*31)<0)c.globalAlpha=.5
     frog(s.end===1?'twin':'pip',p.walk?t*20:t*2,p.dx<0?-1:1,s.wear,s.hand)
   })
   for(let f of g.effects){
     let a=1-f.life/f.max,x=f.x*U,y=f.y*U
     c.globalAlpha=Math.min(1,(1-a)*3)
     if(f.type==='pulse')ring(x,y,2+a*55,f.color,2)
     if(f.type==='text')print(f.txt,x,y-24-a*20,f.color,9)
     if(f.type==='spark')for(let i=0;i<6;i++)box(x+Math.sin(i*2)*a*23,y-10-a*(7+i*2),3,3,white)
     if(f.type==='line'||f.type==='bolt'){
       const xx=x+(f.tx*U-x)*a,yy=y+(f.ty*U-y)*a
       if(f.type==='line'){c.beginPath();c.moveTo(x,y-13);c.lineTo(xx,yy-10);c.strokeStyle=f.color;c.lineWidth=2;c.stroke()}
       oval(xx,yy-10,4,4,f.color);oval(xx-1,yy-11,2,2,white)
     }
   }
   c.restore()
   if(tracked?.x&&!place){
     const tx=tracked.x*U+cx,ty=tracked.y*U+cy
     const ax=clamp(tx,20,W-20),ay=clamp(ty,Math.min(96,H*.32),H*.74)
     if(Math.abs(tx-ax)+Math.abs(ty-ay)>23)stand(ax,ay,1,()=>{
       oval(0,0,9,9,ink);c.rotate(Math.atan2(ty-ay,tx-ax));c.fillStyle=gold;c.beginPath();c.moveTo(6,0);c.lineTo(-4,-5);c.lineTo(-2,0);c.lineTo(-4,5);c.fill()
     })
   }
 }
}
export function portrait(who){
 const temp=document.createElement('canvas'),prior=c
 temp.width=temp.height=64;c=temp.getContext('2d')
 c.fillStyle='#459c8b';c.fillRect(0,0,64,64)
 stand(32,59,2,()=>frog(who,0))
 c=prior;return temp.toDataURL()
}
