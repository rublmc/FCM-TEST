const files={
  "actions.js": "569a26bbbc6474c94b8c5494e37fba668c6ed2d24a7a83e9b0008fc5634b28c0",
  "app-icon-180.png": "4119a695c24bcc5b3c362b432104d2d16bfdc8a9aff479b838a3186e033f57f9",
  "app-icon-192.png": "289a9e72a32b940f7911b08433064c8e2d0be416e94d2b98f68967c0500f17e5",
  "app-icon-512.png": "48ccdb08c2de227a92a574e9d96fb689a831b656763c0ccf089d9b21c9a040c2",
  "app-icon-maskable-512.png": "a8b2428f3886d56d241b6068d1d7f1cc32ca371813871fbc37f70994f7acd134",
  "app.js": "f3e03caf5ce34d533427aa0f48f9b452df17985b83b8c26ca187efb2cd52e331",
  "assets/CondBold.woff": "2957318ea20dc5c1686a49118caea7b019ebb44428bdd35f86603f19f836e3bd",
  "assets/ExtraBoldItalic.woff": "02e1c9ccac1d8bbc6c4dc77cc0c50afed8361cfae8bbe353697390963511c2bb",
  "assets/LICENSE.txt": "f80fe4ae92b3121c26e720dacd631316960a3d28ce3550d38fee934884e9ab84",
  "assets/arena.webp": "ed902fc45353b7e8cf4dba62f87bc05f354a00cbe75d82407a920b5e0e9504b9",
  "career.js": "d6f8beab20d5d16be62e4c34bb46a8ab3b74dd48f45a314137269ee8edbc2b11",
  "club.js": "37dc3a9687e56ae3f1284b428d4f3b0ce431328a429f82f9c06800fb290def74",
  "contracts-display.js": "4153ff9a30b8d549b3927d8960857a349b29091cb8326b28b1fd62c43d5c9574",
  "data.js": "3c4120b3fcd899a9208dd548ff0af8c2fa71bedd155bc33798e5c578b5481d7c",
  "design.css": "0e9b96c4d0b2d9e87d315f4bb09a7b6946f0211597f7f14143db6ad056b8f08f",
  "formation-editor.js": "78169e6c78181d3904400548b1fc0a4f3a5204b00b56251c247c115d1df4c5a3",
  "index.html": "ae6005e1fbd14df3f6707933b8afeed03f5e9c70bb9389c5b0ad160fd6c3f45a",
  "kernel.js": "adae24054b755d248efd0fa1462704efcaed94ae07e95af98c813df39357fb37",
  "manifest.webmanifest": "342702489d6bb2592bf770eb75c1f52bf7b6db4442bf85eeea9c9de5ec9af041",
  "match.js": "b1fa8a747bb181b281074649dc4159158965a7631bd64cc1bba036779b9ab2fd",
  "model.js": "d40e44c558f9415281b2c8be2c5bab38fd26366941152daeb09c3f16f0fe7b30",
  "office.js": "5165df67954b4d3e2a011eae2e97179e9135fb2fc2274da9db3993fdbde52cfb",
  "routes.js": "7c744dae2937f2879a07dd54834bd8a6185d6632c5fdf8a26d7858721b3ee2a1",
  "stadium-scene.js": "9279c4f864193ed8194d0b9af9110c0d4b625f2bbe65bb4c19efc6bb4fa514f6",
  "stadium-viewer.js": "574191fe230a7b9c6bc52d614a3d0f3587fb09a7b1dd7df7ca7eaa8a026bad89",
  "statistics.js": "8423dfc8794d4695451bfeae45a585aa9331af6b88762e5d98ad5f154284a3ae",
  "team-actions.js": "99ea778f8fa28eed4116f8db71e3fd2bca74503b6d722070da11f4a51d2ad1e9",
  "team.js": "4e459dd6daf71a9b4743298f1dbeeb9fbc820292681cdb53165bc2710f3f5076",
  "ui.js": "ec79f5d9deb5ba531535d85d3346285f105e8d6215a16f5863663e1e28534d79",
  "vendor/pako-LICENSE.txt": "a04665b3b2de56c66730c1f720f528175739e4104f79073614aa611da1e85539",
  "vendor/pako-inflate.js": "2ca27e9a8dae569cdeac42752ed1aed1afeff7f19282d3cc12c0aaa54a08bc04",
  "views.js": "eef50b53a2ec768fe379566e7e1311ef46587ef62cb19cf687ed9528871d9eaa"
};

const prefix='fcm-test-3600:'+self.registration.scope+':';
const version=prefix+'34444aa74f2abdcb';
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
