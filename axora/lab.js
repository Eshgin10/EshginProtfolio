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
const brain=$('#brain'),wave=$('#wave'),pause=$('#pause')
let stopped=reduced,t=0,last=0,burst=-10,origin=[1080,490],pointer=null
function playback(){
 pause.classList.toggle('play',stopped)
 pause.setAttribute('aria-label',stopped?'Play animation':'Pause animation')
}
playback()
pause.onclick=()=>{stopped=!stopped;playback()}
function locate(e){let r=brain.getBoundingClientRect();return [(e.clientX-r.left)*1672/r.width,(e.clientY-r.top)*941/r.height]}
brain.onpointermove=e=>pointer=locate(e)
brain.onpointerleave=()=>pointer=null
function stimulate(p){origin=p;burst=t;if(stopped){stopped=false;playback()}}
brain.onclick=e=>stimulate(locate(e))
$('#pulse').onclick=()=>stimulate([1060,497])
// Quadratic fiber paths in the same coordinate system as the illustration.
const paths=[
 [1050,500,940,365,762,442],[1050,500,1010,406,798,526],
 [930,392,891,303,844,271],[930,392,957,215,1119,128],
 [930,392,1045,153,1290,134],[930,392,1040,237,1291,366],
 [1050,500,1082,278,1291,366],[1050,500,1186,412,1291,366],
 [1291,366,1400,240,1332,192],[1291,366,1441,356,1515,236],
 [1291,366,1523,254,1592,418],[1050,500,1313,329,1398,210],
 [1050,500,911,541,942,582],[1050,500,1064,637,997,594],
 [1050,500,1150,405,1265,618],[1265,618,1241,448,1420,406],
 [1265,618,1368,400,1550,509],[1265,618,1393,507,1496,612],
 [1265,618,1401,705,1496,612],[1265,618,1169,487,1140,607],
 [1265,618,1300,894,1553,840],[930,392,925,448,1050,500],
 [844,271,757,317,762,442],[1332,192,1323,86,1119,128]]
function network(){
 const {c,w}=canvas(brain),s=w/1672,k=Math.min(1.6,1/s)
 c.scale(s,s)
 let age=t-burst,boost=Math.max(0,1-age/2)
 function glow(x,y,r,a){
   let g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'rgba(200,255,255,'+a+')');g.addColorStop(.24,'rgba(57,245,243,'+a*.75+')');g.addColorStop(1,'rgba(27,218,244,0)')
   dot(c,x,y,r,g)
 }
 paths.forEach(([x,y,a,b,X,Y],i)=>{
  let dist=Math.hypot(x-origin[0],y-origin[1])
  let near=pointer?Math.max(0,1-Math.hypot(x-pointer[0],y-pointer[1])/250):0
  let energy=Math.max(near,exp(-((dist-age*660)**2)/36000))
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,X,Y)
  c.strokeStyle='rgba(75,247,244,'+(.18+.64*energy)+')';c.lineWidth=(1+energy*2)*k;c.stroke()
  const at=u=>[(1-u)**2*x+2*(1-u)*u*a+u*u*X,(1-u)**2*y+2*(1-u)*u*b+u*u*Y]
  let u=(t*(.29+i%5*.055)+i*.371)%1
  const p=at(u)
  line(c,series(8,v=>at(Math.max(0,u-.12*(1-v)))),'#abffffaa',2*k)
  glow(...p,18*k+energy*28,.8);dot(c,...p,2.4*k,'white')
  let r=(3+sin(t*3+i)+energy*3)*k
  glow(X,Y,r*7,.9);dot(c,X,Y,r,'white')
 })
 if(boost){
  c.strokeStyle='rgba(154,255,249,'+boost+')';c.lineWidth=2*k
  c.beginPath();c.arc(...origin,age*320,0,TAU);c.stroke()
  glow(...origin,85*k,boost)
 }
 if(pointer)glow(...pointer,80*k,.6)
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
 if(visible.has(brain)&&(!stopped||!brain.dataset.drawn)){network();brain.dataset.drawn=1}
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

