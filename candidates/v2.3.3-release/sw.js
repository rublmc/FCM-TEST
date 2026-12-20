/* FC MANAGER 27 – versionierter, integritätsgeprüfter Offline-Cache.
 * Eine neue Version wird vollständig vorbereitet, bevor sie aktiv werden kann.
 * Keine Spielstände im Cache: IndexedDB bleibt unverändert. */
const VERSION = '2.3.3';
const ASSET_VERSION = '66.5';
const SCOPE = self.registration.scope;
const CACHE_PREFIX = 'fcm-shell-' + SCOPE + '-';
const CACHE = CACHE_PREFIX + '2303-df4073eaec3a';
const FILES = {
  "academy.js": "ce75eb9847a25632fb726a7de08cb83aafa3383b4e3167065c9b06df76d0b32c",
  "agenda.js": "03212027a69231bdf1f206ad1064f470cb9f22c0e4b11c03e06474829d10dc56",
  "app-icon-180.png": "4119a695c24bcc5b3c362b432104d2d16bfdc8a9aff479b838a3186e033f57f9",
  "app-icon-192.png": "289a9e72a32b940f7911b08433064c8e2d0be416e94d2b98f68967c0500f17e5",
  "app-icon-512.png": "48ccdb08c2de227a92a574e9d96fb689a831b656763c0ccf089d9b21c9a040c2",
  "app-icon-maskable-512.png": "a8b2428f3886d56d241b6068d1d7f1cc32ca371813871fbc37f70994f7acd134",
  "appearance.js": "e5cfb1d961b8955f7f4cc398181ef4c9405ab0298062ccf913a6da86efd827cf",
  "arena.webp": "f63dd3b2665392d271fbdee60e3afde5f014b94d8e24e15ceb612a1416fc2b72",
  "bindings.css": "d665d767ef43c99b4fc6c87e33c7df8644dbec06ffa442306acff1be7fa38391",
  "calendar.js": "fc10fc867037acc241c0664315c9f3e3df541c9917870c2a1bc4b586975b1710",
  "captain.js": "d13b65be12ca0215dfe7bf865cdb6551d575d1fefa4949149c8fef8200312fc1",
  "chronicle.js": "8e026c9b22e30a457612dbc51a31ef91ae80177d7c1874ffc0d1c90505eb8420",
  "club.js": "f9eb87dd38bb2c71cc30b5cede819462527e2cbddf26ab2fbde88800f69d4bae",
  "coach.js": "9c2a058e1d3d6b7bfb2579b5572875b2215d3add00206f9b0fc03d7564f9147d",
  "cups.js": "171e71970e37b1cc71a7a45056d8dd0284800d98a3ff2bfc94db64a348d62ea4",
  "data.js": "4bcdb2c112c28fd0e8d46b0e425ef9a3e057c65af52d980f58ed3fe76c860912",
  "engine.js": "8233a1907e5749da8a1a3d584e3e7e83f311c28f4b7e5c7f09424a889f845bf7",
  "fictional.js": "d01c549f50e5dafa4f91ca2b3f8e08b8cd3f81de560b9325dfa884395a7d4bda",
  "finance.js": "3ef91a1432975494135a519dfa2243f07e8434c5546f81fd49ca7a984b20be00",
  "fonts/CondBold.woff": "2957318ea20dc5c1686a49118caea7b019ebb44428bdd35f86603f19f836e3bd",
  "fonts/ExtraBoldItalic.woff": "02e1c9ccac1d8bbc6c4dc77cc0c50afed8361cfae8bbe353697390963511c2bb",
  "fonts/LICENSE.txt": "f80fe4ae92b3121c26e720dacd631316960a3d28ce3550d38fee934884e9ab84",
  "gameflow.js": "7fdc1638b692e42a97dbfb7cf720bc2fecbf6d17d25a0ba8aaf452bf3a129842",
  "grades.js": "fb7d30a1a98fb73c1496deec60d7401c3c4f4e2835b43ee2cbaaba7546e9fdda",
  "index.html": "45488fa35a5182f2d4e333a3ea80a2d09c8ec8d465e676ebf145072e29740581",
  "international.js": "c0f9951d2c2a19c339a138587a18e149a3e8de83f69472fb42647fdc8a4df42f",
  "interview.js": "97e6d8f42913e7f54f1750f02aa78726021b17b9029b278590a8957914641288",
  "intl.js": "0fa13ac4b23d8a135cff80b8edd2248289df618443c9ece52691c44b4b44d3bd",
  "intl_data.js": "232e1d62e3f71472a5ac294fc80b8c275e4fa5f520f72dce1fdee134d6e1b413",
  "layout.js": "014b1923542c76c2e062bd058d3c04507fc5837a3f10f03cceb016ed2ceadce2",
  "league.js": "f73d7aa0167e224c587c8e740d1a209b9cf11f124317194396efb10f14b8c9b0",
  "life.js": "f4aa26ed832b4d08eaf904bee39edd709bc46bd5f6f5c7fa78d82943ec23a892",
  "liveticker_engine.js": "454720f8d7996eb13c8862205b21ae11f431bb07244566629a09ac43398ba061",
  "liveticker_ui.js": "1a020802383693317c657c195512cbacdcfbe0fabdb9560be9496580dd9e9675",
  "loans.js": "714d0312a77815fc5663dfe54c3c5c925176018723ebe833ffbff7e9cbe9ccce",
  "logo.png": "b103528b8c7a7f482b37427f79a1a6273951e86d4c85e434dece2f625bc86841",
  "manifest.webmanifest": "af6baadc8f96270bd92ed64c653824e8c8063577da6f5450f0867e93a9ef1381",
  "matchmetrics.js": "86593291f1ab228af3c9f30ad720b7d81e0f0c9da82f61aaad1de2f96cc5c150",
  "matchplan.js": "50544a6654d7a82659589a13bd3f4661bd5ac85ac65badbbf2cbff1a100d8ce0",
  "matchreport.js": "5440beb1d540e8082bfd1849e0bad43b167b461f1ab81108036adc87a8d0026f",
  "menu.js": "a4d870c5cef12a69f35ffa3881b67e25cd37f3e2522ec5babf042929feff84b6",
  "motivation.js": "07579ddb2764dfec833f30189bcb32ac086c0ade6c3f479314aa36f21ca3c3fb",
  "natlive.js": "98098e4cb4859056518117174959057698b420f8d29e16dbadf184d9eb374810",
  "navigation.js": "b9b49c4503bbea3d97a324f70a1b4f7117177f16391595cfe5139ca33a907d53",
  "negotiation.js": "245569bf0227e5fe06953a0be70f59afdb6fe9cefbdddb3a92c261bdc4b746b0",
  "package_audio.js": "ded097bf2eb29ad43ebd622acfbc3d87b5e1f87d2ec11f3ac0edecab4fd20c3c",
  "packages.js": "bce2df8ba989e2ddbe00f6c22fa3cb19acb78000e011a30c761aeb0598eada6f",
  "pwa.js": "56b5db93bd2316cc6552a0ff0a4a71f0c1e83d7adfe048d90b3a6acbc476e820",
  "setpieces.js": "5c1b9f714379f38cbf20dcd2dade900d32e6c2e4b2c5aaace8250c94965bdb87",
  "settings.js": "e3490a4a4ed43d30f688dc872f65a7a7df8976ff9f5456e88126222c7fb1270a",
  "setup.js": "3c04ceebebba7015aa7318ef2ed998e28e4cdd57360400b9d432be17fd775ee7",
  "skills.js": "64860a0d117685d874a6c438589467d5d83578e6a2d83a25401e3eb85194e9f3",
  "sound.js": "d48afe595fe299ed03e67ec80168b041f357b047cb2b90c472e0c7920294a362",
  "sponsors.js": "1853ef2107aab82d61093a154d338564466a90294939672dbd90172ff5e8e312",
  "squad.js": "d913081294f00b94f7a5f33bf0d1f77e24faf093785e3b9d7e6ba6044c7e6ed7",
  "stadium-neutral.svg": "2a7f29778467219ad5fab62be6c5e26a77c4d1fe4248b7f06c670e5b3528d549",
  "stadium.js": "9fae9a80f90047082a2f5bcb4c5270e6774400b78a0e0e6ff114b36915793864",
  "stadium3d.js": "9fa963ec61f7e96d7868c19537c45d2de947dc063ec77ead7f376b4cd2899671",
  "staff.js": "1e8e7489a5953487f1fa3ae6b6792c557bf8582cbb0c2caacfd076e8e2ccfbf8",
  "standard.js": "59772bfa9c1f706f37f577fcfb97a1bced3ae38e490ba145547484af5423395d",
  "start.html": "d457f993a6a5e1f58d75d15b13ee7eac13f525666f2e031c1a35916344c3cf1b",
  "statistics.js": "b22be08b213e78b9c8300e8f84ee262d8defa08d73f7f99620672752ff225538",
  "storage.js": "a75d7b399e3b8c80f9cccaa9336cccb949c38ee0d3f0c19ac7223f98669827da",
  "symbols.svg": "1653715703eb955ad7d35759813bbb7b64bec39ecd689359d2e042fb9c0e048a",
  "tactical.js": "bf63313b49854f70e10f5aecec59dc348312c21547a6aed0f37f252d98e473d8",
  "tactics.js": "849df1c85272d6918161b940dc1b10f9ca17c548e0aa77426d5f30ca652c26c2",
  "texts.js": "c8a5964f01c46ec4a2d86c41388aca907492aa133b9ecd95c392611cd40ebe3d",
  "trainer.js": "768c6fe59b97f6ed458a96f349a1d8eee19c32d516243d4a97171c56fcf37c0c",
  "training.js": "0d159edb574474f50dfdcbdb2eb8329694c8fc983a770250bedfcabdb1eb2cd9",
  "transfers.js": "54f9aa0d8be2384f546c50e283c7409d9300ded6a40949d4f1500109d7f9bc8d",
  "tribune.css": "fb5793aaa88d7083b6fe73b8f704e1ae82a2949f0589930496c742becdcc45fe",
  "utils.js": "c94ad289ae1b5f0e9454981028900e60c477d16a5a1087154da84ea0bbc30cfd",
  "vendor/pako-LICENSE.txt": "a04665b3b2de56c66730c1f720f528175739e4104f79073614aa611da1e85539",
  "vendor/pako-inflate.js": "2ca27e9a8dae569cdeac42752ed1aed1afeff7f19282d3cc12c0aaa54a08bc04",
  "visual.js": "dad21360648be53c7b58eac9b8067f2bb0a79390ae3f1b84a851fd3ffca5d472",
  "world.js": "1ec2fb43b70b4309be3e8b80adb48ed0dac86bef32e5b7e9a3a25deb05eb2f1d",
  "zipdata.js": "8cb825477d764f2907e297693050a64b0b17746011e463dd8a1f80ac65191325"
};
const urls = new Map(Object.entries(FILES).map(([name, hash]) => {
    const url = new URL(name, SCOPE);
    if (/\.(js|css)$/.test(name) || name === 'logo.png') url.searchParams.set('v', ASSET_VERSION);
    return [name, { url: url.href, hash }];
}));

const hex = buffer => [...new Uint8Array(buffer)].map(n => n.toString(16).padStart(2, '0')).join('');
async function fetchVerified(entry) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
    const response = await fetch(entry.url, {cache:'no-store', credentials:'same-origin',signal:controller.signal});
    if (!response.ok || response.status !== 200 || response.redirected) throw new Error('HTTP '+response.status+' – '+entry.url);
    const digest = hex(await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer()));
    if (digest !== entry.hash) throw new Error('Datei passt nicht zu Version '+VERSION+': '+entry.url);
    return response;
    } finally { clearTimeout(timer); }
}
async function verifiedHit(cache,entry) {
    const hit = await cache.match(entry.url);
    if (!hit || hit.status !== 200 || hex(await crypto.subtle.digest('SHA-256',await hit.clone().arrayBuffer())) !== entry.hash) return null;
    return hit;
}
async function status() {
    const cache = await caches.open(CACHE);
    const entries = new Set((await cache.keys()).map(req => req.url));
    const missing = [...urls.values()].filter(entry => !entries.has(entry.url)).length;
    return {version:VERSION, complete:missing===0, missing, total:urls.size};
}
let preparePromise;
function prepare() {
    if (preparePromise) return preparePromise;
    preparePromise = (async () => {
        const cache = await caches.open(CACHE);
        const needed = [...urls.values()];
        for (let i=0; i<needed.length; i+=4) {
            await Promise.all(needed.slice(i,i+4).map(async entry => {
                if (!await verifiedHit(cache,entry)) await cache.put(entry.url, await fetchVerified(entry));
            }));
        }
        const result = await status();
        if (!result.complete) throw new Error('Offline-Cache unvollständig');
        return result;
    })().finally(() => {preparePromise = null;});
    return preparePromise;
}
self.addEventListener('install', event => {
    // skipWaiting absichtlich NICHT: keine Aktualisierung mitten im Spiel.
    event.waitUntil(prepare());
});
self.addEventListener('activate', event => event.waitUntil((async () => {
    for (const key of await caches.keys()) {
        if (key.startsWith(CACHE_PREFIX) && /^\d{3,5}-[0-9a-f]{12}$/.test(key.slice(CACHE_PREFIX.length)) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
})()));

async function rangeResponse(response, range) {
    const bytes = await response.arrayBuffer();
    const length = bytes.byteLength;
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    const fail = () => new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length,'Accept-Ranges':'bytes'}});
    if (!match || (!match[1] && !match[2]) || length===0) return fail();
    let start, end;
    if (!match[1]) {
        const count = Number(match[2]);
        if (!Number.isSafeInteger(count) || count<=0) return fail();
        start = Math.max(0,length-count); end=length-1;
    } else {
        start=Number(match[1]); end=match[2] ? Math.min(Number(match[2]),length-1) : length-1;
    }
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start>=length || end<start) return fail();
    return new Response(bytes.slice(start,end+1),{status:206,headers:{
        'Content-Type':response.headers.get('Content-Type') || 'audio/mpeg',
        'Content-Length':String(end-start+1), 'Content-Range':`bytes ${start}-${end}/${length}`, 'Accept-Ranges':'bytes'
    }});
}
self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET' || !request.url.startsWith(SCOPE)) return;
    const url = new URL(request.url);
    let name = url.pathname.substring(new URL(SCOPE).pathname.length);
    if (!name) name='index.html';
    const entry = urls.get(name);
    if (!entry) return; // fremde oder nicht freigegebene Dateien werden nie gecacht.
    event.respondWith((async () => {
        // Verhindert das Vermischen alter JS/CSS-Dateien mit dem neuen Cache.
        if (/\.(js|css)$/.test(name) && url.searchParams.has('v') && url.searchParams.get('v') !== ASSET_VERSION) {
            return new Response('Bitte FC MANAGER neu öffnen.', {status:409});
        }
        const cache=await caches.open(CACHE);
        let hit=await verifiedHit(cache,entry);
        if (!hit) {
            try { hit=await fetchVerified(entry); await cache.put(entry.url,hit.clone()); }
            catch (_) {
                if (request.mode === 'navigate') return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>FC MANAGER 27</title><p>Startdatei fehlt. Bitte online gehen und erneut öffnen.</p><button style="min-height:44px" onclick="location.reload()">Erneut versuchen</button>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
                return new Response('Die Datei dieser Spielversion ist offline nicht verfügbar.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}}); }
        }
        const range = request.headers.get('Range');
        return range && name.endsWith('.mp3') ? rangeResponse(hit,range) : hit;
    })());
});
self.addEventListener('message', event => {
    const reply = result => { if (event.ports[0]) event.ports[0].postMessage(result); };
    if (event.data?.type === 'FCM_OFFLINE_STATUS') {
        event.waitUntil(status().then(reply,() => reply({version:VERSION,complete:false})));
    } else if (event.data?.type === 'FCM_PREPARE_OFFLINE') {
        event.waitUntil(prepare().then(reply,() => reply({version:VERSION,complete:false})));
    } else if (event.data?.type === 'FCM_ACTIVATE_UPDATE') {
        event.waitUntil((async () => {
            if (!event.source?.id) return reply({accepted:false,reason:'unknown-client'});
            const windows = await self.clients.matchAll({type:'window', includeUncontrolled:true});
            if (windows.some(client => client.url.startsWith(SCOPE) && client.id !== event.source.id)) {
                return reply({accepted:false,reason:'other-clients'});
            }
            if (!(await status()).complete) return reply({accepted:false,reason:'incomplete'});
            reply({accepted:true});
            await self.skipWaiting();
        })());
    }
});
