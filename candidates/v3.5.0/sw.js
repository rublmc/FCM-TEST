const files={
  "actions.js": "c47e8d080f395fd3c554b101b4a4350cb05dc65a5f0c3fcca5c77fa831feb281",
  "app-icon-180.png": "4119a695c24bcc5b3c362b432104d2d16bfdc8a9aff479b838a3186e033f57f9",
  "app-icon-192.png": "289a9e72a32b940f7911b08433064c8e2d0be416e94d2b98f68967c0500f17e5",
  "app-icon-512.png": "48ccdb08c2de227a92a574e9d96fb689a831b656763c0ccf089d9b21c9a040c2",
  "app-icon-maskable-512.png": "a8b2428f3886d56d241b6068d1d7f1cc32ca371813871fbc37f70994f7acd134",
  "app.js": "6a76940a034c7c315b9e811140a9c64ce0de3d267d459d8e0ccbc7b5f0131f82",
  "assets/CondBold.woff": "2957318ea20dc5c1686a49118caea7b019ebb44428bdd35f86603f19f836e3bd",
  "assets/ExtraBoldItalic.woff": "02e1c9ccac1d8bbc6c4dc77cc0c50afed8361cfae8bbe353697390963511c2bb",
  "assets/LICENSE.txt": "f80fe4ae92b3121c26e720dacd631316960a3d28ce3550d38fee934884e9ab84",
  "assets/arena.webp": "ed902fc45353b7e8cf4dba62f87bc05f354a00cbe75d82407a920b5e0e9504b9",
  "career.js": "4b4fce3bf32d35a60816c9fe5d21b6fd914586b21f77eba1c17bb61ecdde423c",
  "club.js": "54fd4c80b0a2798b96cd3cbd584c2104934a2607c5ad0f628152c6f0d9b4cfb9",
  "data.js": "3c4120b3fcd899a9208dd548ff0af8c2fa71bedd155bc33798e5c578b5481d7c",
  "design.css": "3c935db4cadb7ed18a44335ed04fc6e8df3756900c180ebe82fad674e412cd99",
  "formation-editor.js": "78169e6c78181d3904400548b1fc0a4f3a5204b00b56251c247c115d1df4c5a3",
  "index.html": "bbeedf9831fdb449711fc9698e2e65c6f8064d448f704be6966aa0cdbec034ec",
  "kernel.js": "b28e2dda1e1aafd88f52029bebe030262df6b6e261f2ba1fe210168aeef0b231",
  "manifest.webmanifest": "abf466384fc5bf43d64070d33abf41170ddb7d9e9da67c2e6e68e6c4569b6855",
  "match.js": "c023bdcb2ec2da0f1000d17da347b37d06b8738c10c247a26142c36cd8cdc587",
  "model.js": "d40e44c558f9415281b2c8be2c5bab38fd26366941152daeb09c3f16f0fe7b30",
  "office.js": "4c93b7ad280f5a9fa4c496a5440e95714b4e6ecef958dfcacdac0f68bbdfb914",
  "routes.js": "521b20fa9a3145a6d181c967874ee83f297ef185cc958877e804a0650464ccc9",
  "stadium-viewer.js": "06eecf6f7bdd277d559b7b390f380f2ebb3de8b90966664a997d59c9ffcb06f8",
  "team-actions.js": "1cd6e832c03c76c400117170adf5a387e24539ab3696138e9bee23d885aa9252",
  "team.js": "98ad2e5002cd4a81d0108d243fe27bf2e80b97c7f4a7b11ff07ea1e06da01362",
  "ui.js": "81bbf17c7464fddbbbe61e9d3ab941e9bdae1a18ac9ec6b3c849c83aadf1ce9f",
  "vendor/pako-LICENSE.txt": "a04665b3b2de56c66730c1f720f528175739e4104f79073614aa611da1e85539",
  "vendor/pako-inflate.js": "2ca27e9a8dae569cdeac42752ed1aed1afeff7f19282d3cc12c0aaa54a08bc04",
  "views.js": "eef50b53a2ec768fe379566e7e1311ef46587ef62cb19cf687ed9528871d9eaa"
};

const prefix='fcm-test-3500:'+self.registration.scope+':';
const version=prefix+'c288e00c8f829325';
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
