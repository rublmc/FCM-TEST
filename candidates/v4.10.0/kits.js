export const names=['Heim','Auswärts','Ausweich'];
export const patterns=['Einfarbig','Längsstreifen','Querstreifen','Diagonalstreifen','Zweigeteilt','Bruststreifen'];
export const collars=['Rundhals','V-Ausschnitt'];
const valid=c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c);
export function clean(k){
 if(!k||![k.primary,k.trim,k.shorts,k.socks].every(valid)||!Number.isInteger(k.pattern)||!patterns[k.pattern]||!Number.isInteger(k.neck)||!collars[k.neck])throw Error('Ungültiger Trikotentwurf.');
 const {primary,trim,shorts,socks,pattern,neck}=k;
 return {primary,trim,shorts,socks,pattern,neck};
}
function rgb(c){return c.slice(1).match(/../g).map(s=>parseInt(s,16))}
function distance(a,b){const x=rgb(a),y=rgb(b);return Math.hypot(...x.map((v,i)=>v-y[i]))}
export function ink(c){const [r,g,b]=rgb(c);return r*.3+g*.59+b*.11>144?'#101827':'#ffffff'}
export function defaults(colors){
 const home=valid(colors[0])?colors[0]:'#135c80',trim=valid(colors[1])?colors[1]:ink(home);
 const variants=[home,ink(home),['#fdb71b','#0da596','#7b3db9','#dc3251'].sort((a,b)=>distance(b,home)-distance(a,home))[0]];
 return variants.map((primary,i)=>({primary,trim:i?home:trim,pattern:i===2?3:0,neck:i%2,shorts:primary,socks:primary}));
}
export function contrast(a,b){
 const main=distance(a.primary,b.primary);
 const parts=Math.min(distance(a.shorts,b.shorts),distance(a.socks,b.socks));
 const clash=main<145||parts<70||a.pattern&&b.pattern&&distance(a.primary,b.trim)<85&&distance(a.trim,b.primary)<85;
 return {ok:!clash,score:main+parts*.25};
}
export function choose(home,away,ownHome,manual){
 const pairs=home.flatMap((h,i)=>away.map((a,j)=>({i,j,...contrast(h,a)})));
 const best=list=>list.sort((a,b)=>Number(b.ok)-Number(a.ok)||(a.ok?(a.i===0?0:3)+(a.j===1?0:1)-(b.i===0?0:3)-(b.j===1?0:1):0)||b.score-a.score)[0];
 const auto=best(pairs);
 const match=Number.isInteger(manual)&&manual>=0&&manual<3?best(pairs.filter(x=>(ownHome?x.i:x.j)===manual)):auto;
 return {...match,alternative:auto.ok?(ownHome?auto.i:auto.j):null};
}
export function sponsor(deal,date,end){
 if(!deal||deal.untilYear<end||deal.startISO>date||deal.startYear>end||deal.endISO<date)return '';
 return String(deal.name||'').slice(0,100);
}
export function fabric(k){
 const a=k.primary,b=k.trim;
 return [a,...[90,0,45].map(d=>'repeating-linear-gradient('+d+'deg,'+a+' 0 7px,'+b+' 7px 11px)'), 'linear-gradient(90deg,'+a+' 50%,'+b+' 50%)','linear-gradient('+a+' 35%,'+b+' 35% 58%,'+a+' 58%)'][k.pattern];
}
const zero=()=>[0,0,0];
export const empty=()=>({units:zero(),plain:zero(),net:zero(),cost:zero()});
export const sum=a=>a.reduce((x,y)=>x+y,0);
export function start(season,date){
 return {...empty(),season,cursor:date,earned:0,players:{},weeks:[],versions:[],usage:zero(),boost:0,form:0};
}
export function record(s,date,designs,brand){
 const prev=s.versions.at(-1),copy={date,designs:designs.map(clean),brand};
 if(prev&&prev.brand===brand&&JSON.stringify(prev.designs)===JSON.stringify(copy.designs))return;
 if(prev?.date===date&&!prev.used&&prev.brand===brand)s.versions.pop();
 s.versions.push(copy);
}
export function popularity(p,cap,year){
 const years=Math.max(0,year-(parseInt(p.clubSince)||year));
 return Math.max(0,Math.min(100,Math.round(30+Math.min(15,years*3)+(p.id===cap?7:0)+(p.isYouthProduct?6:0)+Math.min(12,(p.caps||0)/3)+Math.min(12,(p.seasonGoals||0)*2+(p.seasonCleanSheets||0))+(p.fanForm||0))));
}
export function boost(p,n){p.fanForm=Math.min(35,Math.max(-25,(p.fanForm||0)+n))}
export function played(s,i,report,squad){
 s.usage[i]+=1;
 if(s.versions.length)s.versions.at(-1).used=true;
 const grades=report.grades||[];
 for(const g of grades){
  const pl=squad.find(p=>p.id===g.id);if(!pl||!g.mins||!Number.isFinite(g.grade))continue;
  boost(pl,Math.max(-1.5,Math.min(2,(3.5-g.grade)*.8)));
 }
 const m=report.match;
 s.form=Math.min(4,Math.max(-4,s.form*.8+Math.sign(m.homeGoals-m.awayGoals)*(m.isHome?1:-1)));
 if(report.mode==='cup')s.boost=Math.max(s.boost,.035);
}
function weight(key){
 let h=2166136261;
 for(const c of key)h=Math.imul(h^c.charCodeAt(0),16777619);
 return (h>>>0)/4294967296;
}
function split(n,weights){
 const total=sum(weights);let prev=0,w=0;
 return weights.map(x=>{w+=x;const upto=Math.round(n*w/total),part=upto-prev;prev=upto;return part});
}
// Weekly allocation of realized league merchandising, never a second money posting.
export function settle(s,to,squad,cap,designs,club,final=false){
 const days=Math.round((Date.parse(to)-Date.parse(s.cursor))/86400000);
 if(!(days>=0&&days<=730))return;
 const blocks=Math.floor(days/7)+(final&&(days%7||!days&&s.earned>sum(s.net))?1:0);
 for(let n=0;n<blocks;n++){
  const end=new Date(Math.min(Date.parse(to),Date.parse(s.cursor)+604800000)).toISOString().slice(0,10);
  const week={...empty(),end},id=s.weeks.length;
  const pool=Math.max(0,s.earned-sum(s.net));
  const balance=final&&n===blocks-1?pool:Math.round(pool/(blocks-n));
  const popular=squad.map(p=>popularity(p,cap,parseInt(s.season)));
  const mean=sum(popular)/Math.max(1,popular.length);
  const arrivals=squad.filter(p=>p.clubSince===s.season&&p.caps>=10).length;
  const demand=1+Math.min(.04,arrivals*.01)+s.boost+s.form*.012+(id<6?.06:0)+(end.slice(5,7)==='12'?.09:0)+Math.min(.08,mean*.001);
  const qty=balance?Math.max(1,Math.floor(balance*demand/48)):0;
  const shares=designs.map((k,i)=>{
   const key=club+s.season+i+JSON.stringify(clean(k));
   return (.6+weight(key)*.9+weight(key+Math.floor(id/4))*.35)*(1+Math.min(.18,s.usage[i]*.05));
  });
  week.units=split(qty,shares);
  week.net=split(balance,qty?week.units:shares);
  for(let i=0;i<3;i++){
   const units=week.units[i];
   week.cost[i]=units*23;
   week.plain[i]=squad.length?Math.round(units*Math.max(.2,.52-mean*.004)):units;
   const byPlayer=split(units-week.plain[i],popular.map((v,j)=>1+v*v*(.75+weight(end+i+squad[j].id)*.5)));
   byPlayer.forEach((v,j)=>{
    if(!v)return;
    const p=squad[j],key='p'+p.id;
    const row=s.players[key]??={name:p.name,units:zero()};
    row.units[i]+=v;
   });
   for(const k of ['units','plain','cost','net'])s[k][i]+=week[k][i];
   s.usage[i]*=.6;
  }
  for(const p of squad)if(p.fanForm)p.fanForm=Math.round(p.fanForm*.94*100)/100;
  s.weeks.push(week);s.boost*=.5;s.form*=.9;s.cursor=end;
 }
}
