const files={
  "actions.js": "1d6bbc7ebbf575f390f6e23dc10c432b70f3bf38c71d225d337567c2bc50e076",
  "app-icon-180.png": "4119a695c24bcc5b3c362b432104d2d16bfdc8a9aff479b838a3186e033f57f9",
  "app-icon-192.png": "289a9e72a32b940f7911b08433064c8e2d0be416e94d2b98f68967c0500f17e5",
  "app-icon-512.png": "48ccdb08c2de227a92a574e9d96fb689a831b656763c0ccf089d9b21c9a040c2",
  "app-icon-maskable-512.png": "a8b2428f3886d56d241b6068d1d7f1cc32ca371813871fbc37f70994f7acd134",
  "app.js": "23b2bf17016dcfe992861790750f036c5163f01f43d00d160f58312fee8c55c1",
  "assets/CondBold.woff": "2957318ea20dc5c1686a49118caea7b019ebb44428bdd35f86603f19f836e3bd",
  "assets/ExtraBoldItalic.woff": "02e1c9ccac1d8bbc6c4dc77cc0c50afed8361cfae8bbe353697390963511c2bb",
  "assets/LICENSE.txt": "f80fe4ae92b3121c26e720dacd631316960a3d28ce3550d38fee934884e9ab84",
  "assets/arena.webp": "ed902fc45353b7e8cf4dba62f87bc05f354a00cbe75d82407a920b5e0e9504b9",
  "career.js": "2aa4565802c66947d4ea17787111450ed37802e5647dad5f9abf917fcf8eff22",
  "data.js": "3c4120b3fcd899a9208dd548ff0af8c2fa71bedd155bc33798e5c578b5481d7c",
  "design.css": "56d06797981654a0b98a86dc2496c6595479ba38ae1c0271d26546caf3e83bca",
  "index.html": "50baee0983f029297bad4d1905f7114c5eb661c8689ce382206f7777f02e4779",
  "kernel.js": "c752efc5987a778f4736e2346728bd31c88645181e54ccaece85f8595b349838",
  "manifest.webmanifest": "543455252ddc84babe45955409af35c267e7d123b46abb83bd6eefb81adc5fb4",
  "model.js": "ba1f49061d2e6c5ac7f4f06c552c3c3ddca35a01ce0dc16fd4a5dfd18f33c77e",
  "routes.js": "ada5c0a24ebfae648248f285fe165527de7a7a4a1f30e0263100c529f694f369",
  "team-actions.js": "981facb04a8bb35f41787178969ce12ad474834579ab1270e7619e3d09a8dd5a",
  "team.js": "74108c1020a1139b07062a7acd9db3707b808ff45526da1458e358ce4327a459",
  "ui.js": "b9614b4a6fe71f8a74263c70548b98afccbb3f718e70664f08062abeeb51add3",
  "vendor/pako-LICENSE.txt": "a04665b3b2de56c66730c1f720f528175739e4104f79073614aa611da1e85539",
  "vendor/pako-inflate.js": "2ca27e9a8dae569cdeac42752ed1aed1afeff7f19282d3cc12c0aaa54a08bc04",
  "views.js": "eef50b53a2ec768fe379566e7e1311ef46587ef62cb19cf687ed9528871d9eaa"
};

const prefix='fcm-test-3200:'+self.registration.scope+':';
const version=prefix+'f7d211c307fc2660';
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
