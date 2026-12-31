const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('candidates/v4.5.5/kernel.js','utf8');
let seed=4505;
const sounds=Array.from({length:5},(_,i)=>({category:'teamTalk',event:'calm',file:i+'.wav',id:'s'+i,enabled:true}));
const ctx={PackageStore:{get:()=>({data:sounds})},getSetting:k=>k==='sound',crypto:{getRandomValues:b=>{b[0]=seed=(Math.imul(seed,1664525)+1013904223)>>>0;return b}},clearTimeout};
vm.runInNewContext(src.slice(src.indexOf('const PACKAGE_AUDIO_CATEGORIES'),src.indexOf('// packages.js')).replace('return {settings,enabled,context,select','return {remember,settings,enabled,context,select')+';this.a=PackageAudio',ctx);
const a=ctx.a;
const pick=i=>a.select('teamTalk',i%2?['calm']:['calm','encourage'],{side:i%2?'home':'away',clubId:i,opponentClubId:i+1,talkPhase:i%2?'halftime':'prematch'});
const seq=[];
for(let i=0;i<15;i++){
 if(i===2)a.resetPackage();
 const x=pick(i);assert.notEqual(x.sound.id,seq.at(-1));seq.push(x.sound.id);a.remember(x);
 if(i%5===4)assert.equal(new Set(seq.slice(-5)).size,5);
}
console.log(seq.join(' '));
sounds.length=1;
sounds[0].phaseHint='halftime';assert.equal(pick(0),null);assert(pick(1));
sounds[0].enabled=false;assert.equal(pick(1),null);
Object.assign(sounds[0],{category:'interview',event:'funny',enabled:true});
assert.equal(a.select('interview',['funny'],{}),null);
sounds[0].reviewed=true;assert(a.select('interview',['funny'],{}));assert.equal(a.select('interview',['angry'],{}),null);
