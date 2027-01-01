await test(async()=>{
 const D=core.prepare(0);
 const playable=D.countries.filter(x=>D.leagues(x.id).some(l=>l.clubs.length)).map(x=>x.id);
 const profiles=(await import('./season.js')).profiles;ok(playable.every(c=>profiles[c]),'country '+playable);
 const G=g(),start=G.meta.currentDate;
 const wallet=G.career.wallet,old=G.meta.profile;
 const a=wealth.offers(wallet)[0];wallet.cash=500000;
 c.privateDeal({op:'buy',id:a.id,amount:a.price,date:wallet.cursor,seq:wallet.seq,clubId:G.activeClubId,slot:core.current});
 wallet.assets[0].imageId='../invalid';
 G.meta.profile=undefined;const dates=G.schedule[getUserLeagueId()].matchdays.map(a=>a.date);
 await core.save();await core.open(core.current);ok(g().meta.currentDate===start&&!g().meta.profile&&JSON.stringify(dates)===JSON.stringify(g().schedule[getUserLeagueId()].matchdays.map(a=>a.date)),'ongoing');
 return playable
});
await p.evaluate(()=>location.hash='wealth/Immobilien');await p.waitForSelector('button[data-action^="club:asset:"]');
assert.equal(await p.locator('button[data-action^="club:asset:"]').first().locator('img').count(),0);
console.log('Invalid ID fallback OK');
