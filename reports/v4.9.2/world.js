console.log(JSON.stringify(await p.evaluate(async()=>{
 const D=core.prepare(0),countries=D.countries.filter(x=>D.leagues(x.id).some(l=>l.clubs.length)).map(x=>x.id);
 const G=g(),output={};
 for(const c of countries){
 output[c]=D.leagues(c).map(l=>{
 const id=G.clubs[l.clubs[0].id]?.leagueId;
 ensureScheduleDates(id);
 const md=G.schedule[id]?.matchdays||[];
 const count=l.clubs.length;
 const games=md.flatMap(m=>m.matches);
 const keys=new Set(games.map(m=>[m.homeId,m.awayId].join('/')));
 ok(md.length>0&&md.every((m,i)=>!i||m.date>md[i-1].date),"dates "+id);ok(games.length===count*(count-1)&&keys.size===games.length,'games '+id);
 return [id,count,md.length,md[0]?.date,md.at(-1)?.date];
 });
 }
 return output;
})));
