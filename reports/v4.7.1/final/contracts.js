await test(async()=>{
 const G=g(),before=G.meta.currentDate;
 G.staff.co={id:'old',name:'Test',role:'co',quality:2,untilYear:2028,salary:50000};
 c.staffEnroll('co',staffCourse('co').token);
 const active=G.staff.co.workshop;
 const accept=()=>{
 n().reservation=.01;
 const fields=Object.fromEntries(c.negotiation().form.map(f=>[f.key,String(f.initial)]));
 c.submit(fields);c.submit(fields);
 };
 c.decide('staff-renew','co');accept();
 ok(G.staff.co.untilYear>2028&&G.staff.co.workshop===active,'renew');
 c.decide('staff-fire','co');ok(!G.staff.co,'fire');
 const replacement=G.staffOffers.find(x=>x.role==='co');c.decide('staff',replacement.id);accept();
 attend(active.due);educationClock(active.due);
 ok(G.staff.co.id===replacement.id&&!G.staff.co.workshop&&!staffLevel('co',active.due),'hire');
 const buyer=Object.values(G.clubs).find(a=>a.id!==G.activeClubId&&a.leagueId!==getUserLeagueId());
 buyer.budget=500000000;G.leagues[buyer.leagueId].country='US';
 const player=players()[0];
 ok(getTransferWindow().open&&!getTransferWindow(undefined,buyer.id).open,'jurisdiction');
 ok(finalizePlayerSale(player,buyer.id,100000)==='pending','registration');
 const pending=G.pendingTransfers[0];ok(pending.executeFrom==='2026-07-15','date');await core.save();await core.open(core.current);
 const B=g().clubs[buyer.id],start=B.budget;
 executePendingTransfers();ok(g().pendingTransfers.length===1,'early');
 g().meta.currentDate=pending.executeFrom;executePendingTransfers();executePendingTransfers();
 ok(B.budget===start-100000&&players(B.id).some(p=>p.id===player.id),'once');
 return ['staff & transfer',pending.executeFrom]
});
