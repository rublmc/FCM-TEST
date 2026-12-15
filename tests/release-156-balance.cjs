const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    const result = {};
    try {
        for (const root of ['baseline','source']) {
            const page = await browser.newPage();
            const packs = JSON.parse(fs.readFileSync(root+'/Data/update_de_bl1_bl2_bl3.json'));
            await page.route('http://fcm-test.local/**', route=>{
                const name = new URL(route.request().url()).pathname.slice(1);
                if (!name) return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="de"><body></body></html>'});
                if (!/^[a-z_0-9]+\.js$/.test(name)) return route.abort();
                return route.fulfill({contentType:'application/javascript',body:fs.readFileSync(root+'/'+name,'utf8')});
            });
            await page.goto('http://fcm-test.local/');
            const files = [...fs.readFileSync(root+'/index.html','utf8').matchAll(/<script src="([^"?]+\.js)/g)].map(m=>m[1]);
            for (const file of files) await page.addScriptTag({url:'http://fcm-test.local/'+file});
            result[root] = await page.evaluate(pack=>{
                const db={clubs:{},players:[],leagues:{}};
                mergePackIntoDb(db,pack);
                Object.assign(GameState,db,{activeClubId:'fcb'});
                const uid='fcb', opp='bvb';
                const options = typeof TACTICAL_PHILOSOPHIES==='undefined' ? {balanced:['Ausgewogen']} : TACTICAL_PHILOSOPHIES;
                const tactics = GameState.tactics;
                const sample = (rates,draws) => {
                    let goals=[0,0],home=0,draw=0,away=0;
                    Math.random=seededRng(156581);
                    for(let i=0;i<draws;i++){
                        const h=poissonSample(rates.lh),a=poissonSample(rates.la);
                        goals[0]+=h; goals[1]+=a;
                        if(h>a) home++;
                        else if(h===a) draw++;
                        else away++;
                    }
                    return {goals,home,draw,away,games:draws};
                };
                const cases = [];
                for(const formation of ['4-4-2','4-3-3','5-3-2']){
                    if (!FORMATIONS[formation]) continue;
                    tactics.formation=formation;
                    const squad=prepLineupSquad(getClubPlayers(),p=>p.rating);
                    tactics.lineup=assignFormationXI(squad,getFormationSlots()).map(x=>x.p?.id || null);
                    for(const style of ['konter','ballbesitz','offensiv','defensiv']){
                        GameState.aiWorld={jobs:{[opp]:'test-coach'},coaches:{'test-coach':{clubId:opp,style}}};
                        for(const diff of [-1.4,0,1.4]) {
                            for (const id of Object.keys(options)) {
                                if (typeof applyTacticalPhilosophy==='function') applyTacticalPhilosophy(id);
                                const rate=getTacticalGoalRates(diff,uid,opp);
                                cases.push({formation,style,diff,id,rates:rate,...sample(rate,1500)});
                            }
                        }
                    }
                }
                return {version:GAME_VERSION,cases};
            },packs);
            await page.close();
        }
        assert.ok(result.baseline.cases.length>=24 && result.source.cases.length>=144);
        for(const c of result.source.cases) {
            assert.equal(c.home+c.away+c.draw,c.games);
            assert.ok(c.home>0 && c.away>0 && c.draw>0);
            assert.ok((c.goals[0]+c.goals[1])/c.games>1 && (c.goals[0]+c.goals[1])/c.games<4.2);
        }
        const byFixture=new Map();
        for(const c of result.source.cases) {
            const key=[c.formation,c.style,c.diff].join(':');
            const best=byFixture.get(key);
            const points=3*c.home+c.draw;
            if(!best || points>best.points) byFixture.set(key,{id:c.id,points});
        }
        result.winners={};
        for(const c of byFixture.values()) result.winners[c.id]=(result.winners[c.id] || 0)+1;
        result.passed=true;
        fs.writeFileSync('reports/balance.json',JSON.stringify(result,null,2));
    } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
