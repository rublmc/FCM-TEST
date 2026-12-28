const files={
  "actions.js": "18d1da5175721b6837eb0070386f1ac4e773ac59394dfc2a0a0ecc9df8c73ab1",
  "app-icon-180.png": "4119a695c24bcc5b3c362b432104d2d16bfdc8a9aff479b838a3186e033f57f9",
  "app-icon-192.png": "289a9e72a32b940f7911b08433064c8e2d0be416e94d2b98f68967c0500f17e5",
  "app-icon-512.png": "48ccdb08c2de227a92a574e9d96fb689a831b656763c0ccf089d9b21c9a040c2",
  "app-icon-maskable-512.png": "a8b2428f3886d56d241b6068d1d7f1cc32ca371813871fbc37f70994f7acd134",
  "app.js": "5b1c7af6874a65d86ce47fce9e71365fabd37e87ed215cffb70e192cd30c7333",
  "assets/CondBold.woff": "2957318ea20dc5c1686a49118caea7b019ebb44428bdd35f86603f19f836e3bd",
  "assets/ExtraBoldItalic.woff": "02e1c9ccac1d8bbc6c4dc77cc0c50afed8361cfae8bbe353697390963511c2bb",
  "assets/LICENSE.txt": "f80fe4ae92b3121c26e720dacd631316960a3d28ce3550d38fee934884e9ab84",
  "assets/arena.webp": "ed902fc45353b7e8cf4dba62f87bc05f354a00cbe75d82407a920b5e0e9504b9",
  "career.js": "c17ae404a9eebc0c64cf1e1866229a915207701591e527b38f0c5b166cbc4774",
  "club.js": "926363b2fa60705fd1f5615f49431506ae6e0420503a1211f1a802ca478f9d1b",
  "contracts-display.js": "4153ff9a30b8d549b3927d8960857a349b29091cb8326b28b1fd62c43d5c9574",
  "design.css": "48619372f4ebab7095f587a5368511169a4f4ca610ab6be1bcf76e3165a60aec",
  "formation-editor.js": "78169e6c78181d3904400548b1fc0a4f3a5204b00b56251c247c115d1df4c5a3",
  "index.html": "c52a003b8aed588f68a72ac41dc0743d2139dc05460a10f9b6ab756ea53e1968",
  "kernel.js": "b8c3f3ad840e7f3703e07bc26e789c5b29d430fc4970bfbc31cb9f252d47be5c",
  "manifest.webmanifest": "fcf466c91edde8849bdc9fad15f75597aa2ecd06dfe415295af46b73f2cf4cfa",
  "match.js": "3b2f2a647b7dd2c9bfc400b3731a63681b4dfd6ead044b54774fe19fea90a0d3",
  "office.js": "f1902ffd05e2fd1c49c2f54be2d3cdc0e10506d3ace59501326843666eefdce4",
  "routes.js": "9d8583bc3c672fd1f8ead236f44b9dc10daaa361fb5ac6bd113cceaaedda4cc7",
  "stadium-scene.js": "e92696fd98586801cfbe4d9c72ec2f892ca7697ddc8559c4493878eb42dad279",
  "stadium-viewer.js": "574191fe230a7b9c6bc52d614a3d0f3587fb09a7b1dd7df7ca7eaa8a026bad89",
  "statistics.js": "56d614aaa4784703c6e5c2c6ecc606b96a422f7d15b5ff2e19b8afbcd0ffa322",
  "team-actions.js": "90fb22ca7893f66a167c8ddac09fab82f471efbdfe6088fbab7830cd4abaab46",
  "team.js": "49086df59dc39fc521f3ecbfbfd32934e4909052f8a2103c60e0d5aedcde484c",
  "ui.js": "48349f596f0c1f68d52a5bb5055fa0fdaf3fc9d893f0e763fc86d3957a27961b",
  "vendor/pako-LICENSE.txt": "a04665b3b2de56c66730c1f720f528175739e4104f79073614aa611da1e85539",
  "vendor/pako-inflate.js": "2ca27e9a8dae569cdeac42752ed1aed1afeff7f19282d3cc12c0aaa54a08bc04",
  "world-catalog.js": "d73041f77ad857167ef828e58ecc4a69723a6ba7307a6e3b03d9094464376b57",
  "world-clubs.js": "4a2ffadd7c90b17a2665800aedbb39b4c08f853cba49cb6eb18f0ea26fe48ac7"
};

const prefix='fcm-test-4201:'+self.registration.scope+':';
const version=prefix+'89cde870379ffcd1';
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
