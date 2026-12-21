const files={
  "actions.js": "97c17b73ae5885de4f0b1c744ee87f9edc6a6e3f65e0a7f1b7f5815e334eacc0",
  "app-icon-180.png": "4119a695c24bcc5b3c362b432104d2d16bfdc8a9aff479b838a3186e033f57f9",
  "app-icon-192.png": "289a9e72a32b940f7911b08433064c8e2d0be416e94d2b98f68967c0500f17e5",
  "app-icon-512.png": "48ccdb08c2de227a92a574e9d96fb689a831b656763c0ccf089d9b21c9a040c2",
  "app-icon-maskable-512.png": "a8b2428f3886d56d241b6068d1d7f1cc32ca371813871fbc37f70994f7acd134",
  "app.js": "1ab9ac60f12eac0066cf926bb810bd17bd1ec907ce494d55afd092304726aac7",
  "assets/CondBold.woff": "2957318ea20dc5c1686a49118caea7b019ebb44428bdd35f86603f19f836e3bd",
  "assets/ExtraBoldItalic.woff": "02e1c9ccac1d8bbc6c4dc77cc0c50afed8361cfae8bbe353697390963511c2bb",
  "assets/LICENSE.txt": "f80fe4ae92b3121c26e720dacd631316960a3d28ce3550d38fee934884e9ab84",
  "assets/arena.webp": "ed902fc45353b7e8cf4dba62f87bc05f354a00cbe75d82407a920b5e0e9504b9",
  "career.js": "2f14dbffa6d8f518006dcfe1bf6b5fdbc4129c08cfac67e57ed6a5df0a399b7f",
  "data.js": "3c4120b3fcd899a9208dd548ff0af8c2fa71bedd155bc33798e5c578b5481d7c",
  "design.css": "6ad206d7d345352cccf2ed388e054cb32e1eeebe9f393552b2bf9af7ece39563",
  "index.html": "8618b02fcf1387dc2a2e2ae7998f8d85ba833401f9ac989c04dba95acbd7bd8b",
  "kernel.js": "5cf2fe03b4a3511efad1388bb7a52deaf59ecfdaaece4f9b2010c6a96c637f3a",
  "manifest.webmanifest": "3134c9471653170f5fbf235d0a14e14d731496bd027dc50d96a4148565a67926",
  "match.js": "975a6c1b7c42c67960f77183d960c26b1cf4dd6b8b935339c773a779eedf12b5",
  "model.js": "ba1f49061d2e6c5ac7f4f06c552c3c3ddca35a01ce0dc16fd4a5dfd18f33c77e",
  "routes.js": "02e5295df44a7c0c5de3fba91154c9f0e9578a1203b32063eb4189390df57146",
  "team-actions.js": "3450dd78e1abe49a68b685616708a81e0ed162a2971160b150e36f4375f07b4f",
  "team.js": "85e3098b982efbca9593809a2ec3e9e6cfe7301a2248a479c1095f921e805425",
  "ui.js": "b9614b4a6fe71f8a74263c70548b98afccbb3f718e70664f08062abeeb51add3",
  "vendor/pako-LICENSE.txt": "a04665b3b2de56c66730c1f720f528175739e4104f79073614aa611da1e85539",
  "vendor/pako-inflate.js": "2ca27e9a8dae569cdeac42752ed1aed1afeff7f19282d3cc12c0aaa54a08bc04",
  "views.js": "eef50b53a2ec768fe379566e7e1311ef46587ef62cb19cf687ed9528871d9eaa"
};

const prefix='fcm-test-3300:'+self.registration.scope+':';
const version=prefix+'489b7f449489224e';
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version);
  await Promise.all(Object.entries(files).map(async ([path,digest])=>{
    const url=new URL(path,self.registration.scope);
    const res=await fetch(url,{cache:'no-store'});
    if(!res.ok)throw Error(path);
    const hash=await crypto.subtle.digest('SHA-256',await res.clone().arrayBuffer());
    if(Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')!==digest)throw Error('Integrität: '+path);
    await cache.put(url,res);
  }));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
  const path=url.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html';
  if(Object.hasOwn(files,path))event.respondWith(caches.open(version).then(cache=>cache.match(new URL(path,self.registration.scope))).then(r=>r||fetch(event.request)));
});
