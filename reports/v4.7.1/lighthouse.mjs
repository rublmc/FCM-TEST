// Run from a separate tools directory with lighthouse and puppeteer-core.
import {startFlow} from 'lighthouse';
import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-sync','--disable-background-networking','--disable-component-update','--metrics-recording-only','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
try {
 const p=await b.newPage();
 p.setDefaultTimeout(120000);
 await p.setViewport({width:390,height:844,isMobile:true});
 await p.goto(process.env.BASE);
 await p.waitForSelector('[data-action=career]');
 await p.evaluate(async()=>{
 const {core}=await import('./kernel.js'),d=core.prepare(0);
 await d.create('QA',['DE'],'DE',d.leagues('DE')[0].clubs[0].id);
 location.hash='home'});
 await p.waitForSelector('.mood-grid');
 const flow=await startFlow(p,{configContext:{settingsOverrides:{onlyCategories:['performance','accessibility','best-practices'],disableStorageReset:true,throttlingMethod:'provided'}}});
 await flow.snapshot({name:'Zentrale'});
 await flow.startTimespan({name:'Navigation'});
 await p.evaluate(()=>location.hash='calendar/Monat');
 await p.waitForSelector('.month-grid');
 await flow.endTimespan();
 await flow.snapshot({name:'Kalender'});
 for(const hash of ["manager/Trainerlehrgänge","wealth/Immobilien"]){await p.evaluate(h=>location.hash=h,hash);await p.waitForFunction(h=>decodeURIComponent(location.hash.slice(1))===h,{},hash);await new Promise(r=>setTimeout(r,500));await flow.snapshot({name:hash})}
 for(const {lhr:r} of (await flow.createFlowResult()).steps){
 console.log(r.lighthouseVersion,JSON.stringify(Object.fromEntries(Object.entries(r.categories).map(([k,v])=>[k,v.score]))),r.audits['total-blocking-time']?.numericValue);
 }
} finally{await b.close()}
