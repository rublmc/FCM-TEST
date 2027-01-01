import {profiles,registration,calendarYear} from '../../candidates/v4.9.2/season.js';
import assert from 'node:assert/strict';
for(const [country,[start,rest,...windows]] of Object.entries(profiles)){
 for(const range of windows){
 const [a,b]=range.split('/').map(x=>'2027-'+x);
 assert(registration(country,a).open&&registration(country,b).open);
 const shift=(d,i)=>new Date(Date.parse(d)+86400000*i).toISOString().slice(0,10);
 assert.equal(registration(country,shift(a,-1)).nextOpenISO,a);
 assert(!registration(country,shift(b,1)).open);
 }
 console.log('|',country,'|',calendarYear(country)?'Kalenderjahr':'überjährig','|',start,'|',rest,'|',windows.join(' | '),'|');
}

for(const [date,open,next] of [
 ['2026-01-25',false,'2026-01-26'],['2026-01-26',true,null],
 ['2026-03-26',true,null],['2026-03-27',false,'2026-07-13'],
 ['2026-07-12',false,'2026-07-13'],['2026-07-13',true,null],
 ['2026-09-02',true,null],['2026-09-03',false,'2027-01-25']
]){
 const w=registration('US',date);assert.equal(w.open,open);assert.equal(w.nextOpenISO,next);
}
