const fs=require('node:fs'),assert=require('node:assert/strict');
const engine=process.argv[2],root='candidates/v4.5.3/';
(async()=>{
 const b=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844}});
 const errors=[];p.on('pageerror',err=>errors.push(err.message));
 for(const name of ['app','office']){
 let src=fs.readFileSync(root+name+'.js','utf8');
 if(name==='app')src+='\nwindow.qaRender=render;';
 else src=src.replace('export function moodPanel(detail=false){','export function moodPanel(detail=false){if(window.qaHide)return "";');
 await p.route('**/'+name+'.js',r=>r.fulfill({contentType:'application/javascript',body:src}));
 }
 await p.goto(process.env.BASE);await p.waitForSelector('[data-action=career]');
 await p.evaluate(async()=>{
 const {core}=await import('./kernel.js'), d=core.prepare(0);
 await d.create('QA',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 location.hash='home'});
 await p.waitForSelector('.mood-grid');
 await p.evaluate(()=>document.fonts.ready.then(()=>true));
 for(const detail of [false,true]){
 if(detail){
 await p.locator('section:has(.mood-grid)').getByText(/Berichte/).first().click();
 await p.waitForSelector('[data-route=office] .mood-grid');
 }
 const result=await p.evaluate(async detail=>{
 const {moodPanel}=await import('./office.js'),{managerMood}=await import('./kernel.js');
 const before=JSON.stringify(managerMood()),a=[[],[]],panel=[];
 for(let i=0;i<24;i++){
 for(const h of i%2?[1,0]:[0,1]){
 window.qaHide=!!h;const start=performance.now();qaRender();void document.body.offsetHeight;
 if(i>=4)a[h].push(performance.now()-start);
 if(!!document.querySelector('.mood-grid')===!!h)throw Error('Control');
 }
 window.qaHide=false;const start=performance.now();for(let j=0;j<100;j++)moodPanel(detail);
 if(i>=4)panel.push((performance.now()-start)/100)
 }
 qaRender();
 const median=v=>v.sort((a,b)=>a-b)[10];
 return {stable:before===JSON.stringify(managerMood()),panel:median(panel),with:median(a[0]),without:median(a[1])}
 },detail);
 assert(result.stable);console.log(engine,detail,JSON.stringify(result))
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
