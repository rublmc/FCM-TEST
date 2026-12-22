const files={
  "actions.js": "0e060c49060fd798c46c101aa7da4367ea47514995a060bf7d8bfad786b95b6e",
  "app-icon-180.png": "4119a695c24bcc5b3c362b432104d2d16bfdc8a9aff479b838a3186e033f57f9",
  "app-icon-192.png": "289a9e72a32b940f7911b08433064c8e2d0be416e94d2b98f68967c0500f17e5",
  "app-icon-512.png": "48ccdb08c2de227a92a574e9d96fb689a831b656763c0ccf089d9b21c9a040c2",
  "app-icon-maskable-512.png": "a8b2428f3886d56d241b6068d1d7f1cc32ca371813871fbc37f70994f7acd134",
  "app.js": "fcb4ae75780b6b0bf7df43d2e416b1f862c900e3f95a8143c997eaf8a52708d8",
  "assets/CondBold.woff": "2957318ea20dc5c1686a49118caea7b019ebb44428bdd35f86603f19f836e3bd",
  "assets/ExtraBoldItalic.woff": "02e1c9ccac1d8bbc6c4dc77cc0c50afed8361cfae8bbe353697390963511c2bb",
  "assets/LICENSE.txt": "f80fe4ae92b3121c26e720dacd631316960a3d28ce3550d38fee934884e9ab84",
  "assets/arena.webp": "ed902fc45353b7e8cf4dba62f87bc05f354a00cbe75d82407a920b5e0e9504b9",
  "career.js": "03b3bd4ebf06999d4fbbac16f8d8a855aaff61092e2f10b4ae66385e7dddd3e2",
  "club.js": "37dc3a9687e56ae3f1284b428d4f3b0ce431328a429f82f9c06800fb290def74",
  "contracts-display.js": "4153ff9a30b8d549b3927d8960857a349b29091cb8326b28b1fd62c43d5c9574",
  "data.js": "3c4120b3fcd899a9208dd548ff0af8c2fa71bedd155bc33798e5c578b5481d7c",
  "design.css": "de2534fc5ab9e0c32b39ebcc3291b7c012392818e5d84924d187975283923e68",
  "formation-editor.js": "78169e6c78181d3904400548b1fc0a4f3a5204b00b56251c247c115d1df4c5a3",
  "index.html": "b2d00da00145086c63f93b7672c7332bc12fc75352fd3c9d427f09d38b88ab19",
  "kernel.js": "6dfbfbe11a375b466f45f579fc636039e960a281efbcc6c3b84cbfaa0a7de92b",
  "manifest.webmanifest": "e30d84779f5189f4d3b4026d3ccf2cb0a7100d602c46b7f4cfe4c0278a4ff38a",
  "match.js": "b61c71185ee30bbeff0b5417cb60ccf952e1b1837c7b57a91dfe6a0f51e8b6e1",
  "model.js": "d40e44c558f9415281b2c8be2c5bab38fd26366941152daeb09c3f16f0fe7b30",
  "office.js": "5165df67954b4d3e2a011eae2e97179e9135fb2fc2274da9db3993fdbde52cfb",
  "routes.js": "7c744dae2937f2879a07dd54834bd8a6185d6632c5fdf8a26d7858721b3ee2a1",
  "stadium-scene.js": "9279c4f864193ed8194d0b9af9110c0d4b625f2bbe65bb4c19efc6bb4fa514f6",
  "stadium-viewer.js": "574191fe230a7b9c6bc52d614a3d0f3587fb09a7b1dd7df7ca7eaa8a026bad89",
  "statistics.js": "c3e0253f3dac9ca446fc4f4bfc75efc7091b209e5766d54ba723a159bcee4dbf",
  "team-actions.js": "99ea778f8fa28eed4116f8db71e3fd2bca74503b6d722070da11f4a51d2ad1e9",
  "team.js": "259c76b4c654445805697f5a8496a2c895d8e40de0ee57c5bddea39e5979fd39",
  "ui.js": "35f1cae0203a1b7b2a8bf8bf3ffbe2409457b61ff38304b70c5548eac58cb6e4",
  "vendor/pako-LICENSE.txt": "a04665b3b2de56c66730c1f720f528175739e4104f79073614aa611da1e85539",
  "vendor/pako-inflate.js": "2ca27e9a8dae569cdeac42752ed1aed1afeff7f19282d3cc12c0aaa54a08bc04",
  "views.js": "eef50b53a2ec768fe379566e7e1311ef46587ef62cb19cf687ed9528871d9eaa"
};

const prefix='fcm-test-3601:'+self.registration.scope+':';
const version=prefix+'6090cd103c4cafae';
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
