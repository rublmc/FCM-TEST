const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, webkit } = require('playwright');

const engine = process.argv[2] || 'chromium';
const save = process.env.FCM_PRIVATE_SAVE;
const graphics = process.env.FCM_PRIVATE_GRAPHICS;
const detail = process.env.FCM_PRIVATE_RESULT;
const entry = new URL('test-v4002/', process.env.BASE || 'http://127.0.0.1:4002/');
const extra = `
export const coverage = {
  async inspect(){
    const pack=PackageStore.get('graphics');
    const map=pack.data.clubs;
    const sc=Object.keys(map).filter(id=>id.startsWith('x_')&&Object.hasOwn(map,'fr_'+id.slice(2)));
    const scImages=new Set(sc.filter(id=>id!=='x_bod_glimt').map(id=>map[id]));
    const decode=async urls=>{
      const unique=[...new Set(urls.filter(url=>typeof url==='string'))];
      for(let i=0;i<unique.length;i+=8){
        await Promise.all(unique.slice(i,i+8).map(async url=>{
          const img=new Image();img.src=url;await img.decode();
          if(!img.naturalWidth)throw Error('Grafik konnte nicht dekodiert werden');
        }));
      }
      return unique.length;
    };
    const exact=Object.keys(map).map(id=>exactClubCrest({id}));
    const original=Object.values(GameState.clubs);
    const external=Object.values(GameState.cups?.extClubs||{});
    const friendlies=Object.values(GameState.friendlyExt||{});
    const ref=GameState.referenceData||{};
    const refs=[
      ...(ref.EURO_CLUB_POOL||[]).map(([name,country])=>({id:'x_'+slugify(name),name,country,ext:true})),
      ...Object.entries(ref.AMATEUR_CLUBS||{}).flatMap(([country,names])=>names.map(name=>({id:'x_'+slugify(name),name,country,ext:true}))),
      ...[...(ref.REGIONAL_FRIENDLY_CLUBS||REGIONAL_FRIENDLY_CLUBS),...(ref.INTERNATIONAL_TOP_CLUBS||INTERNATIONAL_TOP_CLUBS)]
        .map(({name,country})=>({id:'fr_'+slugify(name),name,country,ext:true}))
    ];
    const summarize=rows=>{
      const unique=[...new Map(rows.map(club=>[club.id,club])).values()];
      const missing=unique.filter(club=>typeof clubCrestSource(club)!=='string');
      return {total:unique.length,images:unique.length-missing.length,
        missing:missing.map(({id,name,country,generatedCrest})=>({id,name,country,generated:Boolean(generatedCrest)}))};
    };
    const names=[
      {id:'x_celtic_glasgow',name:'Celtic Glasgow',country:'SC',ext:true},
      {id:'fr_celtic_glasgow',name:'Celtic Glasgow',crestCountry:'SC',country:'DE',ext:true},
      {id:'x_bod_glimt',name:'Bodø/Glimt',country:'NO',ext:true},
      {id:'x_fc_aberdeen',name:'FC Aberdeen',country:'SC',ext:true},
      {id:'fr_fc_barcelona',name:'FC Barcelona',country:'DE',ext:true},
    ];
    const draws=[];
    const originalCups=GameState.cups, originalSeason=GameState.meta.season, originalRandom=Math.random;
    try{
      for(let offset=0;offset<3;offset++){
        let seed=4002+offset;
        Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
        const year=Number(originalSeason.split('/')[0])+offset;
        GameState.meta.season=year+'/'+String(year+1).slice(-2);
        setupSeasonCompetitions();
        draws.push(summarize(Object.values(GameState.cups.extClubs)));
      }
    } finally {GameState.cups=originalCups;GameState.meta.season=originalSeason;Math.random=originalRandom;}
    return {placed:core.slots().length,origin:core.slots().find(slot=>slot.id===core.current)?.origin,
      warnings:pack.warnings.length,decoded:await decode(exact),keys:exact.length,
      pairedIds:sc.length,scottishIdentities:scImages.size,pairedImages:sc.every(id=>exactClubCrest({id})&&exactClubCrest({id:'fr_'+id.slice(2)})),
      namedImages:await decode(names.map(clubCrestSource)),
      allNamed:names.every(club=>typeof clubCrestSource(club)==='string'),
      groups:{clubs:summarize(original),external:summarize(external),friendlies:summarize(friendlies),reference:summarize(refs),
        ...Object.fromEntries(draws.map((draw,index)=>['controlledDraw'+(index+1),draw]))}};
  }
};`;

async function main(){
  assert.ok(save&&graphics&&detail,'Private lokale Dateipfade fehlen.');
  const browser=await (engine==='webkit'?webkit.launch():chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}));
  try{
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
    await context.route('**/*',async route=>{
      const url=new URL(route.request().url());
      if(url.origin!==entry.origin&&url.protocol!=='blob:')return route.abort();
      if(!url.pathname.endsWith('/kernel.js'))return route.continue();
      const response=await route.fetch();
      await route.fulfill({response,body:(await response.text())+extra});
    });
    const page=await context.newPage();
    page.setDefaultTimeout(75000);
    const errors=[];
    page.on('pageerror',()=>errors.push(true));
    page.on('dialog',dialog=>dialog.dismiss());
    await page.goto(entry.href);
    const act=name=>page.locator('[data-action="'+name+'"]').first().click();
    await act('load');
    await page.locator('input[data-import=save]').setInputFiles(save);
    await page.getByText('Kopie importiert.',{exact:false}).waitFor();
    await page.locator('[data-action^="open:"]').first().click();
    await page.locator('[data-route=home]').waitFor();
    await page.evaluate(()=>location.hash='start');
    await page.locator('[data-route=start]').waitFor();
    await act('import');
    await page.locator('input[data-import=graphics]').setInputFiles(graphics);
    await page.getByText('installiert.',{exact:false}).first().waitFor();
    const print=await page.evaluate(async ()=>(await import('./kernel.js')).coverage.inspect());
    assert.equal(print.placed,1);assert.equal(print.origin,'copy');assert.ok(print.decoded>0&&print.allNamed&&print.pairedImages);
    assert.equal(print.scottishIdentities,42);
    await page.locator('#dialog header button').click();
    let rendered=0;
    for(const route of ['home','league','league/Tabelle','league/Spielplan','league/Ergebnisse','market/Suche','report/Spielverlauf']){
      await page.evaluate(route=>location.hash=route,route);
      await page.locator('[data-route="'+route.split('/')[0]+'"] #content>*').first().waitFor();
      await page.locator('.chrome').waitFor();
      const valid=await page.evaluate(()=>Array.from(document.querySelectorAll('#content [data-crest-image]')).every(img=>/^(blob:|data:image\/)/.test(img.src)));
      assert.equal(valid,true);rendered++;
    }
    assert.deepEqual(errors,[]);
    await fs.writeFile(detail,JSON.stringify(print,null,2),{mode:0o600});
    const summary=Object.fromEntries(Object.entries(print.groups).map(([group,value])=>[group,{total:value.total,images:value.images,missing:value.missing.length}]));
    const {groups,...audit}=print;
    console.log(JSON.stringify({engine,version:browser.version(),rendered,...audit,groups:summary}));
  }finally{await browser.close()}
}
main().catch(error=>{console.error(error.name);process.exitCode=1});
