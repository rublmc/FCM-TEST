const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const engine=process.argv[2]||'chromium', source=process.env.FCM_PRIVATE_242_PACKAGE;
if(!source)throw Error('Provide a local import ZIP via FCM_PRIVATE_242_PACKAGE');
const runner=`
export const loopProbe={
  async prepare(file){await core.install(file,'sound');await core.preference('sound',true);},
  async start(){
    SoundFX.unlock();
    await SoundFX.ctx?.resume();
    if(!PackageAudio.play('ambience',['stadium.loop'],PackageAudio.context(null),{loop:true}))throw Error('No ambience');
  },
  stop(){PackageAudio.stopAll();},
  selected(){return PackageAudio.select('ambience',['stadium.loop'],PackageAudio.context(null))?.sound.id;}
};
`;
(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const context=await browser.newContext({serviceWorkers:'block'});
    const code=fs.readFileSync(path.join(__dirname,'../../candidates/v3.5.0/kernel.js'),'utf8');
    await context.route('**/test-v3500/kernel.js',route=>route.fulfill({contentType:'application/javascript',body:code+runner}));
    const page=await context.newPage();
    await page.goto((process.env.BASE||'http://127.0.0.1:3000/')+'test-v3500/');
    await page.waitForSelector('[data-action=career]');
    const bytes=Array.from(fs.readFileSync(source));
    await page.evaluate(async data=>{
      const {loopProbe}=await import('./kernel.js');
      await loopProbe.prepare(new File([new Uint8Array(data)],'local.zip'));
      const Native=window.Audio;
      window.observed=[];
      window.Audio=function(...args){
        const media=new Native(...args);
        if(!String(args[0]).startsWith('blob:'))return media;
        const record={media,plays:0};
        const play=media.play.bind(media);
        media.play=()=>{record.plays++;return play();};
        window.observed.push(record);
        return media;
      };
      const Ctx=window.AudioContext||window.webkitAudioContext;
      const connect=Ctx.prototype.createMediaElementSource;
      const links=new Map();
      Ctx.prototype.createMediaElementSource=function(media){
        const entry=connect.call(this,media);
        const link=entry.connect.bind(entry);
        entry.connect=node=>{links.set(media,node);return link(node);};
        return entry;
      };
      window.loopSamples=[];
      const button=document.createElement('button');
      button.textContent='Audio-Test';button.style.position='fixed';button.style.zIndex='1000';button.style.top='0';
      button.onclick=async()=>{
        await loopProbe.start();
        window.sampler=setInterval(()=>{
          window.loopSamples.push(window.observed.map(({media})=>media.paused?0:(links.get(media)?.gain.value??media.volume)));
        },25);
      };
      document.body.appendChild(button);
    },bytes);
    await page.getByText('Audio-Test',{exact:true}).click();
    assert.equal(await page.evaluate(async()=> (await import('./kernel.js')).loopProbe.selected()),'s242');
    await page.waitForFunction(()=>window.observed.reduce((n,r)=>n+r.plays,0)>=3,null,{timeout:55000});
    await page.waitForFunction(()=>window.loopSamples.slice(-1).some(g=>g.filter(x=>x>0.01).length===1),null,{timeout:3500});
    const result=await page.evaluate(async()=>{
      const overlap=window.loopSamples.filter(g=>g.filter(x=>x>0.02).length===2);
      const volume=overlap.map(g=>g.reduce((a,b)=>a+b,0));
      const first=window.observed[0].media.duration;
      const plays=window.observed.map(r=>r.plays);
      const instances=window.observed.length;
      (await import('./kernel.js')).loopProbe.stop();
      clearInterval(window.sampler);
      return {duration:first,plays,instances,overlapSamples:overlap.length,volumeMin:Math.min(...volume),volumeMax:Math.max(...volume),activeAfterStop:window.observed.filter(r=>!r.media.paused).length};
    });
    assert.equal(result.instances,2);
    assert.ok(result.plays.reduce((a,b)=>a+b)>=3);
    assert.ok(result.overlapSamples>8);
    assert.ok(result.volumeMin>=.75&&result.volumeMax<=.85);
    assert.equal(result.activeAfterStop,0);
    console.log(JSON.stringify({engine,...result}));
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
