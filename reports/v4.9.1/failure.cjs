const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path='candidates/v4.9.1/';
const code=fs.readFileSync(path+'sw.js','utf8');
const scope='https://example.invalid/FCM-TEST/test-v4901/';
const events={},stores=new Map();
let writes=0,broken=true;
const context={
 URL,Response,crypto,
 self:{registration:{scope},clients:{claim:async()=>{}},addEventListener:(name,fn)=>events[name]=fn},
 caches:{open:async id=>{
  if(!stores.has(id))stores.set(id,new Map());
  const map=stores.get(id);
  return {match:async u=>map.get(String(u))?.clone(),put:async(u,r)=>{map.set(String(u),r);writes++}};
 },keys:async()=>[...stores.keys()]},
 fetch:async u=>{
  const file=String(u).slice(scope.length);
  if(broken&&file==='manual.js')throw Error('interrupted');
  return new Response(fs.readFileSync(path+file));
 }
};
vm.runInNewContext(code,context);
const invoke=(name,body={})=>new Promise((resolve,reject)=>events[name]({...body,waitUntil:p=>p.then(resolve,reject)}));
(async()=>{
 const old='fcm-test-4901:'+scope+':seed';
 stores.set(old,new Map([['proof',true]]));
 await assert.rejects(invoke('install'),/interrupted/);
 assert(stores.get(old).get('proof'));assert(writes>0);
 broken=false;await invoke('install');
 const cache=[...stores.values()][1];
 let result;
 const activate=()=>invoke('message',{data:{type:'FCM_ACTIVATE_UPDATE',target:'4.9.1-4901'},ports:[{postMessage:m=>result=m}]});
 cache.delete(scope+'manual.js');await activate();assert.equal(result.reason,'incomplete');
 cache.set(scope+'manual.js',new Response('wrong'));await activate();assert.equal(result.reason,'incomplete');
 assert(stores.get(old).get('proof'));console.log('OK interrupted, missing, corrupted and prior cache preserved');
})().catch(e=>{console.error(e);process.exitCode=1});
