import {profiles,registration,calendarYear} from '../../../candidates/v4.7.1-final/season.js';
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
