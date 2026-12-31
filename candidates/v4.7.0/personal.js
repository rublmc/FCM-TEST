// Private calendar. All money amounts are whole euros, including the quoted price.
export const terms=[[3,1.5],[6,2],[12,3],[24,3.25],[36,3.5]];
export const banks=['Talbogen Sparhaus','Nordquell Kontor','Uferstern Kasse'];
const sectors=['Technologie','Fahrzeuge','Energie','Bau','Immobilien','Handel','Telekommunikation','Pharma','Finanzen','Sportartikel','Unterhaltung','Logistik'];
const products=['Sensoren','Stadtbusse','Windparks','Brücken','Wohnquartiere','Haushaltswaren','Glasfasernetze','Labortechnik','Zahlungssoftware','Trainingsgeräte','Filmstudios','Frachtterminals','Prozessoren','Elektromotoren','Solarparks','Fertigbau','Bürogebäude','Textilien','Funknetze','Medizintechnik','Versicherungen','Sportschuhe','Musiktheater','Güterzüge'];
export const firms='Velunor Orvanta Luminquell Nivabau Quaderhain Taldora Zirafon Medavenn Lyrkonto Sprintara Voxhain Frachtivo Kyberlinde Turvello Sonnenkai Bogenwerk Hofmosaik Marktavia Netzaro Pharmalvo Geldfink Torspur Bühnenrot Routenfels'.split(' ').map((name,i)=>({
 name,code:'FMX'+(101+i),sector:sectors[i%12],risk:(i+Math.floor(i/12))%3,description:name+' · Schwerpunkt '+products[i]
}));
export const risks=['Niedrig','Mittel','Hoch'];
export const day=d=>Date.parse(d)/86400000;
export const iso=n=>new Date(n*86400000).toISOString().slice(0,10);
export function plus(d,m){
 const t=new Date(d),y=t.getUTCFullYear(),month=t.getUTCMonth()+m;
 return new Date(Date.UTC(y,month,Math.min(t.getUTCDate(),new Date(Date.UTC(y,month+1,0)).getUTCDate()))).toISOString().slice(0,10);
}
const valid=v=>Number.isSafeInteger(v)&&v>=0;
const positive=v=>valid(v)&&v>0;
const date=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(day(d))&&iso(day(d))===d;
const bounded=(a,n)=>Array.isArray(a)&&a.length<=n;
function requireValue(test,msg='Ungültige Eingabe oder veraltetes Angebot.'){
 if(!test)throw Error(msg);
}
function retain(a,item,max=120){a.unshift(item);if(a.length>max)a.length=max}
export function portfolio(p){
 let depot=0,cost=0,count=0;
 for(const s of p.stocks)if(s.qty){depot+=s.qty*s.price;cost+=s.cost;count++}
 return {fixed:p.deposits.reduce((n,a)=>n+a.amount,0),depot,cost,count};
}
export function capital(p){
 if(!p)return 0;
 const {fixed,depot}=portfolio(p);return fixed+depot;
}
export function initialize(w){
 if(w.personal)return;
 w.personal={seed:(day(w.cursor)*2654435761+4700)>>>0||1,week:w.cursor,started:w.cursor,
 stocks:firms.map((_,i)=>({price:60+(i*47)%180,qty:0,cost:0,history:[],yearOpen:60+(i*47)%180})),
 deposits:[],divs:[],news:[],trades:[],closed:[],interest:0,dividends:0,fees:0,realized:0,
 expenses:w.history.reduce((a,h)=>a+h.spending,0),donations:0,gifts:[],sponsors:[],declined:{},paid:0,
 courses:[],completed:[],levels:{},badges:{},retired:null};
}
export function validate(p){
 if(p===undefined)return true;
 return !!p&&date(p.week)&&date(p.started)&&valid(p.seed)&&p.seed<=4294967295&&(!p.retired||date(p.retired))&&
 [p.interest,p.dividends,p.fees,p.expenses,p.donations,p.paid].every(valid)&&Number.isSafeInteger(p.realized)&&
 bounded(p.stocks,firms.length)&&p.stocks.length===firms.length&&p.stocks.every(s=>s&&positive(s.price)&&positive(s.yearOpen)&&valid(s.qty)&&valid(s.cost)&&!!s.qty===!!s.cost&&valid(s.qty*s.price)&&bounded(s.history,156)&&s.history.every(positive))&&
 Array.isArray(p.deposits)&&p.deposits.every(a=>a&&positive(a.amount)&&date(a.start)&&date(a.due)&&a.due===plus(a.start,a.months)&&terms.some(([m,r])=>a.months===m&&a.rate===r)&&a.interest===interest(a.amount,a.months,a.rate))&&
 new Set(p.deposits.map(a=>a.id)).size===p.deposits.length&&
 bounded(p.divs,24)&&p.divs.every(a=>a&&date(a.due)&&positive(a.qty)&&positive(a.each)&&firms[a.index]&&positive(a.qty*a.each))&&
 new Set(p.divs.map(a=>a.index)).size===p.divs.length&&
 bounded(p.trades,120)&&bounded(p.closed,60)&&bounded(p.news,8)&&bounded(p.gifts,80)&&
 valid(capital(p))&&valid(portfolio(p).cost)&&validCareer(p);
}
function market(p,date){
 const draw=()=>{p.seed=(Math.imul(1664525,p.seed)+1013904223)>>>0;return p.seed/4294967296};
 const shock=()=>draw()*2-1;
 const economy=shock()*.009,sector=sectors.map(()=>shock()*.013);
 p.stocks.forEach((s,i)=>{
  const event=draw()<.009?Math.sign(shock()):0;
  const move=economy+sector[i%12]+shock()*[.016,.031,.052][firms[i].risk]+event*.04;
  const raw=s.price*(1+move);
  s.history.push(s.price);if(s.history.length>156)s.history.shift();
  s.price=Math.max(1,Math.floor(raw+draw()));
  if(event&&Math.sign(s.price-s.history.at(-1))===event)
   retain(p.news,{date,index:i,text:event>0?'Starke Nachfrage':'Steigende Kosten'},8);
 });
 p.week=date;
}
function result(w,delta){
 const h=w.history.at(-1);h.investment=(h.investment||0)+delta;
}
function investmentDay(w,d,book,announce){
 const p=w.personal;
 if(day(d)-day(p.week)>=7)market(p,d);
 for(const a of p.deposits.filter(a=>a.due===d)){
  book('Festgeld','Rückzahlung · '+a.bank,a.amount,true);
  book('Zinsen',a.bank,a.interest);
  result(w,a.interest);p.interest+=a.interest;
  retain(p.closed,a,60);
  announce('Festgeld fällig',a.bank+' · '+(a.amount+a.interest).toLocaleString('de-DE')+' €',d);
 }
 p.deposits=p.deposits.filter(a=>a.due!==d);
 // Record date is the closing balance on 31 March. Quote goes ex on 1 April.
 if(d.endsWith('-04-01'))p.stocks.forEach((s,i)=>{
  const each=i%3===0?0:Math.min(Math.floor(s.price*.035),Math.floor((s.price-s.yearOpen)*.22));
  if(each>0){
   s.price-=each;
   s.last={record:iso(day(d)-1),due:iso(day(d)+7),each};
   if(s.qty)p.divs.push({...s.last,index:i,qty:s.qty});
  }
  s.yearOpen=s.price;
 });
 for(const a of p.divs.filter(a=>a.due===d)){
  const amount=a.qty*a.each,code=firms[a.index].code;
  book('Dividende',code+' · '+a.qty+' × '+a.each+' €',amount);
  p.dividends+=amount;result(w,amount);
  retain(p.trades,{date:d,text:code+' · Dividende '+amount+' € · Stichtag '+a.record});
 }
 p.divs=p.divs.filter(a=>a.due!==d);
}
export function advance(w,until,entry,announce){
 const p=w.personal;
 for(let t=day(w.cursor)+1,end=day(until);t<=end;t++){
  const d=iso(t),book=(type,text,delta,move)=>entry(w,d,type,text,delta,move);
  investmentDay(w,d,book,announce);
  careerDay(p,d,book,announce);
 }
}
const interest=(amount,m,r)=>Math.round(amount*m*r/1200);
export function quote(w,q,profile){
 const p=w.personal,{op,index:i,amount}=q,d=w.cursor;
 const spend=v=>requireValue(positive(v)&&v<=w.cash&&!w.debt,'Nicht genügend frei verfügbares Guthaben.');
 if(op==='deposit'){
  const option=terms[i];requireValue(option&&positive(amount));spend(amount);
  const [months,rate]=option,bank=banks[i%3],gain=interest(amount,months,rate);
  requireValue(valid(amount+gain));
  return {bank,months,rate,amount,start:d,due:plus(d,months),interest:gain,id:w.seq};
 }
 if(op==='purchase'||op==='sale'){
  const s=p.stocks[i];requireValue(s&&positive(amount));
  const price=s.price,gross=price*amount,fee=Math.ceil(gross/400),buy=op==='purchase';
  requireValue(positive(gross)&&valid(gross+fee));
  if(buy)spend(gross+fee);
  else requireValue(amount<=s.qty,'Bestand reicht nicht aus.');
  const delta=(buy?-gross:gross)-fee,basis=buy?0:Math.round(s.cost*(amount/s.qty));
  requireValue(valid(w.cash+delta));
  return {price,gross,fee,basis,delta,profit:buy?0:delta-basis,amount,code:firms[i].code};
 }
 return careerQuote(w,q,profile,spend);
}
export function deal(w,q,entry,profile){
 const p=w.personal,d=w.cursor,a=quote(w,q,profile);
 requireValue(q.date===d&&q.token===JSON.stringify(a),'Konditionen geändert. Bitte erneut prüfen.');
 const book=(type,text,delta,move)=>entry(w,d,type,text,delta,move);
 if(q.op==='deposit'){
  book('Festgeld',a.bank,-a.amount,true);p.deposits.push(a);return 'Festgeld gebunden bis '+a.due;
 }
 if(q.op==='purchase'||q.op==='sale'){
  const s=p.stocks[q.index],buy=q.op==='purchase',text=(buy?'Kauf ':'Verkauf ')+a.amount+' × '+a.code+' zu '+a.price+' €';
  book('Aktien',text,buy?-a.gross:a.gross,true);
  book('Gebühr',a.code,-a.fee);
  s.qty+=buy?a.amount:-a.amount;
  s.cost+=buy?-a.delta:-a.basis;
  p.fees+=a.fee;p.realized+=a.profit;result(w,a.profit);
  retain(p.trades,{date:d,text:text+' · Gebühr '+a.fee+' €'+(buy?'':' · Ergebnis '+a.profit+' €')});
  return text;
 }
 return careerDeal(p,q,a,book);
}
function validCareer(){return true}
function careerDay(){}
