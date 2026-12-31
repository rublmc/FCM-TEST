const files={
  "actions.js": "0163568110fb2e1adc2623267f34716eb8f7af93d4482ec89470f6fe7c93adf2",
  "app-icon-180.png": "4119a695c24bcc5b3c362b432104d2d16bfdc8a9aff479b838a3186e033f57f9",
  "app-icon-192.png": "289a9e72a32b940f7911b08433064c8e2d0be416e94d2b98f68967c0500f17e5",
  "app-icon-512.png": "48ccdb08c2de227a92a574e9d96fb689a831b656763c0ccf089d9b21c9a040c2",
  "app-icon-maskable-512.png": "a8b2428f3886d56d241b6068d1d7f1cc32ca371813871fbc37f70994f7acd134",
  "app-update.js": "ba37e85d87b0a3a0c9b3fa9280ac481ace7190c025ce3dcba21f59687c7e4bac",
  "app.js": "910c97f4d3b924416c978baec94a3c6eb46a493aca325bc01877134ddd811dba",
  "assets/CondBold.woff": "2957318ea20dc5c1686a49118caea7b019ebb44428bdd35f86603f19f836e3bd",
  "assets/ExtraBoldItalic.woff": "02e1c9ccac1d8bbc6c4dc77cc0c50afed8361cfae8bbe353697390963511c2bb",
  "assets/LICENSE.txt": "f80fe4ae92b3121c26e720dacd631316960a3d28ce3550d38fee934884e9ab84",
  "assets/arena.webp": "ed902fc45353b7e8cf4dba62f87bc05f354a00cbe75d82407a920b5e0e9504b9",
  "career.js": "e49e7d4a3a0149f5efefe2b915b70b63305aec189bfe9bcd755d90d74486e7b7",
  "club.js": "bf34aad68aefd0d3598017a6e631d392f85a27e9fff40867c9d579a466bb24c6",
  "contracts-display.js": "13de6c5f3dfeee532e397cb5976ff9956be1f7ae637035d04498630959ee2526",
  "design.css": "8a81f414762f9a080dd9ef38cb2f18d05f31db47222b374515baec23e1fb72f5",
  "fan-funding.js": "f9151023f5da9a6a32da28551eb91a76c56a7439892827a1ab7160cc14fc0cfd",
  "formation-editor.js": "78169e6c78181d3904400548b1fc0a4f3a5204b00b56251c247c115d1df4c5a3",
  "index.html": "2259e55aef644e997cce50613a827c5b4a212f6876534d24eca3585bc817ba9e",
  "kernel.js": "076f07cf86d2e0e61900bc7b451db3f71dfd527c8d130a24e647e7b5fafeec23",
  "live-migration.js": "c8703b068d26089056af255ff38bd2422befde04e96c2b59062f3b38855fdf34",
  "manager-reminders.js": "2a9aae0b315cf557210c5cc7f9eaaafe7c1c39fff844c02cec86d41bbb92525f",
  "manifest.webmanifest": "f28410e36718158b3a1ad49f5768c69a3cf2427336cb28c1146a112af2842c58",
  "match.js": "8832dfe7ce0f5fa641913449db80ce67fa9e45abd46afc5c12a79e0ffe5d490d",
  "office.js": "023e0f34689692990cd4a09a76be6e9615d21f43d2a8c54c069b67c73dcd085e",
  "personal-view.js": "67c70a4bb23de7aed64bc66f49da862d8ade250070e813279fecf858fef7264c",
  "personal.js": "68ccf849b93d143816e25ddd5f54acb5db7791f6969fe79c487902287f95688e",
  "routes.js": "251fb5b80463c36cd13b70b067fc6481ad061c02100a00ed02c5248e3916498a",
  "stadium-scene.js": "e92696fd98586801cfbe4d9c72ec2f892ca7697ddc8559c4493878eb42dad279",
  "stadium-viewer.js": "574191fe230a7b9c6bc52d614a3d0f3587fb09a7b1dd7df7ca7eaa8a026bad89",
  "start.html": "2259e55aef644e997cce50613a827c5b4a212f6876534d24eca3585bc817ba9e",
  "statistics.js": "187ffafd44e3df30eebc96945cf2e48cc3e2613c0e8488174cd32c518510f4b5",
  "team-actions.js": "90fb22ca7893f66a167c8ddac09fab82f471efbdfe6088fbab7830cd4abaab46",
  "team.js": "58bf1dfd7e32a06cb99cf916f757b5c9ec7df211099c1c9346534dfd0af9ea4d",
  "ui.js": "48349f596f0c1f68d52a5bb5055fa0fdaf3fc9d893f0e763fc86d3957a27961b",
  "vendor/pako-LICENSE.txt": "a04665b3b2de56c66730c1f720f528175739e4104f79073614aa611da1e85539",
  "vendor/pako-inflate.js": "2ca27e9a8dae569cdeac42752ed1aed1afeff7f19282d3cc12c0aaa54a08bc04",
  "wealth.js": "25b0ef76c6a35ebed258ca23816c06e835deebc7d5b1aab7cf624abcfe24fd04",
  "world-catalog.js": "d73041f77ad857167ef828e58ecc4a69723a6ba7307a6e3b03d9094464376b57",
  "world-clubs.js": "422b8b661c542bf45839f292dfd36c02d327cdae46450e814b05b40951097145"
};
const prefix="fcm-test-4700:"+self.registration.scope+":";
const version=prefix+"2c6819c858a8c4b8";
const APP_VERSION='4.7.0';
const scope=self.registration.scope;

async function cacheStatus() {
  const cache=await caches.open(version);
  const entries=await Promise.all(Object.keys(files).map(path=>cache.match(new URL(path,scope))));
  return {version:APP_VERSION,complete:entries.every(Boolean)};
}

let preparation;
function prepareOffline() {
  return preparation ??= (async()=>{
    const cache=await caches.open(version);
    const entries=Object.entries(files);
    for(let i=0;i<entries.length;i+=4){
      await Promise.all(entries.slice(i,i+4).map(async([path,digest])=>{
        const url=new URL(path,scope);
        if(await cache.match(url))return;
        const response=await fetch(url,{cache:'no-store'});
        if(!response.ok||response.redirected)throw Error(path);
        const hash=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
        if(Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')!==digest)
          throw Error('Integrität: '+path);
        await cache.put(url,response);
      }));
    }
    const result=await cacheStatus();
    if(!result.complete)throw Error('Offline-Cache unvollständig.');
    return result;
  })().finally(()=>{preparation=null;});
}

self.addEventListener('install',event=>event.waitUntil(prepareOffline()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||!url.href.startsWith(scope))return;
  const path=url.pathname.slice(new URL(scope).pathname.length)||'index.html';
  if(Object.hasOwn(files,path))
    event.respondWith(caches.open(version).then(cache=>cache.match(new URL(path,scope))).then(hit=>hit||fetch(event.request)));
});
self.addEventListener('message',event=>{
  const reply=result=>event.ports[0]?.postMessage(result);
  const unavailable=()=>reply({version:APP_VERSION,complete:false});
  if(event.data?.type==='FCM_OFFLINE_STATUS'){
    event.waitUntil(cacheStatus().then(reply,unavailable));
  } else if(event.data?.type==='FCM_PREPARE_OFFLINE'){
    event.waitUntil(prepareOffline().then(reply,unavailable));
  } else if(event.data?.type==='FCM_ACTIVATE_UPDATE'){
    event.waitUntil((async()=>{
      if(!(await cacheStatus()).complete)return reply({accepted:false,reason:'incomplete'});
      const windows=(await self.clients.matchAll({type:'window',includeUncontrolled:true}))
        .filter(client=>client.url.startsWith(scope));
      if(windows.length>1)return reply({accepted:false,reason:'other-clients'});
      // Some WebKit releases omit the sender on a waiting worker message.
      // Activation still requires exactly one window in this registration's scope.
      if(windows.length!==1||(event.source?.id&&windows[0].id!==event.source.id))
        return reply({accepted:false,reason:'unknown-client'});
      reply({accepted:true});
      await self.skipWaiting();
    })().catch(()=>reply({accepted:false,reason:'unavailable'})));
  }
});
