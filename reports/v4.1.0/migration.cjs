const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const {chromium,webkit} = require('playwright');
const {serve} = require('./pwa-smoke.cjs');

const simState = `
export function migrationShape(){
  return {
    activeClubId:GameState.activeClubId,season:GameState.meta.season,
    cups:structuredClone(GameState.cups),schedule:structuredClone(GameState.schedule),
    players:GameState.players.map(p=>[p.id,p.clubId,p.rating]),world:Object.keys(GameState.worldClubs||{}).length
  };
}`;

async function candidate(browser,version,run){
    const server = await serve(version);
    const context = await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
    try{
        await context.route('**/kernel.js',async route=>{
            const response = await route.fetch();
            await route.fulfill({response,body:(await response.text())+simState});
        });
        const page = await context.newPage();
        await page.goto(server.url);
        await page.waitForSelector('[data-action=career]');
        return await run(page);
    }finally{
        await context.close();
        server.stop();
    }
}

async function main(){
    const engine = process.argv[2]||'chromium';
    const browser = engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
    try{
        const {backup,before} = await candidate(browser,'4002',async page=>{
            const before = await page.evaluate(async()=>{
                const {core,migrationShape} = await import('./kernel.js');
                const draft = core.prepare(0);
                await draft.create('Migrationsprobe 4002',['DE'],'DE',draft.leagues('DE')[0].clubs[0].id);
                await core.save();
                return migrationShape();
            });
            assert.equal(before.world,0);
            const download = page.waitForEvent('download');
            assert(await page.evaluate(async()=>{
                window.showSaveFilePicker = undefined;
                const {core} = await import('./kernel.js');
                return core.export(core.current,()=>true);
            }));
            const backup = await fs.readFile(await (await download).path(),'utf8');
            assert.equal(JSON.parse(backup).version,'4.0.2');
            return {backup,before};
        });
        await candidate(browser,'4100',async page=>{
            const after = await page.evaluate(async backup=>{
                const {core,migrationShape} = await import('./kernel.js');
                const id = await core.import(new File([backup],'old-career.json',{type:'application/json'}));
                if(!id)throw Error('Import fehlgeschlagen');
                await core.open(id);
                const first = migrationShape();
                await core.open(id);
                return {first,second:migrationShape(),origin:core.slots().find(slot=>slot.id===id).origin};
            },backup);
            assert.equal(after.origin,'copy');
            assert.deepEqual(after.first,after.second);
            assert.deepEqual(after.first,{...before,world:211});
        });
        console.log(engine,'Export 4.0.2 und Kopie 4.1.0 zweimal geöffnet, 211 Vereinsidentitäten ergänzt, Liga- und Pokalspielplan sowie Spieler-ID, Club und Stärke unverändert');
    }finally{await browser.close();}
}

main().catch(error=>{console.error(error);process.exitCode=1;});
