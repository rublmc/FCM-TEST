const files={
  "actions.js": "5065a52a3ba0862b5a31f7b502ed0b6c8097a356e60a8acf0995d171e2190e19",
  "app-icon-180.png": "4119a695c24bcc5b3c362b432104d2d16bfdc8a9aff479b838a3186e033f57f9",
  "app-icon-192.png": "289a9e72a32b940f7911b08433064c8e2d0be416e94d2b98f68967c0500f17e5",
  "app-icon-512.png": "48ccdb08c2de227a92a574e9d96fb689a831b656763c0ccf089d9b21c9a040c2",
  "app-icon-maskable-512.png": "a8b2428f3886d56d241b6068d1d7f1cc32ca371813871fbc37f70994f7acd134",
  "app.js": "5963d5ec7724800bd6ee569bc8f7e4d62aa47aaf368f93bc968cc8c245d1d708",
  "assets/CondBold.woff": "2957318ea20dc5c1686a49118caea7b019ebb44428bdd35f86603f19f836e3bd",
  "assets/ExtraBoldItalic.woff": "02e1c9ccac1d8bbc6c4dc77cc0c50afed8361cfae8bbe353697390963511c2bb",
  "assets/LICENSE.txt": "f80fe4ae92b3121c26e720dacd631316960a3d28ce3550d38fee934884e9ab84",
  "assets/arena.webp": "ed902fc45353b7e8cf4dba62f87bc05f354a00cbe75d82407a920b5e0e9504b9",
  "career.js": "ad06bec32cc8bfc3b94835f6559c501afa3d42fc21136276346fd498e8aa6020",
  "club.js": "1444a8639f42de462d2acc83d04e0a860abb8214a8d762e6643520eae335f6c1",
  "data.js": "3c4120b3fcd899a9208dd548ff0af8c2fa71bedd155bc33798e5c578b5481d7c",
  "design.css": "6aaa9a4843316f76c4552659255fcedf6977fbba1b710eb2fc869de48feef67b",
  "index.html": "5870380081301709263954b81c9f487420352369d2b38e3f37692c86908adf0a",
  "kernel.js": "3485ec8cbebd91f4b6cef7a49dc779b6323505f776501ed6c92e0ce093aa5c7b",
  "manifest.webmanifest": "a38ee0351cce23518478bae8f53a4d5de44f963029051f8b4dd07f4145d2c26d",
  "match.js": "58428d845033e585a5790ce57f54454557db9f7bde865124c78b391e58a03cfc",
  "model.js": "ba1f49061d2e6c5ac7f4f06c552c3c3ddca35a01ce0dc16fd4a5dfd18f33c77e",
  "routes.js": "521b20fa9a3145a6d181c967874ee83f297ef185cc958877e804a0650464ccc9",
  "team-actions.js": "3450dd78e1abe49a68b685616708a81e0ed162a2971160b150e36f4375f07b4f",
  "team.js": "4400cf7dfe412846704342caed634bc553616ef1a8a92c5e5253d80ef6370be9",
  "ui.js": "3936e2931e439fb7ea67ad695d1f426bdd4e2fc748b833491e21c338a4becbb7",
  "vendor/pako-LICENSE.txt": "a04665b3b2de56c66730c1f720f528175739e4104f79073614aa611da1e85539",
  "vendor/pako-inflate.js": "2ca27e9a8dae569cdeac42752ed1aed1afeff7f19282d3cc12c0aaa54a08bc04",
  "views.js": "eef50b53a2ec768fe379566e7e1311ef46587ef62cb19cf687ed9528871d9eaa"
};

const prefix='fcm-test-3400:'+self.registration.scope+':';
const version=prefix+'4e6e5ea61221ce9a';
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
