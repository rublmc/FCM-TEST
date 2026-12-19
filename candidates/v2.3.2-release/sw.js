/* FC MANAGER 27 – versionierter, integritätsgeprüfter Offline-Cache.
 * Eine neue Version wird vollständig vorbereitet, bevor sie aktiv werden kann.
 * Keine Spielstände im Cache: IndexedDB bleibt unverändert. */
const VERSION = '2.3.2';
const ASSET_VERSION = '66.4';
const SCOPE = self.registration.scope;
const CACHE_PREFIX = 'fcm-shell-' + SCOPE + '-';
const CACHE = CACHE_PREFIX + '2302-305bf0fdc58e';
const FILES = {
  "academy.js": "ec5e099498acde592ef7750d42bfed01ea34e1b7a858310cc4919f4297d1eece",
  "agenda.js": "03212027a69231bdf1f206ad1064f470cb9f22c0e4b11c03e06474829d10dc56",
  "app-icon-180.png": "4119a695c24bcc5b3c362b432104d2d16bfdc8a9aff479b838a3186e033f57f9",
  "app-icon-192.png": "289a9e72a32b940f7911b08433064c8e2d0be416e94d2b98f68967c0500f17e5",
  "app-icon-512.png": "48ccdb08c2de227a92a574e9d96fb689a831b656763c0ccf089d9b21c9a040c2",
  "app-icon-maskable-512.png": "a8b2428f3886d56d241b6068d1d7f1cc32ca371813871fbc37f70994f7acd134",
  "appearance.js": "099ad87ca99510d976df6e4171f7c92db4ec2bd0a8aba0e96e2167a592b5b904",
  "arena.webp": "f63dd3b2665392d271fbdee60e3afde5f014b94d8e24e15ceb612a1416fc2b72",
  "calendar.js": "40e6fe39dec38516aa939f863dbf8ca73cd3ec6c0c073a3a6752a7fcacc89305",
  "captain.js": "d13b65be12ca0215dfe7bf865cdb6551d575d1fefa4949149c8fef8200312fc1",
  "chronicle.js": "3e9df4697fd44786b0d137788dff26b57885c3a3d0ab646047658ba7a3d88391",
  "classic.css": "00bd278e0db28bac977b96f1203b5fc9662adc6fe669f74b7353c6c5c278f6c2",
  "club.js": "f1ab0abdbccd1370f9de7313dfccc93cf8ca05d4854c73b4070e629a36bb3ada",
  "coach.js": "683fa85cc6626a2916aa34e94474795d7d4ca79edca25cd2a87c18d6ff555ede",
  "crowd.js": "1e824c3c114c3e92a69d25b93a2ff43f33ad9fc2950dfa8a750444d0e4f94063",
  "cups.js": "d4af633aa4e29a5c5f21f3f8e92fb9309aee90b982d246ce570046895450acb1",
  "data.js": "6f2f5751a4b38dcada3c8a8eba64d8a5220a151942c9b4dbd48a387a6f88acce",
  "engine.js": "8233a1907e5749da8a1a3d584e3e7e83f311c28f4b7e5c7f09424a889f845bf7",
  "fictional.js": "d01c549f50e5dafa4f91ca2b3f8e08b8cd3f81de560b9325dfa884395a7d4bda",
  "finance.js": "3ef91a1432975494135a519dfa2243f07e8434c5546f81fd49ca7a984b20be00",
  "fonts/CondBold.woff": "2957318ea20dc5c1686a49118caea7b019ebb44428bdd35f86603f19f836e3bd",
  "fonts/ExtraBoldItalic.woff": "02e1c9ccac1d8bbc6c4dc77cc0c50afed8361cfae8bbe353697390963511c2bb",
  "fonts/LICENSE.txt": "f80fe4ae92b3121c26e720dacd631316960a3d28ce3550d38fee934884e9ab84",
  "gameflow.js": "7fdc1638b692e42a97dbfb7cf720bc2fecbf6d17d25a0ba8aaf452bf3a129842",
  "grades.js": "fb7d30a1a98fb73c1496deec60d7401c3c4f4e2835b43ee2cbaaba7546e9fdda",
  "index.html": "45bc3653ccb60a9e95ae93db56c515b9b373603acd66bfa316cd20dddf2d5d51",
  "international.js": "c0f9951d2c2a19c339a138587a18e149a3e8de83f69472fb42647fdc8a4df42f",
  "interview.js": "97e6d8f42913e7f54f1750f02aa78726021b17b9029b278590a8957914641288",
  "intl.js": "301e624fc19dd7410ee30da6fe329c4e5740fd34b08405dbd39111383fab0820",
  "intl_data.js": "232e1d62e3f71472a5ac294fc80b8c275e4fa5f520f72dce1fdee134d6e1b413",
  "layout.js": "6067943a8cbc4c721a0135072af04ca7e227873c7fe43e823328a512e1c8062c",
  "league.js": "d405e3a81dabf9af2dcf6da91be8adddddddf5c231d506c0bc16b17c8adb7e1c",
  "life.js": "88d6e5b7229e063a82776238fd13278963e493edd190fc094562f70dd1f0482e",
  "liveticker_engine.js": "454720f8d7996eb13c8862205b21ae11f431bb07244566629a09ac43398ba061",
  "liveticker_ui.js": "138c5f4a8e7392f25bb9853ce8349faa83be2cb6bee412cde13fd6906eca9ad3",
  "loans.js": "9ef11a54adde1b108fa166101dc873bc900d07f2d45c19166c273ed7199a2292",
  "logo.png": "b103528b8c7a7f482b37427f79a1a6273951e86d4c85e434dece2f625bc86841",
  "manifest.webmanifest": "af6baadc8f96270bd92ed64c653824e8c8063577da6f5450f0867e93a9ef1381",
  "matchmetrics.js": "86593291f1ab228af3c9f30ad720b7d81e0f0c9da82f61aaad1de2f96cc5c150",
  "matchplan.js": "1738e9b183f8e1585698240e7b1fd6ffef5c5cfc680572ac1b2e23952302c52e",
  "matchreport.js": "5440beb1d540e8082bfd1849e0bad43b167b461f1ab81108036adc87a8d0026f",
  "menu.js": "a4d870c5cef12a69f35ffa3881b67e25cd37f3e2522ec5babf042929feff84b6",
  "motivation.js": "5fc7b90230a72e6d715d9976ecdf3eae6cde40f03295f99c1b40b56424fec998",
  "natlive.js": "16f75cfe641e19918eed3ca740c37f7cb1d7f244d6f2578864d94a62e115f006",
  "navigation.js": "14fc56336e8170c43dfe19694f08c5c09e8c40cae3caa70a7f55341eec8fdf60",
  "negotiation.js": "93e3eacf3f3b5332da7f9b639b1ebd12baa80ee65cdec9d55933c49143e29809",
  "package_audio.js": "ded097bf2eb29ad43ebd622acfbc3d87b5e1f87d2ec11f3ac0edecab4fd20c3c",
  "packages.js": "ac0b73e9b2731a5d899d2bb9276807abb6dd4fa1b35ec2d0e5ac3808981e9dc1",
  "pwa.js": "6daa501d68cefac8771e92e044630830729b88413c6052be476d96b0420acfa7",
  "setpieces.js": "be7bad1b125fc3afec4130899e40665f09d3f13dde749458b89743ea7bf0144d",
  "settings.js": "92a66934eee37b95c7de9e8cf6e6441ef011e0476b4600fd6de2929b8f0b4e0f",
  "setup.js": "2747ba018a098e9dd4d7731680729b3103c6b82f1b3b8075854a9b5f0ad09c06",
  "skills.js": "64860a0d117685d874a6c438589467d5d83578e6a2d83a25401e3eb85194e9f3",
  "sound.js": "d48afe595fe299ed03e67ec80168b041f357b047cb2b90c472e0c7920294a362",
  "sponsors.js": "d718cb2ba76613a9ca943c16653669941bc63fc5c5ff6424bac98705bab7de63",
  "squad.js": "355515d6ec28e598de0c8bd6ca18023e48811e4941eb2f744c0f3cf1e782f35d",
  "stadium-neutral.svg": "2a7f29778467219ad5fab62be6c5e26a77c4d1fe4248b7f06c670e5b3528d549",
  "stadium.js": "671926cc17749b210bce1f800bb7166c80b40170f869c3ac8513da6ee66cfac1",
  "stadium3d.js": "069e232fa1c3c6e69342d3e990ef54e4d13cbd3033ce331b6d233b9abf64bb59",
  "staff.js": "0517419b21827b7f5b4e3733585862a0a825a86e79856ac5b6e1a8c6c5784879",
  "standard.js": "4b9bd787b845d6c0386a061dd7d6a68736b4cbbfc5939fc4fff0f41b7b5b3dd4",
  "start.html": "5fcb10eec7cc393f3b45dfa98f8b8a9d871a39cea131104259f2b2a5602403a9",
  "statistics.js": "5df72f109f999be0c41a59c0c1b477ecb4c3bac9ceac4944ba3a50e01233da0a",
  "storage.js": "a75d7b399e3b8c80f9cccaa9336cccb949c38ee0d3f0c19ac7223f98669827da",
  "symbols.svg": "1653715703eb955ad7d35759813bbb7b64bec39ecd689359d2e042fb9c0e048a",
  "tactical.js": "bf63313b49854f70e10f5aecec59dc348312c21547a6aed0f37f252d98e473d8",
  "tactics.js": "ef06c8b44da321546416278b6e3192bfd2451051168ab16771bc7539b1aa7a90",
  "texts.js": "c8a5964f01c46ec4a2d86c41388aca907492aa133b9ecd95c392611cd40ebe3d",
  "trainer.js": "c08d6b06e17aa81b0d0bc24f4c6015e4e3678698f55972f6d0422f290e9602bd",
  "training.js": "4de78d273cbb920a34e83796dac6a49a8ddb11a8ef8baaebf3ae0324e22e2a9a",
  "transfers.js": "25b99c2d550ad781ae527105a6dbd89164645e90feae08a17a0687706a76bbf4",
  "utils.js": "c94ad289ae1b5f0e9454981028900e60c477d16a5a1087154da84ea0bbc30cfd",
  "vendor/pako-LICENSE.txt": "a04665b3b2de56c66730c1f720f528175739e4104f79073614aa611da1e85539",
  "vendor/pako-inflate.js": "2ca27e9a8dae569cdeac42752ed1aed1afeff7f19282d3cc12c0aaa54a08bc04",
  "visual.js": "dad21360648be53c7b58eac9b8067f2bb0a79390ae3f1b84a851fd3ffca5d472",
  "world.js": "a71397990f91de09d6631985eb981f27fb81e2a79ae32a808bdad36073fc6a06",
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
