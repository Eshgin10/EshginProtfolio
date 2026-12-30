// Axora Lab | Signal recovery model
// Run with Node.js. Optional arguments: hidden units (1–16), noise percent (0–90).
// Example: node signal-model.js 6 25 > predictions.csv
const n=Number(process.argv[2]??6), noise=Number(process.argv[3]??25)
if(!Number.isInteger(n)||n<1||n>16||!(noise>=0&&noise<=90)) throw Error('Expected 1–16 units and 0–90 percent noise')
const {sin}=Math
const series=(size,fn)=>Array.from({length:size},(_,i)=>fn(i/(size-1)))
let theta,first,second,samples,epoch=0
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
 let seed=381
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
 samples=series(48,u=>[2*u-1,target(2*u-1)+random()*noise/100])
 theta=new Float64Array(3*n+1)
 first=new Float64Array(theta.length);second=new Float64Array(theta.length)
 for(let j=0;j<n;j++){
    theta[j]=1.7+random()
    theta[n+j]=random()*1.5
    theta[2*n+j]=random()*.2/Math.sqrt(n)
 }

while(epoch<limit) step()
console.log('time,clean_signal,prediction')
for(let i=0;i<=200;i++){
  const x=i/100-1
  console.log([x,target(x),predict(x)].join(','))
}
