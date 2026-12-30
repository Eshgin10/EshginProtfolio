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
all('article,.stage,.pad h2,.bench,#people img,canvas').forEach(el=>{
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

const film=$('#film'),pause=$('#pause'),clips=all('.clips button')
const cuts=[0,370/30,38.1]
let t=0,last=0,stopped=reduced
function playback(){
 pause.classList.toggle('play',film.paused)
 pause.setAttribute('aria-label',film.paused?'Play video':'Pause video')
}
function playFilm(){film.play().catch(playback)}
film.onplay=film.onpause=playback
pause.onclick=()=>film.paused?playFilm():film.pause()
if(reduced){film.autoplay=false;film.pause()}else playFilm()
playback()
function updateScene(){
 const time=film.currentTime
 const index=time<cuts[1]?0:time<cuts[2]?1:2
 film.classList.toggle('molecules',index===2)
 clips.forEach((b,i)=>{
   b.setAttribute('aria-pressed',i===index)
   const end=cuts[i+1]||film.duration||48.1
   b.style.setProperty('--progress',Math.max(0,Math.min(1,(time-cuts[i])/(end-cuts[i]))))
 })
}
film.ontimeupdate=film.onseeked=updateScene
clips.forEach((b,i)=>b.onclick=()=>{film.currentTime=cuts[i];updateScene()})
updateScene()
if(!reduced)$('#top').onpointermove=e=>{
 const r=film.getBoundingClientRect()
 film.style.objectPosition=(50+5*(e.clientX/r.width-.5))+'% '+(50+5*((e.clientY-r.top)/r.height-.5))+'%'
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
all('.stage').forEach(card=>{
 const button=card.querySelector('button'),copy=card.querySelector('p')
 function expand(open){
  button.setAttribute('aria-expanded',open)
  card.classList.toggle('expanded',open)
  copy.hidden=!open
 }
 button.onclick=()=>expand(copy.hidden)
 button.onkeydown=e=>{if(e.key==='Escape')expand(false)}
})
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(!stopped)t+=dt
 if(!film.paused)film.classList.toggle("molecules",film.currentTime>=cuts[2])

 if(now-lastPaint>32){
   topics.forEach((el,i)=>{if(visible.has(el))art(el,i,t)})
   
   lastPaint=now
 }
 requestAnimationFrame(frame)
}
let lastPaint=-100

requestAnimationFrame(frame)

const archive=$('#archive'),paperBack=$('#back-paper'),paperNext=$('#next-paper')
const papers=[...archive.children]
function spacing(){return papers[1].offsetLeft-papers[0].offsetLeft}
function showRange(){
 const span=Math.max(1,Math.round((archive.clientWidth+parseFloat(getComputedStyle(archive).columnGap))/spacing()))
 const first=Math.max(0,Math.min(papers.length-span,Math.round(archive.scrollLeft/spacing())))
 const label=(span===1?first+1:(first+1)+'–'+(first+span))+' / '+papers.length
 if($('#range').textContent!==label)$('#range').textContent=label
 paperBack.disabled=archive.scrollLeft<2
 paperNext.disabled=archive.scrollWidth-archive.clientWidth-archive.scrollLeft<2
}
function movePaper(delta){
 archive.scrollTo({left:(Math.round(archive.scrollLeft/spacing())+delta)*spacing(),behavior:reduced?'instant':'smooth'})
}
paperBack.onclick=()=>movePaper(-1)
paperNext.onclick=()=>movePaper(1)
archive.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
 e.preventDefault()
 const delta=e.key==='Home'?-papers.length:e.key==='End'?papers.length:e.key==='ArrowRight'?1:-1
 if(e.target===archive)movePaper(delta)
 else{
  const index=papers.indexOf(e.target.closest('details'))
  papers[Math.max(0,Math.min(papers.length-1,index+delta))].querySelector('summary').focus()
 }
})
archive.addEventListener('scroll',showRange,{passive:true})
new ResizeObserver(showRange).observe(archive)
showRange()
