const fs=require('node:fs'),assert=require('node:assert/strict');
const engine=process.argv[2];
(async()=>{
 const b=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{executablePath:process.env.WK});
 try {
 const p=await b.newPage({serviceWorkers:'block'}),errors=[];
 p.setDefaultTimeout(75000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.9.2/kernel.js','utf8')+'\nwindow.qa='+test.toString()+';window.jobs='+jobs.toString()}));
 await p.goto('http://127.0.0.1:4811/test-v4902/');await p.waitForSelector('[data-action=career]');
 console.log(engine,await p.evaluate(()=>qa()));
 const go=async path=>{
 await p.evaluate(path=>location.hash=path,path);
 await p.waitForSelector('[data-route="'+path.split('/')[0]+'"]');
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 };
 await go('home');
 const contents=await p.locator('#content').innerText();
 assert(contents.indexOf('Aufgaben (')>0&&contents.indexOf('Aufgaben (')<contents.indexOf('Ligatabelle'));
 assert(contents.includes('QA wichtig'));
 await p.getByText('QA wichtig',{exact:false}).first().click();
 await p.getByText('Zum Spielbereich',{exact:true}).click();
 await p.waitForSelector('[data-route=office]');
 assert.equal(await p.evaluate(()=>decodeURIComponent(location.hash)),'#office/Berichte');
 await go('home');assert.equal(await p.locator('.shortcuts:not(.metrics) a').count(),6);
 await p.locator('[data-action=shortcuts]').click();
 const fields=p.locator('select[data-shortcut]');assert.equal(await fields.count(),6);
 await fields.first().selectOption(await fields.nth(1).inputValue());
 await p.locator('[data-action=save-shortcuts]').click();
 assert(await fields.first().isVisible());
 await fields.first().selectOption('office/Aufgaben');
 await p.locator('[data-action=save-shortcuts]').click();
 await p.locator('dialog[open]').waitFor({state:'hidden'});
 await p.locator('.shortcuts a[href="#office/Aufgaben"]').click();
 await p.waitForSelector('[data-route=office]');
 for(const width of [320,375,390,430,1280]){
 await p.setViewportSize({width,height:844});
 for(const route of ['home','office/Aufgaben','office/Nachrichten','office/Berichte','office/Presse','calendar/Termine','manager/Trainerprofil','settings']){
 await go(route);
 if(route==='settings')await p.locator('[data-action=settings-open]').click();
 const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 assert(over<=0,route+width+' '+over);
 }
 console.log(engine,width);
 }
 console.log(engine,await p.evaluate(()=>jobs()));
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
async function test(){
 const assert=(a,msg)=>{if(!a)throw Error(msg)};
 const d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 const g=GameState;
 const co=g.staff.co;delete g.staff.co;assert(!assistantAvailable(),'no assistant');
 const day=g.meta.currentDate;
 g.staff.co={id:'ct',role:'co',name:'QA',quality:2,untilYear:2031,salary:5000,missed:[{iso:day}]};
 assert(!assistantAvailable(day),'absence');
 g.staff.co.missed=[];g.staff.co.workshop={visit:{role:'co',iso:day,slot:'am',done:false}};
 assert(!assistantAvailable(day)&&getUpcomingOverview(21,50).some(x=>x.text.includes('Präsenz')),'course');
 delete g.staff.co.workshop;
 if(co)g.staff.co=co;else delete g.staff.co;
 let renders=0;await Promise.resolve();window.addEventListener('fcm-inbox',()=>renders++,{once:false});
 addInbox('!','QA wichtig','Vorstand bewertet das Ergebnis','coach');
 for(let i=0;i<6;i++)addInbox('!','Hinweis '+i,'Training','training');
 await Promise.resolve();assert(renders===1,'refresh count '+renders);
 g.inbox.find(x=>x.title==='QA wichtig').cat='board';
 g.inbox.find(x=>x.title==='QA wichtig').title='Ultimatum QA wichtig';
 g.meta.roundsSinceBackup=6;
 const station=getCurrentStation();station.seasons.push({season:'2025/26',league:'Test',rank:1,size:18,promoted:true,cups:['National · Halbfinale']});
 await core.save();return 'assistant, calendar, 7 messages / 1 notification';
}
async function jobs(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const g=GameState,first=g.activeClubId,original=JSON.stringify(g.tactics);
 g.intl.offers=[{nat:'DE',until:'2027-01-02'}];
 check(intlAcceptOffer('DE'),'intl offer');
 check(natCtxEnter({h:'DE',a:'FR',date:g.meta.currentDate,label:'QA'}),'national role');
 check(!assistantAvailable(),'national separation');natCtxExit();
 check(g.activeClubId===first&&JSON.stringify(g.tactics)===original,'return');
 g.career.dismissal={clubId:first};
 const offers=matchOps.careerOffers();
 check(!offers.block&&offers.offers.length&&offers.offers[0].reason,offers.block||'missing offer');
 const next=offers.offers[0].id;
 const sw=await acceptCareerOffer(next);check(sw.ok,sw.error);
 check(!(await acceptCareerOffer(next)).ok,'repeat');
 check(GameState.intl.user.nat==='DE'&&GameState.activeClubId===next,'dual role');
 const current=getCurrentStation();
 current.seasons.push({season:GameState.meta.season,rank:1,size:18,league:'Test'});
 GameState.meta.season='2027/28';GameState.cups.season=GameState.meta.season;
 // Force only the invitation for the controlled return, leave validation and saving intact.
 const market=getCareerMarketCandidates;
 getCareerMarketCandidates=()=>[{clubId:first,name:GameState.clubs[first].name,score:61,reason:'QA'}];
 try{
 const back=await acceptCareerOffer(first);check(back.ok,back.error);
 }finally{getCareerMarketCandidates=market}
 await core.open(core.current);
 check(GameState.activeClubId===first&&GameState.career.stations.length===3&&GameState.intl.user.nat==='DE','history after reload');
 return 'contract gap, offer, move, duplicate rejected, return, national role, reload';
}
