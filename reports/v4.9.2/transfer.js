console.log(await p.evaluate(async()=>{
 const G=g(),buyer=Object.values(G.clubs).find(a=>a.leagueId==='us1e');
 buyer.budget=500000000;
 const player=players()[0];ok(getTransferWindow().open&&!getTransferWindow(undefined,buyer.id).open,'jurisdiction');
 ok(finalizePlayerSale(player,buyer.id,100000)==='pending','registration');
 const pending=G.pendingTransfers[0];ok(pending.executeFrom==='2026-07-13','date');
 // Restore an older binding date without recomputing it from the new rule.
 pending.executeFrom='2026-07-15';
 await core.save();await core.open(core.current);
 const B=g().clubs[buyer.id],start=B.budget;
 g().meta.currentDate="2026-07-13";executePendingTransfers();ok(g().pendingTransfers.length===1,'early');
 g().meta.currentDate=pending.executeFrom;executePendingTransfers();executePendingTransfers();
 ok(B.budget===start-100000&&players(B.id).some(p=>p.id===player.id),'once');
 const first=runAiTransferRound('summer',.35);
 ok(first.length>0,'sample');
 const ids=new Set(first.map(x=>x.p.id));
 ok(ids.size===first.length&&first.every(x=>getTransferWindow(undefined,x.toId).open&&x.p.lastMoveSeason===g().meta.season+getTransferWindow(undefined,x.toId).key),'recipient marker');
 const second=runAiTransferRound('x',.35);
 ok(!second.some(x=>ids.has(x.p.id)),'twice');
 return [pending.executeFrom,first.length,second.length];
}));
