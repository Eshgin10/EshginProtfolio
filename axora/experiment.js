// A 1 → n → 1 regression network, trained locally using full-batch Adam.
(()=>{
const width=$('#width'),noise=$('#noise'),chart=$('#chart'),train=$('#train')
let n,theta,first,second,samples,epoch,running
const limit=1200
const target=x=>sin(Math.PI*(x+1))
function predict(x,hidden){
 let y=theta[3*n]
 for(let j=0;j<n;j++){
   let h=Math.tanh(theta[j]*x+theta[n+j])
   y+=theta[2*n+j]*h
   if(hidden)hidden[j]=h
 }
 return y
}
function step(){
 const g=new Float64Array(theta.length),hidden=new Float64Array(n)
 for(const [x,y] of samples){
   const d=2*(predict(x,hidden)-y)/samples.length
   for(let j=0;j<n;j++){
     let a=d*theta[2*n+j]*(1-hidden[j]**2)
     g[j]+=a*x;g[n+j]+=a;g[2*n+j]+=d*hidden[j]
   }
   g[3*n]+=d
 }
 epoch++
 let lr=.026*Math.sqrt(1-.999**epoch)/(1-.9**epoch)
 for(let j=0;j<theta.length;j++){
    first[j]=.9*first[j]+.1*g[j]
    second[j]=.999*second[j]+.001*g[j]**2
    theta[j]-=lr*first[j]/(Math.sqrt(second[j])+1e-8)
 }
}
function draw(){
 const {w,h,c}=canvas(chart)
 const point=(x,y)=>[8+(w-16)*(1+x)/2,h*(.5-y*.235)]
 for(let i=0;i<13;i++)line(c,[[8+i*(w-16)/12,0],[8+i*(w-16)/12,h]],'#ffffff12')
 for(let j=-2;j<=2;j++)line(c,[point(-1,j),point(1,j)],j?'#ffffff1d':'#ffffff55')
 c.setLineDash([5,5])
 line(c,series(201,u=>point(u*2-1,target(u*2-1))),'#ffffffc0',1.4)
 c.setLineDash([])
 for(let p of samples)dot(c,...point(...p),3,'#ffbc83')
 let err=0
 line(c,series(201,u=>{
    let x=u*2-1,y=predict(x)
    err+=(y-target(x))**2/201
    return point(x,y)
 }),mint,3)
 $('#epoch').value=epoch
 $('#error').value=err.toFixed(4)
}
function state(on){
 running=on
 $('#status').textContent=epoch===limit?'Run complete':on?'Training':'Paused'
 train.textContent=epoch===limit?'Replay':on?'Pause':'Resume'
}
function start(){
 n=+width.value
 $('#count').value=n;$('#level').value=noise.value+'%'
 let seed=381
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
 samples=series(48,u=>[2*u-1,target(2*u-1)+random()*noise.value/100])
 theta=new Float64Array(3*n+1)
 first=new Float64Array(theta.length);second=new Float64Array(theta.length)
 for(let j=0;j<n;j++){
    theta[j]=1.7+random()
    theta[n+j]=random()*1.5
    theta[2*n+j]=random()*.2/Math.sqrt(n)
 }
 epoch=0;state(true);draw()
}
width.oninput=noise.oninput=start
train.onclick=()=>epoch===limit?start():state(!running)
$('#reset').onclick=()=>{width.value=6;noise.value=25;start()}
const scan=$('.scan')
observer.observe(scan)
new ResizeObserver(draw).observe(chart)
start()
setInterval(()=>{
 if(!running||(!visible.has(chart)&&!visible.has(scan))||document.hidden)return
 for(let j=0;j<3&&epoch<limit;j++)step()
 draw()
 if(epoch===limit)state(false)
},40)
})()
