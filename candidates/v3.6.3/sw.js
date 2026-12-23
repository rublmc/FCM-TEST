const files={
  "actions.js": "8416fae20998e956ed4d5848b14865206520b091ff720442d4fd86cf17c8bd90",
  "app-icon-180.png": "4119a695c24bcc5b3c362b432104d2d16bfdc8a9aff479b838a3186e033f57f9",
  "app-icon-192.png": "289a9e72a32b940f7911b08433064c8e2d0be416e94d2b98f68967c0500f17e5",
  "app-icon-512.png": "48ccdb08c2de227a92a574e9d96fb689a831b656763c0ccf089d9b21c9a040c2",
  "app-icon-maskable-512.png": "a8b2428f3886d56d241b6068d1d7f1cc32ca371813871fbc37f70994f7acd134",
  "app.js": "0f7a334d872b8a149cb7a81158dd3529720f4368bf6b379615e825e3132f8b66",
  "assets/CondBold.woff": "2957318ea20dc5c1686a49118caea7b019ebb44428bdd35f86603f19f836e3bd",
  "assets/ExtraBoldItalic.woff": "02e1c9ccac1d8bbc6c4dc77cc0c50afed8361cfae8bbe353697390963511c2bb",
  "assets/LICENSE.txt": "f80fe4ae92b3121c26e720dacd631316960a3d28ce3550d38fee934884e9ab84",
  "assets/arena.webp": "ed902fc45353b7e8cf4dba62f87bc05f354a00cbe75d82407a920b5e0e9504b9",
  "career.js": "e86ed383ffe38daa09db92cd146d1b2a41808d6b779680f0e5654f5e3a2189bf",
  "club.js": "8c24002490c08658d2bc1d3f397dc789bf19a7d20842fd005ce474a9b0ecc214",
  "contracts-display.js": "4153ff9a30b8d549b3927d8960857a349b29091cb8326b28b1fd62c43d5c9574",
  "design.css": "d275a5736475c8ec7284ff28bf33629292f23df169b0277d07bb5459281375a9",
  "formation-editor.js": "78169e6c78181d3904400548b1fc0a4f3a5204b00b56251c247c115d1df4c5a3",
  "index.html": "034413aaddb7897618e391f4ffdbee3c93470168639972c5be4a9f8bf26923c3",
  "kernel.js": "b0686d255e16ec4e0e3adec1283364043143152b752e7572694d7103acc9c29d",
  "manifest.webmanifest": "f5e44079b6e780c9a41b1c0c9912f256a5d27dadfba484f3fec72ab31df43754",
  "match.js": "3507f1b39d8e998059582588068cf7b7c625a0474eceda49b67a28bb2191e7a1",
  "office.js": "5165df67954b4d3e2a011eae2e97179e9135fb2fc2274da9db3993fdbde52cfb",
  "routes.js": "9d8583bc3c672fd1f8ead236f44b9dc10daaa361fb5ac6bd113cceaaedda4cc7",
  "stadium-scene.js": "e92696fd98586801cfbe4d9c72ec2f892ca7697ddc8559c4493878eb42dad279",
  "stadium-viewer.js": "574191fe230a7b9c6bc52d614a3d0f3587fb09a7b1dd7df7ca7eaa8a026bad89",
  "statistics.js": "56d614aaa4784703c6e5c2c6ecc606b96a422f7d15b5ff2e19b8afbcd0ffa322",
  "team-actions.js": "90fb22ca7893f66a167c8ddac09fab82f471efbdfe6088fbab7830cd4abaab46",
  "team.js": "d692b6dfb0d6ab2a0dfcbefa2644d5e479a75557387a31bf8e74a5d60f121e15",
  "ui.js": "91a900e5f2ea4dbd7b7e466fbde5cfd7017155f2c366ad78494662f700c45479",
  "vendor/pako-LICENSE.txt": "a04665b3b2de56c66730c1f720f528175739e4104f79073614aa611da1e85539",
  "vendor/pako-inflate.js": "2ca27e9a8dae569cdeac42752ed1aed1afeff7f19282d3cc12c0aaa54a08bc04"
};

const prefix='fcm-test-3603:'+self.registration.scope+':';
const version=prefix+'17896da01e343fa9';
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
