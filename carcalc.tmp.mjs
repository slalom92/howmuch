import { CARS, depreciation } from './src/pages/car/cars.js'
import { KEEP, calculate, grossForNet, SALARIES } from './src/pages/car/car.js'
const man=(n)=>{n=Math.round(n);const e=Math.floor(n/10000),r=n%10000;return (e?`${e}억 `:'')+(r?`${r.toLocaleString('en-US')}만 원`:'원')}
console.log('KEEP',JSON.stringify(KEEP))
const name=c=>c.model.startsWith(c.maker)?c.model:`${c.maker} ${c.model}`
// depreciation table groups (as car-cost guide): kr/im with exact newPrice? check both approx incl/excl
for (const incl of [true,false]) for (const k of ['kr','im']) {
  const xs=CARS.filter(c=>c.kind===k&&c.newPrice&&(incl||!c.approx)).map(c=>({n:name(c),keep:c.used/c.newPrice,lost:c.newPrice-c.used}))
  const avg=xs.reduce((a,b)=>a+b.keep,0)/xs.length
  xs.sort((a,b)=>b.keep-a.keep)
  console.log(incl?'incl':'excl',k,xs.length,(avg*100).toFixed(2),xs[0].n,(xs[0].keep*100).toFixed(1),xs.at(-1).n,(xs.at(-1).keep*100).toFixed(1))
}
const gle=CARS.find(c=>c.id==='gle'); console.log('GLE lost',gle.newPrice-gle.used)
const g=CARS.find(c=>c.id==='grandeur'); console.log('grandeur lost',g.newPrice-g.used, 'used',g.used)
const s45=SALARIES.find(s=>s.id==='4500'); const month=s45.net/12; const hourly=month/209
console.log('4500 net',s45.net,'month',month,'hourly',hourly)
for (const pay of [3000,4000,4500,6000,8000,10000,12000,15000,18000,20000]) {
  const lim=pay*0.5
  const fit=CARS.filter(c=>(c.newPrice??c.used)<=lim).sort((a,b)=>(b.newPrice??b.used)-(a.newPrice??a.used))
  const fu=CARS.filter(c=>c.used<=lim)
  console.log(pay,lim,fit.length,fit[0]?name(fit[0])+' '+(fit[0].newPrice??fit[0].used):'-',fu.length)
}
for (const id of ['ray','casper','avante','k5','sonata','sportage','k8','sorento-hev','grandeur','g80','ioniq5','gv80','bmw5','modely','ev6','santafe-hev']) {
  const c=CARS.find(x=>x.id===id); const d=depreciation(c)
  console.log(id,c.newPrice,d.lost,(d.lost*10000/month).toFixed(2))
}
const over=CARS.filter(c=>(c.newPrice??c.used)>10000).map(c=>name(c)+' '+(c.newPrice??c.used)*2)
console.log('over2억',over)
