const assert=require('node:assert/strict');
(async()=>{
const e=process.argv[2],b=await require('playwright')[e].launch(e==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
try{
const p=await b.newPage({serviceWorkers:'block'}),errors=[];
p.on('pageerror',err=>errors.push(err.message));
const start=Date.now();
await p.addInitScript(()=>{let s=4501;Math.random=()=> (s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296});
await p.goto(process.env.BASE);await p.waitForSelector('[data-action=career]');
console.log('start',Date.now()-start);
console.log(await p.evaluate(async()=>{
const {core,clubOps}=await import('./kernel.js'),d=core.prepare(0);
await d.create('QA',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
let t=performance.now();await core.save();const save=performance.now()-t;t=performance.now();await core.open(core.current);const load=performance.now()-t;
let out={save,load};for(const opt of [{sort:'rating'},{sort:'age'},{sort:'fee'},{sort:'name',query:'an'},{sort:'rating',maxFee:2}]){
const times=[];let v;for(let i=0;i<16;i++){t=performance.now();v=clubOps.market({mode:'Spielersuche',scope:'all',...opt});times.push(performance.now()-t)}
out[JSON.stringify(opt)]=[times.sort((a,b)=>a-b)[8],v.total,v.players.map(x=>x.id).join().split('').reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,0)]}
location.hash='home';return out}));
for(let width of [375,390,430,1280]){
await p.setViewportSize({width,height:844});let times={};
for(let route of 'home squad tactics training academy prep league statistics calendar market office finance sponsor stadium settings'.split(' ')){
const t=Date.now();await p.evaluate(r=>location.hash=r,route);await p.waitForSelector('[data-route="'+route+'"]',{timeout:6000});times[route]=Date.now()-t;
const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(overflow<=1,route+' '+width+' '+overflow)}
console.log(width,JSON.stringify(times))}
assert.deepEqual(errors,[]);
}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
