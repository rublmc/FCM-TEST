const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const vm=require('node:vm');
const {webcrypto,createHash}=require('node:crypto');
const root=path.resolve('source'), origin='https://fcm-test.example/FCM/';
const sha=b=>createHash('sha256').update(b).digest('hex');
const cacheMap=new Map(), listeners={};let corrupted='', claimed=false, skipped=false, windows=[];
const cacheAPI={
 async open(name){if(!cacheMap.has(name))cacheMap.set(name,new Map());const m=cacheMap.get(name);return {keys:async()=>[...m.keys()].map(url=>new Request(url)),match:async url=>m.get(String(url))?.clone(),put:async(url,response)=>m.set(String(url),response.clone())};},
 async keys(){return [...cacheMap.keys()]},async delete(name){return cacheMap.delete(name)}
};
const ctx=vm.createContext({URL,Request,Response,Uint8Array,Map,Set,Promise,crypto:webcrypto,caches:cacheAPI,console,
 fetch:async url=>{const rel=new URL(url).pathname.slice('/FCM/'.length);return new Response(rel===corrupted?'bad bytes':await fs.readFile(path.join(root,rel)),{headers:{'Content-Type':rel.endsWith('.mp3')?'audio/mpeg':'application/octet-stream'}})},
 self:{registration:{scope:origin},clients:{claim:async()=>{claimed=true},matchAll:async()=>windows},skipWaiting:async()=>{skipped=true},addEventListener:(type,fn)=>{listeners[type]=fn}}
});
const run=code=>vm.runInContext(code,ctx);
function lifecycle(name){let p;listeners[name]({waitUntil(x){p=x}});return p;}
function fetchEvent(url,headers){let p;listeners.fetch({request:new Request(origin+url,{headers}),respondWith(x){p=x}});return p;}
async function message(type,source){let p,result;listeners.message({data:{type},source,ports:[{postMessage(x){result=x}}],waitUntil(x){p=x}});await p;return result;}
(async()=>{
    run(await fs.readFile(path.join(root,'sw.js'),'utf8'));
    const files=JSON.parse(run('JSON.stringify(FILES)'));
    assert.equal(Object.keys(files).length,94);
    for(const [rel,hash] of Object.entries(files))assert.equal(sha(await fs.readFile(path.join(root,rel))),hash,rel);
    const manifest=JSON.parse(await fs.readFile(path.join(root,'manifest.webmanifest'),'utf8'));
    assert.equal(manifest.id,'./start.html');assert.equal(manifest.display,'standalone');assert.equal(manifest.scope,'./');
    for(const icon of manifest.icons){const b=await fs.readFile(path.join(root,icon.src));assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(b.readUInt32BE(16)+'x'+b.readUInt32BE(20),icon.sizes);}
    for(const name of ['start.html','index.html']){
      const t=await fs.readFile(path.join(root,name),'utf8');
      for(const match of t.matchAll(/(?:src|href)="([^"]+\.(?:png|css|js|webmanifest)(?:\?[^"]*)?)"/g))assert.ok(files[match[1].split('?')[0]],match[1]);
    }
    const pack=JSON.parse(await fs.readFile(path.join(root,'Data/packs.json'),'utf8'));assert.equal(pack.packs.length,20);
    assert.ok(pack.packs.every(p=>files['Data/'+p.file]));
    const other='fcm-shell-https://fcm-test.example/OTHER/-1560',old='fcm-shell-'+origin+'-1560';await cacheAPI.open(other);await cacheAPI.open(old);
    corrupted='data.js';await assert.rejects(lifecycle('install'),/passt nicht/);assert.equal(skipped,false);assert.equal((await message('FCM_OFFLINE_STATUS')).complete,false);
    corrupted='';await lifecycle('install');assert.equal(skipped,false);assert.equal((await message('FCM_OFFLINE_STATUS')).complete,true);
    windows=[{url:origin+'index.html',id:'a'},{url:origin+'start.html',id:'b'}];assert.equal((await message('FCM_ACTIVATE_UPDATE',{id:'a'})).reason,'other-clients');assert.equal(skipped,false);
    windows=[{url:origin+'index.html',id:'a'},{url:'https://fcm-test.example/OTHER/',id:'c'}];assert.equal((await message('FCM_ACTIVATE_UPDATE',{id:'a'})).accepted,true);assert.equal(skipped,true);
    await lifecycle('activate');assert.ok(claimed);assert.ok(cacheMap.has(other));assert.ok(!cacheMap.has(old));
    let r=await fetchEvent('setup.js?v=60.0');assert.equal(r.status,200);assert.equal(sha(Buffer.from(await r.arrayBuffer())),files['setup.js']);
    r=await fetchEvent('setup.js?v=59.0');assert.equal(r.status,409);
    r=await fetchEvent('');assert.equal(sha(Buffer.from(await r.arrayBuffer())),files['index.html']);
    r=await fetchEvent('audio/stadium.mp3',{Range:'bytes=0-127'});assert.equal(r.status,206);assert.equal((await r.arrayBuffer()).byteLength,128);
    r=await fetchEvent('audio/stadium.mp3',{Range:'bytes=-5'});assert.equal(r.status,206);assert.equal((await r.arrayBuffer()).byteLength,5);
    r=await fetchEvent('audio/stadium.mp3',{Range:'bytes=99999999-'});assert.equal(r.status,416);
    const active=cacheMap.get(run('CACHE'));active.delete(origin+'audio/chance.mp3');
    assert.equal((await message('FCM_OFFLINE_STATUS')).complete,false);assert.equal((await message('FCM_PREPARE_OFFLINE')).complete,true);
    assert.equal(fetchEvent('not-a-game-file.txt'),undefined);
    console.log(JSON.stringify({passed:true,files:Object.keys(files).length,packCount:pack.packs.length,iconCount:manifest.icons.length,hashIntegrity:true,corruptionRejected:true,updateWaiting:true,multiTabBlocked:true,scopeIsolation:true,rangeResponses:true,repair:true},null,2));
})().catch(err=>{console.error(err);process.exitCode=1;});
