const assert=require('node:assert/strict'),fs=require('fs');
const engine=process.argv[2],root=process.env.SITE||'http://127.0.0.1:4811/test-v4902/';
(async()=>{
 const b=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WK});
 try{
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];
 p.setDefaultTimeout(90000);p.on('pageerror',e=>errors.push(e.message));
 await p.goto(root+'#settings');
 const action=id=>p.locator('[data-action="'+id+'"]').first().click();
 await action('settings-open');
 const close=()=>p.locator('dialog form button').click();
 const snap=async name=>{if(engine==='chromium')await p.screenshot({path:__dirname+'/screens/'+name+'.png'})};
 await action('about');await p.getByText('Mit Leidenschaft für Fußball entwickelt.').waitFor();
 await snap('about');await close();
 await action('manual');await p.waitForSelector('#chapters button');
 const search=p.locator('#dialog-body input'),buttons=p.locator('#chapters button');
 assert.equal(await buttons.count(),26);await snap('manual');
 await search.fill('Stadion');assert(await buttons.count()>1);await snap('search');
 await search.fill('SHA-256');assert.equal(await buttons.count(),1);
 await buttons.first().click();await snap('packages');
 const packages=[];
 for(const a of await p.locator('.sample').all()){
 const url=new URL(await a.getAttribute('href'),root);
 const res=await ctx.request.get(url.href);assert(res.ok());
 const name=url.pathname.split('/').pop(),file=fs.readFileSync(__dirname+'/../v4.9.1/muster/'+name);
 assert(file.equals(await res.body()));packages.push([name,file.toString('base64')]);
 }
 assert.equal(packages.length,4);
 await action('manual-list');assert.equal(await search.inputValue(),'SHA-256');await search.fill('');
 for(const width of [320,375,390,430,1280]){
 await p.setViewportSize({width,height:844});
 const result=await p.evaluate(()=>{
 const failures=[];
 function check(i){
 for(const el of document.querySelectorAll('html,dialog,#dialog-body,#dialog-body button,#dialog-body a,#dialog-body p,#dialog-title')){
 if(el.scrollWidth>el.clientWidth+1||el.getBoundingClientRect().right>innerWidth+1)failures.push([i,el.tagName,el.scrollWidth,el.clientWidth]);
 }
 }
 check(0);
 for(let i=0;i<26;i++){
 document.querySelectorAll('#chapters button')[i].click();
 if(!document.querySelector('#dialog-body p'))throw Error('Missing chapter '+i);
 check(i+1);document.querySelector('[data-action=manual-list]').click();
 }
 return failures;
 });
 assert.deepEqual(result,[]);console.log(engine,width,'26 chapters');
 }
 await close();
 await p.waitForSelector('[data-action=manual]');
 const status=await p.evaluate(async packages=>{
 const {core}=await import('./kernel.js');
 const types=['database','sound','graphics','stadiums'];
 for(const [name,bytes] of packages){
 const item=await core.install(new File([Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))],name),types.shift());
 if(item.key==='sound'){
 const context=new AudioContext(),audio=await context.decodeAudioData(item.files['audio/neutral.wav'].bytes.slice().buffer);
 if(!audio.duration)throw Error('audio');await context.close();
 }
 }
 const d=core.prepare(core.databases().indexOf('Muster Datenbank')),club=d.leagues('DE')[0].clubs.find(c=>c.id==='neutral-0');
 await d.create('Neutral',['DE'],'DE',club.id);
 const widths=[];
 for(const src of [club.crest,core.stadiumPhoto()]){
 const img=new Image();img.src=src;await img.decode();widths.push(img.naturalWidth);
 }
 await core.save();await core.open(core.current);
 return [core.packages().length,core.snapshot().name,widths];
 },packages);
 console.log(status);assert.equal(status[0],4);assert.equal(status[1],'Neutralstadt 1');assert.equal(status[2][1],960);
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
