const files={
  "actions.js": "4cfbc3119e59a6932b48478b2bb80247970402a097e4f2f8a2bb76cfb5eab989",
  "app-icon-180.png": "4119a695c24bcc5b3c362b432104d2d16bfdc8a9aff479b838a3186e033f57f9",
  "app-icon-192.png": "289a9e72a32b940f7911b08433064c8e2d0be416e94d2b98f68967c0500f17e5",
  "app-icon-512.png": "48ccdb08c2de227a92a574e9d96fb689a831b656763c0ccf089d9b21c9a040c2",
  "app-icon-maskable-512.png": "a8b2428f3886d56d241b6068d1d7f1cc32ca371813871fbc37f70994f7acd134",
  "app.js": "1e75bfe2e55eef7bd6af6e9dbb33b7351ff9f091e3124d7cb9abb53396de7ad2",
  "assets/CondBold.woff": "2957318ea20dc5c1686a49118caea7b019ebb44428bdd35f86603f19f836e3bd",
  "assets/ExtraBoldItalic.woff": "02e1c9ccac1d8bbc6c4dc77cc0c50afed8361cfae8bbe353697390963511c2bb",
  "assets/LICENSE.txt": "f80fe4ae92b3121c26e720dacd631316960a3d28ce3550d38fee934884e9ab84",
  "assets/arena.webp": "ed902fc45353b7e8cf4dba62f87bc05f354a00cbe75d82407a920b5e0e9504b9",
  "career.js": "c6b0279a2c0a437351897da6d0ca940aec514e6009f18ad433de551d55730fe3",
  "club.js": "051e00a79c48c1043ee62d54236225981bfc5c1e659385353e99477a4c6c8cb4",
  "contracts-display.js": "4153ff9a30b8d549b3927d8960857a349b29091cb8326b28b1fd62c43d5c9574",
  "design.css": "b615c2b2c2e432ed736e8f88f263e10f1830b33ccbdab564e8b4d781f0503752",
  "formation-editor.js": "78169e6c78181d3904400548b1fc0a4f3a5204b00b56251c247c115d1df4c5a3",
  "index.html": "0c46232336033afaa9c92ed308451f5aee2f62a034794b94dd44d87131839900",
  "kernel.js": "32b257d31ef3abc03efc6f023c9dd5734825686cbebbb4c05b05027b880c5bce",
  "manifest.webmanifest": "17f5ac1f7a11331ed0b68b2ba9d3b6e1625c369813e96219694992b2c89a9f06",
  "match.js": "3b2f2a647b7dd2c9bfc400b3731a63681b4dfd6ead044b54774fe19fea90a0d3",
  "office.js": "f1902ffd05e2fd1c49c2f54be2d3cdc0e10506d3ace59501326843666eefdce4",
  "routes.js": "9d8583bc3c672fd1f8ead236f44b9dc10daaa361fb5ac6bd113cceaaedda4cc7",
  "stadium-scene.js": "e92696fd98586801cfbe4d9c72ec2f892ca7697ddc8559c4493878eb42dad279",
  "stadium-viewer.js": "574191fe230a7b9c6bc52d614a3d0f3587fb09a7b1dd7df7ca7eaa8a026bad89",
  "statistics.js": "56d614aaa4784703c6e5c2c6ecc606b96a422f7d15b5ff2e19b8afbcd0ffa322",
  "team-actions.js": "90fb22ca7893f66a167c8ddac09fab82f471efbdfe6088fbab7830cd4abaab46",
  "team.js": "d692b6dfb0d6ab2a0dfcbefa2644d5e479a75557387a31bf8e74a5d60f121e15",
  "ui.js": "c903e9cdc10ea114843ca90386de3161101f41c709b6a1a81d624d39acee7d0d",
  "vendor/pako-LICENSE.txt": "a04665b3b2de56c66730c1f720f528175739e4104f79073614aa611da1e85539",
  "vendor/pako-inflate.js": "2ca27e9a8dae569cdeac42752ed1aed1afeff7f19282d3cc12c0aaa54a08bc04",
  "world-catalog.js": "d73041f77ad857167ef828e58ecc4a69723a6ba7307a6e3b03d9094464376b57",
  "world-clubs.js": "c43dba58698b706223d496de8d0162cbda9ff820943b81a946ab28553cc21f7c"
};

const prefix='fcm-test-4100:'+self.registration.scope+':';
const version=prefix+'81ad91387e1a129d';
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
