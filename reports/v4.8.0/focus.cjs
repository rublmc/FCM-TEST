const fs=require('node:fs'),assert=require('node:assert/strict');
const engine=process.argv[2];
(async()=>{
 const b=await require('playwright')[engine].launch(engine==='chromium'?{executablePath:'/usr/bin/chromium'}:{});
 try {
 const p=await b.newPage({serviceWorkers:'block'}),errors=[];
 p.setDefaultTimeout(120000);
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('candidates/v4.8.0/kernel.js','utf8')+'\nwindow.qa='+test.toString()}));
 await p.goto('http://127.0.0.1:4811/test-v4800/');await p.waitForSelector('[data-action=career]');
 console.log(engine,await p.evaluate(()=>qa()));
 for(const width of [320,375,390,430,1280]){
 await p.setViewportSize({width,height:844});
 for(const route of ['home','market','tactics','academy','settings']){
 await p.evaluate(route=>location.hash=route,route);
 await p.waitForSelector('[data-route="'+route+'"]');
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 assert(over<=0,route+width+' '+over);
 }
 console.log(engine,width);
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
async function test(){
 const assert=(a,msg)=>{if(!a)throw Error(msg)};
 const d=core.prepare(0);await d.create('Neutral',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 const G=GameState,c=Object.values(G.clubs).find(c=>c.id!==G.activeClubId&&c.stadium?.capacity&&getClubPlayers(c.id).length>21);
 assert(c,'test club');
 const sq=getClubPlayers(c.id),funds={available:0,reserve:100};
 assert(aiSquadPlan(sq.filter(p=>p.pos!=='TW'),2027,.8,funds,-100).strategy==='coverage','coverage');
 assert(aiSquadPlan(sq,2027,.8,funds,-100).strategy==='consolidate','saving');
 assert(aiSquadPlan(sq,2027,.8,funds,100).strategy==='survival','rank');
 assert(!aiCanCommit({room:100,wages:100,cash:100},100,4,0,100),'wage cap');
 const lu=getAiLineup(c.id);
 assert(lu.xi.filter(x=>x.p).length===11&&lu.bench.length===10,'lineup');
 assert(aiCareerAssessment(17,2,18,false,true).dismiss&&!aiCareerAssessment(16,18,18,false,false).dismiss,'coach');
 const old=structuredClone(c),staff=G.staff,archives=G.career.clubArchives;
 c.stadium.ticketPrice=10;c.stadium.baseCapacity=20000;c.stadium.capacity=20000;c.stadium.seated=15000;c.stadium.standing=5000;
 const plan=aiInvestmentUse(c,{capitalInvestment:4500000,net:100},{net:100}),stand=plan.stand;
 assert(stand&&stand.cost===4500000,'stadium');
 assert(!aiInvestmentUse(c,{capitalInvestment:4400000,net:100},{net:100}).stand,'no free seats');
 c.aiFinanceHistory=[plan];finishAiProjects(G.meta.currentDate);assert(c.stadium.capacity===20000,'duration');
 finishAiProjects(stand.eta);finishAiProjects(stand.eta);
 assert(c.stadium.capacity===23000&&c.budget===old.budget,'single completion');
 G.clubs[c.id]=old;
 G.staff={co:{id:'qa',name:'QA',quality:2,untilYear:2031,role:'co'}};
 const own=G.clubs[G.activeClubId],cash=own.budget,q=staffCourse('co');
 staffEnroll('co',q.token);
 assert(own.budget===cash-q.cost,'payment');
 const employee=G.staff.co;G.career.clubArchives={qa:{clubId:'qa',staff:G.staff}};G.staff=staff;
 finishAiProjects(q.due);assert(!employee.education?.length,'absence');
 employee.workshop.visit.done=true;finishAiProjects(q.due);finishAiProjects(q.due);
 assert(employee.education.length===1,'qualification');
 G.career.clubArchives=archives;
 return 'strategy, salaries, staff, stadium, coach, lineup OK';
}
