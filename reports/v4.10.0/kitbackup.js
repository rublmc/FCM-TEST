const download=p.waitForEvent('download');
const before=await p.evaluate(async()=>{
 const G=g(),id=G.activeClubId,des=c.uniforms().sets.map((k,i)=>({...k,pattern:i+2,neck:1}));
 G.sponsors.main={name:'QA',untilYear:y()};
 c.saveKits(id,des,false);
 const w=kitLedger();
 G.meta.phase='season';G.meta.currentDate=getCurrentGameDate();
 const q=m.kitPreview();
 m.kitSelection(q.ownHome?q.i:q.j);
 ok(w.choice?.key===q.key,'manual');
 window.showSaveFilePicker=undefined;
 await core.save();await core.export(core.current,()=>true);
 return JSON.stringify(w);
});
const raw=fs.readFileSync(await(await download).path(),'utf8');
console.log(await p.evaluate(async ({raw,before})=>{
 const id=await core.import(new File([raw],'Neutral.json'));ok(id,'JSON');await core.open(id);
 const G=g(),uid=G.activeClubId;
 ok(JSON.stringify(G.clubs[uid].outfits)===before,'kit JSON');
 G.intl.user={nat:'DE',untilYear:y()+1};
 ok(natCtxEnter({h:'DE',a:'FR',date:G.meta.currentDate,label:'QA'}),'national context');
 const q=m.kitPreview();ok(q.h.brand===''&&q.a.brand==='','sponsors');
 m.kitSelection(q.i);ok(g().natCtx.kitChoice.index===q.i,'national choice');
 natCtxExit();
 ok(g().activeClubId===uid&&JSON.stringify(g().clubs[uid].outfits)===before,'back');
 return [q.h.name,q.a.name,before.length];
},{raw,before}));
assert.deepEqual(errors,[]);
