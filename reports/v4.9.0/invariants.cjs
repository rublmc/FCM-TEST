const fs=require('node:fs'),fc=require('fast-check'),assert=require('node:assert/strict');
const root='candidates/v4.9.0/';
const k=fs.readFileSync(root+'kernel.js','utf8'), app=fs.readFileSync(root+'app.js','utf8');
function section(src,a,b){
 const start=src.indexOf(a),end=src.indexOf(b,start);
 assert(start>=0&&end>start);return src.slice(start,end);
}
const assistant=Function('GameState','visits','absenceOn',section(k,'function assistantAvailable(','function maybeShowWeekPlan(')+';return assistantAvailable(1)');
const slots=Function('quickRegistry','settings',section(app,'const defaults=','  if(edit){')+'return ids;}return shortcuts(false,settings)');
const plan=Function(k.match(/^const POS_GROUP_OF = .*$/m)[0]+k.match(/^const GROUP_STARTERS = .*$/m)[0]+section(k,'function aiSquadPlan(','function runAiTransferRound(')+'return aiSquadPlan')();
const ids=['squad','tactics','training','market','academy/Scouting','stadium','home','office'];
const options={seed:4900,numRuns:500,path:process.env.REPLAY||''};
fc.assert(fc.property(fc.array(fc.constantFrom(...ids,'__proto__','delete','toString','')),fc.boolean(),fc.boolean(),fc.boolean(),fc.array(fc.record({iso:fc.integer({min:0,max:2}),role:fc.constantFrom('co','other'),done:fc.boolean()})),fc.array(fc.record({pos:fc.constantFrom('TW','IV','ZM','ST'),age:fc.integer({min:16,max:42}),contractUntil:fc.integer({min:2027,max:2031}),loanFrom:fc.boolean(),pendingMove:fc.boolean()}),{maxLength:40}), (saved,co,natCtx,away,visits,squad)=>{
 const out=slots(()=>Object.fromEntries(ids.map(id=>[id,true])),{shortcuts:saved});
 assert.equal(out.length,6);assert.equal(new Set(out).size,6);assert(out.every(id=>ids.includes(id)));
 assert.equal(assistant({staff:{co},natCtx},()=>visits,()=>away),co&&!natCtx&&!away&&visits.every(v=>v.iso!==1||v.done||v.role!=='co'));
 const a=plan(squad,2028,.9,{available:0,reserve:100},-1);
 assert.deepEqual(a,plan([...squad].reverse(),2028,.9,{available:0,reserve:100},-1));
 for(const [pos,g,n] of [['TW','TW',1],['IV','DEF',4],['ZM','MID',4],['ST','FWD',2]]){
 const p=squad.filter(x=>x.pos===pos),secure=p.filter(x=>!x.loanFrom&&!x.pendingMove&&x.contractUntil>=2029);
 assert.equal(a.groups[g].vacancies,Math.max(0,n-p.length));
 assert.equal(a.groups[g].successors,secure.filter(x=>x.age<23).length);
 }
 assert.equal(a.strategy,Object.values(a.groups).some(g=>g.vacancies)?'coverage':'consolidate');
}),options);
console.log('OK',options);
