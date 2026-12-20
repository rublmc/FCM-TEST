const {chromium}=require('playwright');
const fs=require('fs');
const base=process.env.BASE||'http://127.0.0.1:3000/';
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
  try {
    const context=await browser.newContext({viewport:{width:320,height:568},serviceWorkers:'block'});
    const code=fs.readFileSync(__dirname+'/../../candidates/v3.1.0/kernel.js','utf8');
    await context.route('**/test-v3100/kernel.js',route=>route.fulfill({
      contentType:'application/javascript',body:code+`\nexport function addTest(title,text){addInbox('',title,text,'squad')}`
    }));
    const p=await context.newPage();
    await p.goto(base+'test-v3100/');await p.waitForSelector('[data-action=career]');
    await p.evaluate(async()=>{
      const {core:k,addTest}=await import('./kernel.js');
      await k.initialize();const d=k.prepare(0);
      await d.create('Michi',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
      const long='UnunterbrochenerVereinsUndSpielername'.repeat(65);
      addTest(long,long);
      location.hash='office';
    });
    await p.waitForSelector('[data-action="message:0"]');
    const before=await p.evaluate(()=>{
      const svg=document.querySelector('.clubbar img');
      const styles=getComputedStyle(svg);
      return {page:[document.documentElement.scrollWidth,innerWidth],clubImage:{fit:styles.objectFit,width:styles.width,height:styles.height}};
    });
    await p.click('[data-action="message:0"]');
    const dialog=await p.evaluate(()=>{
      const dlg=document.querySelector('dialog'),close=dlg.querySelector('button').getBoundingClientRect();
      return {page:[document.documentElement.scrollWidth,innerWidth],width:[dlg.scrollWidth,dlg.clientWidth],closeTop:close.top,viewportHeight:innerHeight};
    });
    fs.writeFileSync(__dirname+'/baseline.json',JSON.stringify({before,dialog},null,2));
    console.log(before,dialog);
  }finally{await browser.close()}
})();
