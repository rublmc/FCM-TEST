const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const engine=process.argv[2]||'chromium';
const sizes=[[320,568],[375,667],[390,844],[430,932],[480,960],[1280,720],[1440,900],[1920,1080]];
const routes=['home','start','squad','tactics','training','prep','league','calendar','office','market','finance','sponsor','stadium','academy','settings'];
const result={engine,sizes,routes,failures:[],errors:[],screens:[]};
(async()=>{
  const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
  try{
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},hasTouch:true});
    const page=await context.newPage();
    page.on('pageerror',e=>result.errors.push(e.message));
    await page.goto((process.env.BASE||'http://127.0.0.1:3000/')+'test-v3600/');
    await page.waitForSelector('[data-action=career]');
    await page.evaluate(async()=>{
      const {core}=await import('./kernel.js');
      const d=core.prepare(0);
      await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
    });
    async function check(route,width,tab){
      const overflow=await page.evaluate(()=>{
        const items=[document.documentElement,...document.querySelectorAll('#content .panel,#content .panel-body,.data-table,.data-table table,.data-table td,#dialog[open],#dialog[open] .panel')];
        return items.filter(n=>n.clientWidth&&n.scrollWidth-n.clientWidth>2)
          .map(n=>({element:n.className||n.tagName,client:n.clientWidth,scroll:n.scrollWidth,text:n.textContent.trim().slice(0,100)})).slice(0,12);
      });
      if(overflow.length)result.failures.push({route,width,tab,overflow});
    }
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height});
      for(const route of routes){
        await page.evaluate(r=>location.hash=r,route);
        await page.waitForSelector(`[data-route="${route}"] #content>*`);
        await check(route,width,'default');
        if(width===320||width===390||width===1440){
          if(width!==390||['home','market','stadium','league'].includes(route)){
            await page.screenshot({path:__dirname+'/screens/'+engine+'-'+route+'-'+width+'.png'});
            result.screens.push([route,width]);
          }
          if(width===320||width===390)for(const button of await page.locator('.tabs button').all()){
            const index=await button.getAttribute('data-action');
            await button.click();
            await check(route,width,index);
            if(width===390&&["squad","training","league"].includes(route)){
              await page.screenshot({path:__dirname+"/screens/"+engine+"-"+route+"-"+index.replace(":","-")+"-390.png"});
              result.screens.push([route,width,index]);
            }
          }
        }
      }
    }
    assert.deepEqual(result.errors,[]);
    assert.deepEqual(result.failures,[]);
  }finally{
    fs.writeFileSync(__dirname+'/layout-'+engine+'.json',JSON.stringify(result,null,2));
    await browser.close();
  }
})().catch(err=>{console.error(err.message);process.exitCode=1;});
