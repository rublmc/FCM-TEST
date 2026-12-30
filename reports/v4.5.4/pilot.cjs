const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const fc=require('fast-check'),{Linter}=require('eslint');
const src=fs.readFileSync('candidates/v4.5.3/kernel.js','utf8');
const read=name=>{const i=src.indexOf('function '+name+'(');assert(i>=0);return src.slice(i,src.indexOf('\n}',i)+2)};
const groups=src.match(/const POS_GROUPS = \{[^}]+\};/)[0],penalty=src.match(/const SECONDARY_POS_PENALTY = [^;]+;/)[0];
const fixture=[groups,penalty,'function playsPosition(p,s){return p.pos2.includes(s)}',...['positionFitKind','applyPositionPenalty','prepSlotRating'].map(read)].join('\n');
const linter=new Linter(),seed=4504;
const stats={sha256:crypto.createHash('sha256').update(fixture).digest('hex'),seed,node:process.version};
async function measure(test){
 await test();let result;const times=[];for(let i=0;i<3;i++){const t=performance.now(); result=await test();times.push(+(performance.now()-t).toFixed(3))}times.sort((a,b)=>a-b);
 return {result,times}
}
(async()=>{for(const [id,code] of Object.entries({clean:fixture,typo:fixture.replace('return r;','return rUnknown;'),dead:fixture.replace("return 'foreign';","return 'foreign'; return 'main';"),double:fixture.replace('r - SECONDARY_POS_PENALTY','r - (r>8?2:1)*SECONDARY_POS_PENALTY')})){
 const row=stats[id]={};
 row.syntax=await measure(()=>!!new vm.Script(code));
 row.lint=await measure(()=>linter.verify(code,{rules:{'no-undef':'error','no-unreachable':'error'}}).map(x=>x.ruleId));
 if(id==='typo'||id==='dead')continue;
 const ctx={};vm.runInNewContext(code,ctx);
 const check=(rating,pos,second,slot)=>{
 const p=Object.freeze({pos,pos2:Object.freeze([second])});
 const oracle=s=>ctx.prepSlotRating({base:rating,pos,set:new Set([pos,second]),sk:{}},s);
 return [slot,pos].every(s=>ctx.applyPositionPenalty(rating,p,s)===oracle(s))};
 row.fixed=await measure(()=>['IV','RV','LV','ST','TW'].every(s=>check(7,'IV','RV',s)));
 const pos=fc.constantFrom('IV','ST','RV','TW','ZM');
 row.property=await measure(async()=>{try{await fc.assert(fc.property(fc.integer({min:1,max:10}),pos,pos,pos,check),{seed,numRuns:400});return [false]}catch(err){if(!/ounterexample/.test(err.message))throw err;return [true,err.message.slice(0,320)]}});
}
assert.equal(stats.clean.property.result[0],false);assert(stats.double.property.result[0]);console.log(JSON.stringify(stats,null,2));
})()
