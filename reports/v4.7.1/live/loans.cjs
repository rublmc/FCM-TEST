const fs=require('fs'),assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path');
const root=path.resolve('live-new');
const [engine]=process.argv.slice(2);
const {chromium,webkit}=require('playwright');
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),name=u.pathname.slice('/FCM/'.length)||'index.html';if(!u.pathname.startsWith('/FCM/')||name.includes('..'))return res.writeHead(404).end();try{res.writeHead(200,{'Content-Type':types[path.extname(name)]||'application/octet-stream'}).end(fs.readFileSync(path.join(root,name)))}catch{res.destroy()}});
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const b=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.route('**/kernel.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(root,'kernel.js'),'utf8')+'\nObject.assign(window,{g:()=>GameState,core,players:getClubPlayers,getTransferWindow,finalizeLoanIn,applyRivalLoan,executePendingTransfers,returnLoanedPlayers,loanBorrowerShare,aiPayrollByClub,getUserPayroll,closeDate,finishSeasonAndAdvance,getUserLeagueId});'}));
 await p.goto('http://127.0.0.1:'+server.address().port+'/FCM/start.html');
 await p.waitForSelector('[data-action=career]');
 await p.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<input type=file id=pack>'));
 await p.setInputFiles('#pack','test/fixtures/v2.3.0/neutral-database.zip');
 await p.evaluate(async()=>{await core.install(document.querySelector('#pack').files[0],'database');document.querySelector('#pack').remove();const d=core.prepare(0);await d.create('Loan-QA',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);});
 const result=await p.evaluate(async()=>{
 const ok=(x,m)=>{if(!x)throw Error(m)};
 const G=g(),uid=G.activeClubId,league=G.clubs[uid].leagueId;
 const owner=Object.values(G.clubs).find(x=>x.id!==uid&&x.leagueId!==league&&players(x.id).length>3);
 const buyer=Object.values(G.clubs).find(x=>x.id!==uid&&x.id!==owner.id&&x.leagueId!==league&&x.leagueId!==owner.leagueId&&players(x.id).length<35);
 ok(owner&&buyer,'neutral clubs across leagues');
 const reports=[];
 for(const [country,when,start] of [['EN','2026-06-20','2026-06-20'],['BR','2026-07-06','2026-07-10'],['US','2026-07-06','2026-07-15']]){
   const W=g(),o=W.clubs[owner.id],b=W.clubs[buyer.id];W.meta.profile='DE';W.meta.currentDate=when;W.leagues[o.leagueId].country='DE';W.leagues[b.leagueId].country=country;b.budget=500000000;
   const player=players(o.id).find(x=>!x.loanFrom&&!x.pendingMove),id=player.id,ownerBefore=o.budget,buyerBefore=b.budget,originalSalary=player.salary;
   const fee=100000,share=.4,salary=200000;
   const oldPayroll=aiPayrollByClub(),oldO=oldPayroll.get(o.id)||0,oldB=oldPayroll.get(b.id)||0;
   applyRivalLoan(player,{clubId:b.id,fee,share,salary},o.id);
   if(start!==when){
      ok(player.clubId===o.id&&player.pendingMove,'pending');
      const pending=W.pendingTransfers.find(x=>x.playerId===id);ok(pending?.executeFrom===start,'registration '+country+': '+pending?.executeFrom);
      await core.save();await core.open(core.current);
      executePendingTransfers();ok(g().pendingTransfers.some(x=>x.playerId===id),'no early loan');
      g().meta.currentDate=start;executePendingTransfers();executePendingTransfers();
   }
   const R=g(),q=R.players.find(x=>x.id===id),O=R.clubs[o.id],B=R.clubs[b.id];ok(q.clubId===B.id&&q.loanFrom===O.id&&!q.pendingMove,'loan started '+country);
   ok(O.budget===ownerBefore+fee&&B.budget===buyerBefore-fee,'fee once '+country);
   ok(loanBorrowerShare(q)===share&&q.salary===salary,'salary terms');
   const payroll=aiPayrollByClub();ok(Math.abs((payroll.get(O.id)||0)-(oldO-originalSalary+salary*(1-share)))<.01,'owner payroll');ok(Math.abs((payroll.get(B.id)||0)-(oldB+salary*share))<.01,'buyer payroll');
   await core.save();await core.open(core.current);const saved=g().players.find(x=>x.id===id);ok(saved.loanFrom===O.id&&saved.clubId===B.id&&saved.loanShare===share,'reload');
   g().meta.currentDate=closeDate();const returned=returnLoanedPlayers();ok(returned>=1,'return');const back=g().players.find(x=>x.id===id);ok(back.clubId===O.id&&!back.loanFrom&&back.salary===originalSalary,'return/base wage');ok(returnLoanedPlayers()===0,'no duplicate return');
   reports.push({country,start,fee,share,return:closeDate(),reload:true});
 }
 // User incoming loan from different-season owner, registration only upon opening.
 const W=g(),o=W.clubs[owner.id],u=W.clubs[uid];W.meta.profile='DE';W.meta.currentDate='2026-12-15';W.leagues[o.leagueId].country='BR';u.budget=500000000;
 const player=players(o.id).find(x=>!x.loanFrom&&!x.pendingMove),id=player.id,old=u.budget,other=o.budget,oldSalary=player.salary,oldPay=getUserPayroll();
 ok(finalizeLoanIn(player,80000,.5,0,0,20000)==='pending','incoming queued');await core.save();await core.open(core.current);executePendingTransfers();ok(g().players.find(x=>x.id===id).clubId===o.id,'incoming early');
 g().meta.currentDate='2027-01-01';executePendingTransfers();executePendingTransfers();
 const q=g().players.find(x=>x.id===id);ok(q.clubId===uid&&q.loanFrom===o.id&&q.loanShare===.5,'incoming executed');
 ok(g().clubs[uid].budget===old-100000&&g().clubs[o.id].budget===other+80000,'incoming fees once');ok(Math.abs(getUserPayroll()-oldPay-oldSalary*.5)<.01,'user wage split');
 await core.save();await core.open(core.current);ok(g().players.find(x=>x.id===id).loanFrom===o.id,'incoming reload');
 const end=closeDate(),S=g(),O=S.clubs[o.id],B=S.clubs[buyer.id];S.meta.currentDate=end;S.leagues[B.leagueId].country='US';B.budget=500000000;
 const future=players(O.id).find(x=>x.id!==id&&!x.loanFrom&&!x.pendingMove),futureId=future.id;
 applyRivalLoan(future,{clubId:B.id,fee:100000,share:.5,salary:200000},O.id);
 const pending=S.pendingTransfers.find(x=>x.playerId===futureId);ok(pending?.executeFrom==='2027-07-15','future signed move');
 S.meta.phase='season';finishSeasonAndAdvance();
 const after=g();ok(after.meta.currentDate>end,'new season');ok(after.players.find(x=>x.id===id)?.clubId===o.id,'season return owner');ok(after.pendingTransfers.some(x=>x.playerId===futureId&&x.executeFrom==='2027-07-15'),'future agreement retained');
 await core.save();await core.open(core.current);ok(g().pendingTransfers.some(x=>x.playerId===futureId),'future agreement reload');
 return {ai:reports,incoming:{start:'2027-01-01',return:end,fee:80000,bonus:20000,share:.5,reload:true},seasonRollover:{next:g().meta.currentDate,future:'2027-07-15',retained:true},model:'shared world season'};
 });
 assert.deepEqual(errors,[]);console.log(JSON.stringify({engine,...result}));
 }finally{await b.close();server.close();server.closeAllConnections();}
})().catch(e=>{console.error(e);process.exit(1)});
