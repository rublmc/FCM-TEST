p.setDefaultTimeout(20000);
const go=async h=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(300)};
const shot=async label=>{if(engine==='chromium')await p.screenshot({path:'reports/v4.7.1/final/'+label+'.jpg',quality:80})};
const widths=async()=>{for(const width of [320,375,430,1280,390]){
 await p.setViewportSize({width,height:844});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('dialog[open],dialog[open] button')].every(el=>el.scrollWidth<=el.clientWidth+2)),String(width))
}};
await p.evaluate(()=>{
 const G=g();G.career.wallet.cash=500000;
 for(const role of Object.keys(dev.roles))G.staff[role]={role,id:role,name:'Test '+role,quality:2,untilYear:2030,salary:5000};
});
await go('manager/Sprachkurse');
await p.evaluate(()=>document.querySelector('[data-action="personal:language:2"]').closest('details').open=true);
await p.evaluate(()=>{for(const a of document.querySelectorAll('details'))a.open=true});
await p.click('[data-action="personal:language:2"]');await widths();
await p.selectOption('[data-setting=personal-half]','1');await p.click('[data-action="personal:review:language"]');await widths();await shot('praesenz');
await p.click('[data-action="personal:confirm"]');
await test(async()=>{
 const G=g(),w=G.career.wallet,q=w.personal,lang=q.courses[0];ok(lang?.visit.slot==='pm'&&w.cash===499550,'language');
 const a=c.personal(),v=c.visit('boss','am');
 const request={op:'course',index:0,clubId:a.clubId,slot:a.slot,date:a.date,seq:a.seq,half:'am',visitDate:v.iso};
 request.token=JSON.stringify(c.quote(request));c.privateDeal(request);
 let rejected=false;try{c.privateDeal(request)}catch{rejected=true}
 ok(rejected&&q.courses.length===2,'double');
 const before=w.cash,old=lang.visit.iso;
 G.intl.user={nat:'DE'};G.intl.windows.push({d:[old,old],fx:[[['ES','DE']],[]]});
 attend(old);ok(lang.visit.iso>old&&w.cash===before,'moved');G.intl.user=null;
 attend(lang.visit.iso);ok(lang.visit.done,'attended');
 const sponsor={index:0,start:w.cursor,end:'2027-07-06',amount:150,next:'2026-08-06',months:0};
 q.sponsors.push(sponsor);
 const [iso,slot]=m.suggest('personalAd','pm');
 ok(m.addAgenda(iso,'personalAd','0',slot),'ad');
 const cash=club().budget;processAgenda(w.cursor,iso);processAgenda(w.cursor,iso);
 ok(sponsor.meeting===iso&&club().budget===cash&&w.cash===before,'cost');
 const dt=G.meta.currentDate;
 for(const role of Object.keys(dev.roles)){
  const s=G.staff[role],token=staffCourse(role).token;
  c.staffEnroll(role,token);const end=s.workshop.due;s.untilYear++;
  attend(end);educationClock(end);educationClock(end);
  ok(s.education.length===1&&staffLevel(role,end)===1,'education '+role);
 }
 ok(club().budget===cash-Object.keys(dev.roles).length*2500&&w.cash===before,'separate');
 const token=staffCourse('co').token;
 G.staff.co={id:'new',name:'Neu',role:'co',quality:1,untilYear:2030,salary:5000};
 rejected=false;try{c.staffEnroll('co',token)}catch{rejected=true}
 ok(rejected&&!staffLevel('co'),'new');
 await core.save();return [old,lang.visit.iso,iso,dt];
});
await go('calendar/Woche');await widths();await shot('termine');
await go('wealth/Immobilien');await widths();
await p.evaluate(()=>{const img=document.querySelector('.object-preview');img.loading='eager';img.src='./missing.webp'});
await p.waitForFunction(()=>!document.querySelector('img[src="./missing.webp"]'));
await p.evaluate(async()=>{const a=c.personal();await c.retire(a.slot,a.seq);});
const download=p.waitForEvent('download');await p.evaluate(async()=>{window.showSaveFilePicker=undefined;await core.export(core.current,()=>true)});
const raw=fs.readFileSync(await(await download).path(),'utf8');
await p.evaluate(async raw=>{
 const id=await core.import(new File([raw],'Neutral.json'));await core.open(id);
 ok(core.retired&&g().career.wallet.personal.courses[0].visit.done&&g().staff.scout.education.length===1,'retired restore');
},raw);
console.log('OK',engine);
