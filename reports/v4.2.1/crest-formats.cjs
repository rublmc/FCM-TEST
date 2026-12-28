const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium,webkit}=require('playwright');
const path=require('node:path');
const media=process.env.CREST_FIXTURES;
const base=process.env.BASE||'http://127.0.0.1:4215/';
(async()=>{
  const images=[];
  for(const [name,type] of [['wide.png','png'],['tall.jpg','jpeg'],['regular.webp','webp']]){
    images.push('data:image/'+type+';base64,'+(await fs.readFile(path.join(media,name))).toString('base64'));
  }
  for(const [engine,browserType,options] of [['chromium',chromium,{executablePath:'/usr/bin/chromium'}],['webkit',webkit,{}]]){
    const browser=await browserType.launch(options);
    try{
      const page=await browser.newPage({viewport:{width:320,height:680}});
      await page.goto(base+'candidates/v4.2.1/');
      await page.locator('[data-action=career]').waitFor();
      const outcome=await page.evaluate(async images=>{
        const {crest,btn}=await import('./ui.js');
        const name='Sportgemeinschaft für Leibesübungen und internationale Begegnungen am Stadtrand von Frankfurt';
        const rows=[...images,null].map((image,i)=>btn(
          crest(image)+'<span class="club-choice-copy"><b>'+name+'</b><small>Ø 8,4 · 5,2 Mio. €</small></span><i>›</i>',
          'probe:'+i,{className:'list-row club-choice-row'}));
        const dlg=document.querySelector('#dialog');
        dlg.querySelector('#dialog-body').innerHTML=rows.join('');
        dlg.showModal();
        return await Promise.all([...dlg.querySelectorAll('.club-choice-row')].map(async el=>{
          const wrapper=el.querySelector('.crest');
          const picture=wrapper.querySelector('img')||wrapper.querySelector('svg');
          if(picture instanceof HTMLImageElement)await picture.decode();
          const i=picture.getBoundingClientRect(),r=wrapper.getBoundingClientRect();
          return {width:r.width,height:r.height,fit:getComputedStyle(picture).objectFit,
            inside:i.left>=r.left&&i.top>=r.top&&i.right<=r.right&&i.bottom<=r.bottom,
            labelLines:Math.round(el.querySelector('b').getBoundingClientRect().height/parseFloat(getComputedStyle(el).lineHeight)),
            arrow:el.querySelector('i').getBoundingClientRect().right<=el.getBoundingClientRect().right};
        }));
      },images);
      for(const row of outcome){
        assert.deepEqual([row.width,row.height,row.fit,row.inside,row.arrow],[38,38,'contain',true,true]);
        assert(row.labelLines>1);
      }
      const inScoreboard=await page.evaluate(async images=>{
        const {liveScore}=await import('./match.js');
        const dialog=document.querySelector('#dialog');
        dialog.querySelector('#dialog-body').innerHTML=liveScore({
          label:'Testspiel',minute:12,scorers:'',decision:'',
          match:{homeName:'Verein mit langem Namen',awayName:'Testverein',homeCrest:images[0],awayCrest:images[1],homeGoals:0,awayGoals:0}
        });
        const badges=[...dialog.querySelectorAll('.scoreboard .crest img')];
        return await Promise.all(badges.map(async img=>{
          await img.decode();
          const a=img.getBoundingClientRect(), b=img.parentElement.getBoundingClientRect();
          return a.width<=b.width+.6&&a.height<=b.height+.6;
        }));
      },images);
      assert.deepEqual(inScoreboard,[true,true]);
      console.log(engine,'PNG 1600×240, JPEG 220×1800, WebP 1200×1100 und Ersatzsymbol passen in den 38-Pixel-Rahmen. Langer Name umgebrochen. Liveticker-Anzeige mit zwei neutralen Wappen geprüft.');
    }finally{await browser.close();}
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
