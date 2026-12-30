const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function menu(open){
  $('#links').classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',open)
  $('#menu').textContent=open?'Close':'Menu'
}
$('#menu').onclick=()=>menu(!$('#links').classList.contains('open'))
$('header').addEventListener('click',e=>{if(e.target.closest('a'))menu(false)})
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const visible=new Set()
const observer=new IntersectionObserver(entries=>entries.forEach(({target:t,isIntersecting:on})=>{
  if(on){visible.add(t);t.classList.add('seen')}else visible.delete(t)
}))
all('article,.pad h2,.bench,#people img,canvas').forEach(el=>{
  if(el.tagName!=='CANVAS')el.classList.add('reveal')
  observer.observe(el)
})
const TAU=Math.PI*2,{sin,cos,exp}=Math, mint='#97efe6'
function canvas(el){
 const w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio,2,2100/w)
 if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){
   el.width=Math.round(w*d);el.height=Math.round(h*d)
 }
 const c=el.getContext('2d')
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
 return {w,h,c}
}
function line(c,points,color,width=1){
 c.beginPath()
 for(let p of points)c.lineTo(...p)
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function dot(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i))
// The whole hero is one interactive surface, including the space behind navigation.
const hero=$('#top'),brain=$('#brain'),wave=$('#wave'),pause=$('#pause')
let stopped=reduced,t=0,last=0,burst=-10,origin=[0,0],pointer=null,view
let seed=5279
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function playback(){
 pause.classList.toggle('play',stopped)
 pause.setAttribute('aria-label',stopped?'Play animation':'Pause animation')
}
playback()
pause.onclick=()=>{stopped=!stopped;playback()}
function locate(e){let r=hero.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
hero.onpointermove=e=>pointer=locate(e)
hero.onpointerleave=hero.onpointercancel=()=>pointer=null
hero.onpointerup=e=>{if(e.pointerType==='touch')pointer=null}
function stimulate(p){
 origin=p;burst=t
 if(stopped){stopped=false;playback()}
}
hero.addEventListener('click',e=>{
 if(e.target.closest('button,a'))return
 stimulate(locate(e))
})
$('#pulse').onclick=()=>stimulate([view.x+425*view.s,view.y+340*view.s])

// Projected outlines of the cerebral hemispheres, cerebellum and brainstem.
const anatomy=[
'M48 406 C22 394 19 353 32 326 Q20 287 54 254 Q51 216 98 188 Q108 146 160 134 Q183 98 218 99 Q247 55 308 62 Q349 28 394 44 Q460 14 502 43 Q555 27 602 65 Q653 57 688 106 Q746 104 768 162 Q820 182 818 226 Q860 251 854 295 Q893 345 868 389 Q881 428 838 452 Q819 486 773 473 Q730 463 687 480 Q641 464 608 485 Q574 519 515 510 Q475 552 425 532 Q395 560 355 540 Q301 537 292 495 Q263 483 281 444 Q308 397 373 386 Q431 367 485 372 Q394 343 302 403 Q252 450 198 422 Q170 456 125 429 Q72 448 48 406Z',
'M557 523 Q587 488 620 493 Q659 477 692 491 Q728 469 768 493 Q803 505 793 538 Q810 576 769 598 Q750 626 712 616 Q682 651 640 625 Q608 637 583 602 Q540 587 557 523Z',
'M444 546 Q498 548 526 519 L548 525 Q531 593 606 704 L555 715 Q510 653 481 626 Q450 605 461 566Z']
const folds=[
'M69 327 Q98 268 189 308 T369 275 Q426 250 481 267',
'M164 137 Q222 125 239 187 T347 223',
'M399 48 Q437 98 397 153 T410 231',
'M505 48 Q559 122 501 192 T479 299',
'M694 127 Q614 111 587 186 T542 301',
'M803 232 Q743 207 696 255 T553 312',
'M827 409 Q796 339 697 367 T559 402',
'M341 511 Q353 441 437 436 T575 385']
const mask=new Path2D(anatomy.join(' '))
function trace(d){
 let p=document.createElementNS('http://www.w3.org/2000/svg','path')
 p.setAttribute('d',d);let l=p.getTotalLength()
 return series(Math.ceil(l/3),u=>{let v=p.getPointAtLength(u*l);return [v.x,v.y]})
}
const edge=anatomy.map(trace),sulci=folds.map(trace)
function glow(c,x,y,r,a,rgb='66,216,255'){
 let g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'rgba('+rgb+','+a+')')
 g.addColorStop(.26,'rgba('+rgb+','+a*.36+')')
 g.addColorStop(1,'rgba('+rgb+',0)')
 dot(c,x,y,r,g)
}
function branch(c,x,y,a,len,depth,size){
 let pts=[[x,y]]
 for(let j=0;j<7;j++){
   a+=(rand()-.5)*.81
   x+=cos(a)*len/7;y+=sin(a)*len/7
   pts.push([x,y])
   if(depth&&j===4)branch(c,x,y,a+(rand()<.5?-1:1)*(.4+rand()),len*.61,depth-1,size*.58)
 }
 line(c,pts,'#99deee',size)
 dot(c,x,y,size*1.1,'#e1ffff')
 if(depth)branch(c,x,y,a,len*.62,depth-1,size*.64)
}
function neuron(c,x,y,r){
 for(let j=0;j<7;j++){
   let a=(j+rand()*.65)*TAU/7
   branch(c,x,y,a,r*(3+rand()*3),2,r*.18)
   c.beginPath();c.moveTo(x-r*.76*sin(a),y+r*.76*cos(a))
   c.quadraticCurveTo(x,y,x+cos(a)*r*3,y+sin(a)*r*3)
   c.lineTo(x+r*.76*sin(a),y-r*.76*cos(a));c.fillStyle='#beefff';c.fill()
 }
 glow(c,x,y,r*6,.65)
 dot(c,x,y,r,'#cdfbff');dot(c,x,y,r*.54,'white')
}
// Cache fine dendrites at three depths. Signals travel along the same curves used to build the graph.
function layer(depth){
 let sheet=document.createElement('canvas'),d=1.5
 sheet.width=960*d;sheet.height=780*d
 let c=sheet.getContext('2d');c.scale(d,d)
 let nodes=[],links=[]
 for(let j=0;j<[1250,530,114][depth];j++){
  let x=rand()*900,y=rand()*720
  if(!c.isPointInPath(mask,x*d,y*d)){j--;continue}
  nodes.push({x,y,r:1+rand()**3*(1+depth*2.7)})
 }
 c.translate(30,30)
 c.lineCap=c.lineJoin='round'
 if(depth===0){
   c.fillStyle='#09334b';c.fill(mask)
   c.save();c.clip(mask)
   for(let j=0;j<100;j++)glow(c,rand()*900,rand()*620,50+rand()*130,.15)
   for(let j=0;j<8800;j++){
    dot(c,rand()*900,rand()*720,rand()*1.25,'#ccf6ff70')
   }
   c.restore()
 }
 for(let p of nodes){
  let near=[]
  for(let q of nodes){
   let dx=p.x-q.x,dy=p.y-q.y,l=dx*dx+dy*dy
   if(l>0&&l<[2600,7300,24200][depth])near.push([q,l])
  }
  near.sort((a,b)=>a[1]-b[1])
  for(let [q,l] of near.slice(0,depth===2?5:7)){
   if(q.x<p.x)continue
   let bend=(rand()-.5)*.72
   let a=(q.x+p.x)/2+(q.y-p.y)*bend,b=(q.y+p.y)/2+(p.x-q.x)*bend
   c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo(a,b,q.x,q.y)
   c.strokeStyle=['#a2e3ff66','#c4f6ff96','#bfedffb8'][depth];c.lineWidth=.55+depth*.37;c.stroke()
   if(depth&&rand()<(depth===2?.76:.09))links.push({p,q,a,b,speed:.28+rand()*.69,phase:rand()})
  }
 }
 if(depth===1){
  for(let pts of [...edge,...sulci]){
   let outer=edge.includes(pts)
   for(let j=0;j<13;j++){
    let off=(rand()-.5)*(outer?16:27)
    line(c,pts.map(([x,y],i)=>[x+off*sin(i*.08)+rand()*3,y+off*cos(i*.09)+rand()*3]),outer?'#c2f0ff52':'#9edcf641',.74)
   }
   for(let [x,y] of pts){
    dot(c,x+rand()*14-7,y+rand()*14-7,rand()*2,'#dafbffd0')
   }
  }
 }
 for(let {x,y,r} of nodes){
   if(depth===2&&r>2.65)neuron(c,x,y,r)
   else dot(c,x,y,r,'#cdf7ff')
 }
 return {sheet,links,nodes}
}
const layers=[0,1,2].map(layer)
const dust=series(170,()=>[rand(),rand(),rand()])
let mx=0,my=0,ambient
function backdrop(w,h){
 const sheet=document.createElement('canvas')
 sheet.width=w;sheet.height=h
 const c=sheet.getContext('2d')
 for(let j=0;j<26;j++){
  c.globalAlpha=.05+rand()*.14
  neuron(c,rand()*w,rand()*h,4+rand()*17)
 }
 return sheet
}
function network(){
 const {c,w,h}=canvas(brain),mobile=w<=820
 const tablet=mobile&&w>520
 const s=mobile?Math.min(w/923,tablet?(h-525)/720:(h-365)/800):Math.min(w*.554/900,(h-188)/720)
 const x=(mobile ? .5 : .704)*w-450*s,y=(mobile?(h+(tablet?351:285))/2:h*.507)-360*s
 view={x,y,s}
 const age=t-burst,boost=Math.max(0,1-age/2)
 mx+=((pointer?pointer[0]/w-.5:0)-mx)*.095
 my+=((pointer?pointer[1]/h-.5:0)-my)*.095
 if(!ambient||ambient.width!==w||ambient.height!==h)ambient=backdrop(w,h)
 c.globalAlpha=mobile ? .28 : .49; c.drawImage(ambient,-24+mx*38,-24+my*38,w+48,h+48)
 c.globalAlpha=1; if(pointer)glow(c,...pointer,Math.min(w*.49,310),.32)
 if(boost)glow(c,...origin,180,boost*.48)
 for(let [u,v,r] of dust){
   let px=w*u+sin(t*.32+v*20)*12+mx*r*40,py=h*v+cos(t*.32+u*30)*14+my*r*40
   let hot=pointer?Math.max(0,1-Math.hypot(px-pointer[0],py-pointer[1])/180):0
   c.globalAlpha=Math.min(1,.09+r*.38+hot*.5)
   if(hot>.24)line(c,[pointer,[px,py]],"rgba(127,246,255,"+hot*.48+")",.8)
   dot(c,px,py,.35+r*1.1+hot,'#bdedff')
 }
 c.globalAlpha=1
 c.translate(x,y);c.scale(s,s)
 for(let [depth,{sheet,links,nodes}] of layers.entries()){
   c.save()
   let dx=(depth-1)*(mx*28+sin(t*.52)*3),dy=(depth-1)*(my*26+cos(t*.41)*3)
   c.translate(dx,dy)
   c.globalAlpha=[.86,.8,.93][depth];c.drawImage(sheet,-30,-30,960,780)
   c.globalAlpha=1
   const fx=pointer?(pointer[0]-x)/s-dx:-1000,fy=pointer?(pointer[1]-y)/s-dy:-1000
   const bx=(origin[0]-x)/s-dx,by=(origin[1]-y)/s-dy
   if(depth===2)for(let {x:X,y:Y,r} of nodes){
     let heat=Math.max(0,1-Math.hypot(X-fx,Y-fy)/167,boost*(1-Math.abs(Math.hypot(X-bx,Y-by)-age*590)/110))
     let power=.28+.18*sin(t*2+X)+heat*.55
     if(r>3||heat>.2){
       glow(c,X,Y,(6+heat*8)*r,power,'38,232,251')
       dot(c,X,Y,r*(.5+heat*.86),'#efffff')
     }
   }
   for(let {p,q,a,b,speed,phase} of links){
    let u=(phase+t*speed)%1
    let heat=Math.max(0,1-Math.hypot(a-fx,b-fy)/185,boost*(1-Math.abs(Math.hypot(a-bx,b-by)-age*590)/185))
    if(phase>.35&&heat===0)continue
    if(heat>.05){
      c.globalAlpha=heat*.95
      c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo(a,b,q.x,q.y)
      c.strokeStyle="#4effed";c.lineWidth=2.4;c.stroke()
    }
    let at=v=>[(1-v)**2*p.x+2*v*(1-v)*a+v*v*q.x,(1-v)**2*p.y+2*v*(1-v)*b+v*v*q.y]
    let [X,Y]=at(u)
    c.globalAlpha=Math.min(1,.58+heat)
    line(c,[at(Math.max(0,u-.28)),at(Math.max(0,u-.14)),[X,Y]],heat?'#52fff3':'#abf9ff',1.8+heat*2)
    glow(c,X,Y,12+heat*20,.95,'17,255,235')
    dot(c,X,Y,1.9+heat*2,'white')
   }
   c.restore()
 }
 const q=canvas(wave)
 line(q.c,series(100,u=>[u*q.w,q.h/2+(sin(60*u+t*4)+.48*cos(116*u-t*5))*(2+(9+boost*6)*exp(-((u-.5)**2)*28))]),mint,1.3)
}

const topics=all('article canvas')
function art(el,i,t){
 const {w,h,c}=canvas(el)
 c.translate(w*.5,h*.5)
 const r=Math.min(w*.44,h*.79)
 for(let j=0;j<39;j++){
   let f=j/38,angle=f*TAU
   const pts=series(111,u=>{
    if(!i)return [(u-.5)*2*r,r*(.39*sin(u*9+t+f*3)*sin(Math.PI*u)+.2*(f-.5))]
    let a=TAU*u,b=a+t*.35
    if(i===1)return [r*.61*(cos(a)*cos(angle)-sin(a)*.34*sin(angle)),r*.47*(cos(a)*sin(angle)+sin(a)*.34*cos(angle)+.23*sin(3*b))]
    return [r*(.44*cos(a)+.98*(f-.5)),r*(.32*sin(a)+.16*sin(f*6+t))]
   })
   line(c,pts,'rgba(0,76,93,'+(.24+.44*f)+')',.85)
   if(j%8===0)dot(c,...pts[Math.floor((t*15+j*2)%110)],3,'#0a7976')
 }
}
const steps=all('.steps button'),method=$('#method'),seq=$('#sequence')
const captions=[
 'We add random noise to a known sine wave. Each dot stands for one sensor reading in this synthetic experiment.',
 'Time goes in on the left. Six hidden units combine their responses to predict the signal on the right.',
 'A single unit can only rise or fall. Combining several lets the model recover both the peak and the trough.'
]
let stage=-1,phase=0
function scrollStep(){
 const d=method.offsetHeight-$('.sticky').offsetHeight
 phase=Math.min(1,Math.max(0,-method.getBoundingClientRect().top/d))
 const index=Math.min(2,Math.floor(phase*3))
 $('.track div').style.transform='scaleX('+(.03+.97*phase)+')'
 if(stage===index)return
 stage=index
 steps.forEach((b,i)=>{b.classList.toggle('active',i===stage);b.setAttribute('aria-pressed',i===stage)})
 $('#fig').textContent='Fig. 0'+(index+1)+' / '+steps[index].querySelector('span').textContent
 $('#caption').textContent=captions[index]
 if(!reduced)$('figcaption').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:420})
}
steps.forEach((b,i)=>b.onclick=()=>scrollTo(0,method.offsetTop+(method.offsetHeight-$('.sticky').offsetHeight)*[0,.5,1][i]))
addEventListener('scroll',scrollStep,{passive:true});addEventListener('resize',scrollStep);scrollStep()
function sequence(t){
 const {w,h,c}=canvas(seq)
 const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 const m=smooth((phase-.235)*5)*(1-smooth((phase-.56)*5)),end=smooth((phase-.56)*5)
 const point=x=>[w*(.04+.92*x),h*(.5-.29*sin(x*TAU))]
 const nodes=series(6,v=>[w*.5,h*(.09+.82*v)])
 for(let v=0;v<=10;v++)line(c,[[0,v*h/10],[w,v*h/10]],'#ffffff12')
 c.globalAlpha=m
 nodes.forEach(([x,y],j)=>{
   const a=[w*.12,h*.5],b=[w*.88,h*.5]
   line(c,[a,[x,y],b],'#91f7f092',1.3)
   let u=(t*.55+j/6)%1
   dot(c,a[0]+u*w*.76,h/2+(y-h/2)*(1-Math.abs(2*u-1)),4,mint)
   dot(c,x,y,10,'#196474')
 })
 for(let x of [.12,.88])dot(c,x*w,h/2,11,mint)
 c.globalAlpha=1
 series(48,(u,i)=>{
  let [x,y]=point(u),[X,Y]=nodes[i%6]
  dot(c,x+(X-x)*m,(y+h*.12*sin(i*84.2+t*.4))*(1-m)+Y*m,3+m*2,'rgba(184,240,245,'+(1-end*.55)+')')
 })
 if(end){c.globalAlpha=end;line(c,series(160,point),mint,3);dot(c,...point(t*.18%1),6,'white')}
}
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(!stopped)t+=dt
 if(now-lastPaint>32&&visible.has(brain)&&(!stopped||!brain.dataset.drawn)){network();brain.dataset.drawn=1}
 if(now-lastPaint>32){
   topics.forEach((el,i)=>{if(visible.has(el))art(el,i,t)})
   if(visible.has(seq))sequence(t)
   lastPaint=now
 }
 requestAnimationFrame(frame)
}
let lastPaint=-100
addEventListener('resize',()=>delete brain.dataset.drawn)
requestAnimationFrame(frame)
