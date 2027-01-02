console.log(await p.evaluate(async()=>{
 const A=g(),first=A.activeClubId,target=core.prepare(0).leagues('DE')[0].clubs[1].id;
 const designs=c.uniforms().sets.map(k=>({...k,primary:'#123abc',pattern:5}));
 A.sponsors.main={name:'Nur Verein A',untilYear:y()+1};
 c.saveKits(first,designs,false);
 const expected=JSON.stringify(outfit(target).sets),cash=A.career.wallet.cash;
 getCurrentStation().seasons.push({season:'2025/26',league:'QA',rank:1,size:18});
 A.career.dismissal={clubId:first};
 const res=await invite(target);ok(res.ok,res.error);
 const verify=()=>{
  ok(g().activeClubId===target&&cash===g().career.wallet.cash,'club');
  ok(c.uniforms().brand!=='Nur Verein A'&&JSON.stringify(c.uniforms().sets)===expected,'B');
  ok(outfit(first).sets[0].primary==='#123abc'&&outfit(first).brand==='Nur Verein A','A');
 };
 verify();await core.save();await core.open(core.current);verify();
 return [first,target];
}));
