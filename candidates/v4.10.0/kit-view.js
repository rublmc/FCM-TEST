import {names,patterns,collars,clean,fabric,ink,sum,choose} from './kits.js';
import {escape as e,btn,panel,link,crest,exactEuro as euro} from './ui.js';

function uniform(item,o){
 const k=clean(item);
 return `<div class="strip" style="--edge:${k.trim};--leg:${k.shorts};--sock:${k.socks}">
 <div class="jersey" style="background:${fabric(k)}"><i class="neck${k.neck}"></i>${crest(o.crest,o.name)}
 ${o.brand?'<strong style="font-size:'+(o.brand.length>17?4:6.5)+'cqw;background:'+k.primary+';color:'+ink(k.primary)+'">'+e(o.brand)+'</strong>':''}</div>
 <div class="shorts"></div><div class="socks"></div></div>`;
}
const group=items=>'<div class="kit-grid">'+items.join('')+'</div>';
export function preview(q,live=false){
 if(!q)return '';
 const own=q.ownHome?q.h:q.a,idx=q.ownHome?q.i:q.j;
 const teams=[q.h,q.a].map((o,t)=>{
  const i=t?q.j:q.i;
  return '<div>'+uniform(o.sets[i],o)+e(o.name)+'<br><small>'+names[i]+'</small></div>';
 });
 return panel('Spielkleidung',group(teams)+(!q.ok?'<p role="alert">Farbkonflikt bei allen Kombinationen. Bitte Trikotfarben im Verein anpassen.</p>':'')+
 (live?'':group(own.sets.map((k,i)=>{
  const pair=choose(q.h.sets,q.a.sets,q.ownHome,i);
  return btn(uniform(k,own)+names[i]+(pair.ok?'':' · Farbkonflikt'),'match-kit:'+i,{primary:i===idx,attrs:!pair.ok&&pair.alternative!==null?'disabled':''});
 }))));
}
const field=(key,label,k,options)=>'<label class="field">'+label+(options?'<select name="'+key+'">'+options.map((v,i)=>'<option value="'+i+'" '+(k[key]===i?'selected':'')+'>'+v+'</option>').join('')+'</select>':'<input type="color" name="'+key+'" value="'+k[key]+'">')+'</label>';
function read(el){
 const k=Object.fromEntries([...el.querySelectorAll('[name]')].map(f=>[f.name,f.tagName==='SELECT'?Number(f.value):f.value]));
 return clean(k);
}
export function designer(o){
 const designs=sets=>sets.map((k,i)=>'<details class="design"><summary>'+names[i]+' · gestalten</summary><div class="kit-fields">'+field('primary','Grundfarbe',k)+field('trim','Zweitfarbe',k)+field('pattern','Muster',k,patterns)+field('neck','Kragen',k,collars)+field('shorts','Hose',k)+field('socks','Stutzen',k)+'</div></details>').join('');
 const version=v=>'<details><summary>'+e(v.date)+' · '+e(v.brand||'Ohne Sponsor')+'</summary>'+group(v.designs.map(k=>uniform(k,{...o,brand:v.brand})))+'</details>';
 return panel('Saisontrikots','<div id="studio" data-owner="'+e(o.id)+'">'+
 group(o.sets.map((k,i)=>'<div class="kit-demo">'+uniform(k,o)+names[i]+'</div>'))+
 '<p>'+e(o.name)+' · '+e(o.brand||'Ohne Hauptsponsor')+'</p>'+designs(o.sets)+
 '<div class="toolbar">'+btn('Vorschlag','club:kits:auto')+btn('Aktuell','club:kits:reset')+(o.next?btn('Geplant','club:kits:draft'):'')+'</div>'+
 '<p>Ohne Änderung bleiben die bisherigen Trikots aktiv.'+(o.next?' Für die nächste Saison liegt ein Entwurf vor.':'')+'</p>'+
 '<div class="toolbar">'+btn('Jetzt übernehmen','club:kits:apply',{primary:true})+btn('Für nächste Saison','club:kits:next')+'</div></div>')+
 link('Trikotpräsentation planen','calendar/Monat')+link('Verkaufszahlen','finance/Merchandising')+panel('Trikotarchiv',[o.sales,...o.history].map(s=>'<h3>'+e(s.season)+'</h3><p>'+names.map((n,i)=>n+' '+s.units[i]).join(' · ')+'</p>'+s.versions.map(version).join('')).join(''));
}
export function bindStudio(ops){
 document.addEventListener('input',ev=>{
  const box=ev.target.closest('#studio .design');
  if(!box)return;
  const index=[...document.querySelectorAll('#studio .design')].indexOf(box);
  document.querySelectorAll('.kit-demo')[index].innerHTML=uniform(read(box),ops.uniforms())+names[index];
 });
}
export function studioCommand(id,ops,refresh){
 const root=document.querySelector('#studio'),boxes=[...root.querySelectorAll('.design')];
 if(['apply','next'].includes(id)){
  ops.saveKits(root.dataset.owner,boxes.map(read),id==='next');refresh();return;
 }
 const o=ops.uniforms(),sets=id==='auto'?o.defaults:id==='draft'?o.next:o.sets;
 boxes.forEach((box,i)=>{
  for(const f of box.querySelectorAll('[name]'))f.value=sets[i][f.name];
  box.querySelector('[name]').dispatchEvent(new Event('input',{bubbles:true}));
 });
}
function totals(qty,cost,net){
 return '<p>'+qty+' Stück · Umsatz '+euro(cost+net)+'<br>Kosten '+euro(cost)+' · Netto '+euro(net)+'</p>';
}
export function sales(o,byFans=false){
 const s=o.sales,all=sum(s.units),named=all-sum(s.plain),months=new Map();
 const rows=new Map(o.players.map(p=>['p'+p.id,{...p,units:[0,0,0]}]));
 for(const [key,p] of Object.entries(s.players))rows.set(key,{...rows.get(key),...p});
 for(const w of s.weeks){
  const key=w.end.slice(0,7),m=months.get(key)||[0,0,0];
  months.set(key,[m[0]+sum(w.units),m[1]+sum(w.cost),m[2]+sum(w.net)]);
 }
 const peak=Math.max(0,...s.weeks.map(w=>sum(w.units)));
 const best=Math.max(...s.units);
 return panel('Trikotverkauf · '+e(s.season),totals(all,sum(s.cost),sum(s.net))+
 '<p>Ohne Namen '+sum(s.plain)+' · Mit Namen '+named+'</p>'+
 (all?'<p>Beliebteste Variante · '+names.filter((_,i)=>s.units[i]===best).join(', ')+'<br>Wochenrekord · '+peak+' Stück</p>':'')+
 '<small>Abgerechnete Wochen aus dem Liga-Fanartikelgeschäft. Noch aufzuteilen '+euro(s.earned-sum(s.net))+'. Fanveranstaltungen werden separat gebucht.</small>'+
 (o.history.length?'<h3>Zuletzt · '+e(o.history[0].season)+'</h3>'+totals(...['units','cost','net'].map(k=>sum(o.history[0][k]))):''))+
 panel('Nach Trikotart',o.sets.map((k,i)=>'<div class="kit-stat">'+uniform(k,o)+'<div><b>'+names[i]+' · '+(all?s.units[i]*100/all:0).toFixed(1)+' %</b>'+totals(s.units[i],s.cost[i],s.net[i])+'<small>Ohne Namen '+s.plain[i]+' · Letzte Wochen '+s.weeks.slice(-4).map(w=>w.units[i]).join(' / ')+'</small></div></div>').join(''))+
 panel('Spielertrikots',btn(byFans?'Nach Verkäufen':'Nach Beliebtheit','club:sales:'+(byFans?'units':'fans'))+
 '<p>Heim / Auswärts / Ausweich · Anteil an Spielertrikots</p>'+[...rows.values()].sort((a,b)=>byFans?(b.score??-1)-(a.score??-1):sum(b.units)-sum(a.units)).map(r=>'<p><b>'+e(r.name)+' · '+sum(r.units)+'</b><br>'+r.units.join(' / ')+' · '+(named?sum(r.units)*100/named:0).toFixed(1)+' % · '+(r.score==null?'Abgang':'Beliebt '+r.score+'/100')+'</p>').join(''))+
 panel('Zeiträume','<details><summary>Monate nach Wochenabschluss</summary>'+[...months].reverse().map(([d,m])=>d+totals(...m)).join('')+'</details><details><summary>Wochen</summary>'+s.weeks.slice().reverse().map(w=>w.end+totals(sum(w.units),sum(w.cost),sum(w.net))).join('')+'</details>');
}
