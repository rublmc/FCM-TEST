const assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
const e=process.argv[2],b=await require('playwright')[e].launch(e==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
try{
const p=await b.newPage({serviceWorkers:'block'});p.setDefaultTimeout(90000);
await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.5.5/kernel.js','utf8')+'\nexport {PackageStore,PackageAudio};'}));
await p.goto(process.env.BASE+'test-v4505/');await p.waitForSelector('[data-action=career]');
await p.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input type=file id=pack>'));
for(const [file,version] of [[process.env.V2,'2.0.0'],[process.env.V21,'2.1.0']]){
 await p.setInputFiles('#pack',file);
 const info=await p.evaluate(async()=>{
 const {core,PackageStore:s,PackageAudio:a}=await import('./kernel.js');
 await core.install(document.querySelector('#pack').files[0],'sound');
 const pack=s.get('sound');let rejected=false;
 try{await core.install(new File(['broken'],'x.zip'),'sound')}catch{rejected=true}
 await core.preference('sound',true);
 const chosen=a.select('ambience',['stadium.loop'],{});
 return [pack.manifest.version,pack.data.sounds.length,chosen?.sound.id,rejected&&s.get('sound')===pack]});
 console.log(e,info);assert.deepEqual(info,[version,362,'s242',true]);
}
await p.evaluate(async()=>{window.api=await import('./kernel.js')});
if(e==='webkit'){await p.route('http://**',r=>r.abort());assert(await p.evaluate(()=>fetch('./blocked').then(()=>false,()=>true)))}else await p.context().setOffline(true);
await p.evaluate(()=>{document.body.onclick=()=>{const sound=api.PackageStore.get('sound').data.sounds.find(s=>s.id==='s242');window.m=new Audio(api.PackageStore.url('sound',sound.file));m.play().catch(err=>window.failed=err.name)}});
await p.mouse.click(10,10);await p.waitForFunction(()=>window.failed||window.m?.currentTime>.15,null,{timeout:15000});
assert.equal(await p.evaluate(()=>window.failed),undefined);console.log('offline MP3 OK')
}finally{await b.close()}
})().catch(err=>{console.error(err.message.slice(0,350));process.exitCode=1});
