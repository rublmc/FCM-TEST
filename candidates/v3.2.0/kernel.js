// Generated from FCM-TEST 91237f8 by reports/v3.2.0/extract.cjs
const FCM_TEST_MODE=true, FCM_TEST_BUILD='3200';
function setStatus(message){window.dispatchEvent(new CustomEvent('fcm-status',{detail:message}))}

// utils.js
function hashString(str) {
    let h = 7;
    for (const ch of String(str)) h = (h * 131 + ch.charCodeAt(0)) >>> 0;
    return h;
}
function hashSeed32(str) {
    const s = String(str);
    let h = 1779033703 ^ s.length;
    for (let i = 0; i < s.length; i++) {
        h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
        h = (h << 13) | (h >>> 19);
    }
    return (h ^ (h >>> 16)) >>> 0;
}
function seededRng(seed) {
    let a = seed >>> 0;
    return function () {
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
function poissonSample(lambda, maxGoals = 8) {
    const L = Math.exp(-Math.max(0.05, Math.min(5, lambda)));
    let k = 0, p = 1;
    do { k++; p *= Math.random(); } while (p > L && k <= maxGoals);
    return k - 1;
}
function clampNum(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
}
function gaussRandom() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}
function newTableRow(clubId, name) {
    return { clubId, name, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0, points: 0 };
}
function tableAddResult(rows, homeId, awayId, hg, ag) {
    const h = rows[homeId], a = rows[awayId];
    if (!h || !a || hg === null || hg === undefined || ag === null || ag === undefined) return;
    h.played++; a.played++;
    h.gf += hg; h.ga += ag; a.gf += ag; a.ga += hg;
    if (hg > ag) { h.won++; a.lost++; h.points += 3; }
    else if (hg < ag) { a.won++; h.lost++; a.points += 3; }
    else { h.drawn++; a.drawn++; h.points++; a.points++; }
}
function finishTable(rows, tiebreak = (a, b) => String(a.name).localeCompare(String(b.name))) {
    return Object.values(rows)
        .map(r => ({ ...r, gd: r.gf - r.ga }))
        .sort((a, b) => b.points - a.points || b.gd - a.gd || b.gf - a.gf || tiebreak(a, b));
}

// storage.js
const FCMStore = {
    cache: {},
    db: null,
    mode: 'ls',          // 'idb' | 'ls'
    pending: new Set(),
    slotQueue: Promise.resolve(),
    committed: Object.create(null),
    revisions: new Map(),
    failed: false,
    warned: false,
    persisted: null      // true/false/null (unbekannt)
};
const FCM_IDB_NAME = FCM_TEST_MODE ? `fcm27-test-${FCM_TEST_BUILD}` : 'fcm27';
const fallbackKey = key => FCM_TEST_MODE ? `fcm-test-${FCM_TEST_BUILD}:${key}` : key;
let backupExportPending = false;
const FCM_IDB_STORE = 'kv';
const FCM_STORE_KEYS = ['fcm_savegame_v1', 'fcm_database_v1'];
function idbRequest(req) {
    return new Promise((resolve, reject) => {
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}
function storeInit() {
    return new Promise((resolve,reject) => {
        let idb = null;
        try { idb = (typeof indexedDB !== 'undefined') ? indexedDB : null; } catch (e) { idb = null; }
        if (!idb) {
            FCMStore.mode = 'ls';
            migrateLegacySave().catch(() => {}).then(() => resolve('ls'));
            return;
        }
        let openReq;
        try {
            openReq = idb.open(FCM_IDB_NAME, 1);
        } catch (e) {
            FCMStore.mode = 'ls';
            migrateLegacySave().catch(() => {}).then(() => resolve('ls'));
            return;
        }
        let blocked = false;
        openReq.onblocked = () => {
            blocked = true;
            reject(Object.assign(Error('Lokaler Speicher blockiert. Schließe weitere Spielfenster und versuche es erneut.'),{name:'StorageBusy'}));
        };
        openReq.onupgradeneeded = () => {
            const db = openReq.result;
            if (!db.objectStoreNames.contains(FCM_IDB_STORE)) db.createObjectStore(FCM_IDB_STORE);
        };
        openReq.onerror = () => reject(openReq.error);
        openReq.onsuccess = async () => {
            if (blocked) return openReq.result.close();
            FCMStore.db = openReq.result;
            FCMStore.db.onversionchange = () => openReq.result.close();
            FCMStore.mode = 'idb';
            try {
                // Alle gespeicherten Einträge (Spielstände, Datenbank, Index) in EINER Transaktion laden – schneller Start auf dem iPhone
                const tx = FCMStore.db.transaction(FCM_IDB_STORE, 'readonly');
                const os = tx.objectStore(FCM_IDB_STORE);
                const [allKeys, allVals] = await Promise.all([idbRequest(os.getAllKeys()), idbRequest(os.getAll())]);
                allKeys.forEach((key, i) => { if (typeof allVals[i] === 'string') FCMStore.cache[key] = allVals[i]; });
                Object.assign(FCMStore.committed, FCMStore.cache);
                const safeInIdb = new Set();
                for (const key of FCM_STORE_KEYS) {
                    if (typeof FCMStore.cache[key] === 'string') {
                        safeInIdb.add(key);   // bereits in IndexedDB
                    } else {
                        // Migration: alter Spielstand aus localStorage übernehmen
                        let legacy = null;
                        try { legacy = localStorage.getItem(fallbackKey(key)); } catch (e) { legacy = null; }
                        if (legacy) {
                            const ok = await storeSet(key, legacy);
                            if (ok) safeInIdb.add(key);
                        }
                    }
                }
                // localStorage nur freigeben, wenn der Eintrag NACHWEISLICH in IndexedDB liegt
                for (const key of safeInIdb) {
                    try { localStorage.removeItem(fallbackKey(key)); } catch (e) { /* ignorieren */ }
                }
            } catch (e) {
                return reject(e);
            }
            try { await migrateLegacySave(); } catch (e) { console.error('Migration fehlgeschlagen', e); }
            resolve(FCMStore.mode);
            requestPersistentStorage();
        };
    });
}
function requestPersistentStorage() {
    try {
        if (typeof navigator === 'undefined' || !navigator.storage || !navigator.storage.persist) return Promise.resolve(null);
        return navigator.storage.persisted()
            .then(already => (already ? true : navigator.storage.persist()))
            .then(res => { FCMStore.persisted = Boolean(res); return res; })
            .catch(() => null);
    } catch (e) {
        return Promise.resolve(null);
    }
}
function storeGet(key) {
    if (FCMStore.mode === 'idb') return Object.prototype.hasOwnProperty.call(FCMStore.cache, key) ? FCMStore.cache[key] : null;
    try { return localStorage.getItem(fallbackKey(key)); } catch (e) { return null; }
}
function storeSet(key, value) {
    return storeSetMany([[key, value]]);
}
function storeSetMany(entries) {
    // null is an internal deletion marker; all stored values are strings.
    if (FCMStore.mode !== 'idb') {
        let backup;
        try {
            backup = entries.map(([k]) => [k, localStorage.getItem(fallbackKey(k))]);
            entries.forEach(([k, v]) => v === null ? localStorage.removeItem(fallbackKey(k)) : localStorage.setItem(fallbackKey(k), v));
            return Promise.resolve(true);
        } catch (e) {
            if (backup) backup.forEach(([k, v]) => { try { if (v === null) localStorage.removeItem(fallbackKey(k)); else localStorage.setItem(fallbackKey(k), v); } catch (x) {} });
            FCMStore.failed = true;
            return Promise.resolve(false);
        }
    }
    const token = {};
    entries.forEach(([k, v]) => {
        FCMStore.revisions.set(k, token);
        if (v === null) delete FCMStore.cache[k]; else FCMStore.cache[k] = v;
    });
    const p = new Promise(resolve => {
        let tx;
        let settled = false;
        const finish = ok => {
            if (settled) return;
            settled = true;
            if (!ok) FCMStore.failed = true;
            entries.forEach(([k, v]) => {
                if (ok) {
                    if (v === null) delete FCMStore.committed[k]; else FCMStore.committed[k] = v;
                }
                if (FCMStore.revisions.get(k) === token) {
                    FCMStore.revisions.delete(k);
                    if (Object.prototype.hasOwnProperty.call(FCMStore.committed, k)) FCMStore.cache[k] = FCMStore.committed[k];
                    else delete FCMStore.cache[k];
                }
            });
            if (!ok && !FCMStore.warned) {
                FCMStore.warned = true;
                try { alert('⚠️ Speichervorgang fehlgeschlagen. Bitte erneut versuchen.'); } catch (e) {}
            }
            resolve(ok);
        };
        try {
            tx = FCMStore.db.transaction(FCM_IDB_STORE, 'readwrite');
            tx.oncomplete = () => finish(true);
            tx.onabort = () => finish(false);
            const os = tx.objectStore(FCM_IDB_STORE);
            entries.forEach(([k, v]) => v === null ? os.delete(k) : os.put(v, k));
        } catch (e) {
            if (tx) { try { tx.abort(); return; } catch (x) {} }
            finish(false);
        }
    });
    FCMStore.pending.add(p);
    p.then(() => FCMStore.pending.delete(p));
    return p;
}
function storeRemove(key) {
    return storeSetMany([[key, null]]);
}
async function storeFlush() {
    let ok = !FCMStore.failed;
    let lastQueue;
    do {
        lastQueue = FCMStore.slotQueue;
        await lastQueue;
        if (!FCMStore.pending.size) continue;
        const results = await Promise.all([...FCMStore.pending]);
        if (results.some(r => r === false)) ok = false;
    } while (FCMStore.pending.size || FCMStore.slotQueue !== lastQueue);
    ok = ok && !FCMStore.failed;
    FCMStore.failed = false;
    return ok;
}
const SLOT_INDEX_KEY = 'fcm_slots';
const ACTIVE_SLOT_KEY = 'fcm_active_slot';
const LEGACY_SAVE_KEY = 'fcm_savegame_v1';
const DB_KEY_NAME = 'fcm_database_v1';
function slotKey(id) { return 'fcm_save_' + id; }
function getSlotIndex() {
    try {
        const list = JSON.parse(storeGet(SLOT_INDEX_KEY) || '[]');
        return Array.isArray(list) ? list.filter(slot => slot && typeof slot.id === 'string') : [];
    } catch (e) { return []; }
}
function getActiveSlotId() {
    const id = storeGet(ACTIVE_SLOT_KEY);
    return id && getSlotIndex().some(s => s.id === id) ? id : null;
}
function setActiveSlotId(id) {
    return queueSlotWrite(() => id ? storeSet(ACTIVE_SLOT_KEY, id) : storeRemove(ACTIVE_SLOT_KEY));
}
function createSlotId() { const base = 's' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36); let id=base; while(storeGet(slotKey(id))!=null || getSlotIndex().some(s=>s.id===id)) id=base+crypto.getRandomValues(new Uint32Array(2)).join(""); return id; }
function buildSlotMeta(gs) {
    const club = gs && gs.clubs ? gs.clubs[gs.activeClubId] : null;
    const lg = club && gs.leagues ? gs.leagues[club.leagueId] : null;
    const m = (gs && gs.meta) || {};
    return {
        manager: m.managerName || '?',
        club: club ? club.name : '?',
        league: lg ? lg.name : '',
        season: m.season || '',
        phase: m.phase || '',
        matchday: m.matchday || 1,
        preseasonWeek: m.preseasonWeek || 1,
        gameDate: m.currentDate || '',
        budget: club ? club.budget : 0,
        savedAt: new Date().toISOString()
    };
}
function buildSlotIndexWithMeta(meta) {
    const list = getSlotIndex();
    const i = list.findIndex(s => s.id === meta.id);
    if (i >= 0) list[i] = { ...list[i], ...meta };
    else list.push(meta);
    return list;
}
function queueSlotWrite(write) {
    const next = FCMStore.slotQueue.then(write).catch(error => {
        console.error('Slot-Schreibvorgang fehlgeschlagen', error);
        FCMStore.failed = true;
        return false;
    });
    FCMStore.slotQueue = next;
    return next;
}
function saveSlotAtomic(id, saveText, gs, opts = {}) {
    const meta = { id, ...buildSlotMeta(gs) };
    return queueSlotWrite(() => {
        const entries = [[slotKey(id), saveText], [SLOT_INDEX_KEY, JSON.stringify(buildSlotIndexWithMeta(meta))]];
        if (opts.activate) entries.push([ACTIVE_SLOT_KEY, id]);
        if (opts.db && !storeGet(DB_KEY_NAME)) entries.push([DB_KEY_NAME, opts.db]);
        return storeSetMany(entries);
    });
}
function deleteSlot(id) {
    return queueSlotWrite(() => {
        const entries = [[slotKey(id), null], [SLOT_INDEX_KEY, JSON.stringify(getSlotIndex().filter(s => s.id !== id))]];
        if (storeGet(ACTIVE_SLOT_KEY) === id) entries.push([ACTIVE_SLOT_KEY, null]);
        return storeSetMany(entries);
    });
}
async function migrateLegacySave() {
    let legacy = storeGet(LEGACY_SAVE_KEY);
    if (!legacy) {
        try { legacy = localStorage.getItem(fallbackKey(LEGACY_SAVE_KEY)); } catch (e) { legacy = null; }
    }
    if (!legacy) return true;
    if (getSlotIndex().length === 0) {
        let gs = null;
        try { gs = JSON.parse(legacy); } catch (e) { gs = null; }
        if (!gs || !gs.activeClubId) {
            console.warn('Alter Spielstand ist unvollständig – er bleibt unverändert erhalten.');
            return false;
        }
        let ok = false;
        try { ok = await saveSlotAtomic('s1', legacy, gs, { activate: true }); } catch (e) { ok = false; }
        if (!ok) {
            console.warn('Migration des alten Spielstands fehlgeschlagen – alter Spielstand bleibt erhalten.');
            return false;
        }
    }
    if (!(await storeRemove(LEGACY_SAVE_KEY))) return false;
    try { localStorage.removeItem(fallbackKey(LEGACY_SAVE_KEY)); } catch (e) { /* ignorieren */ }
    return true;
}
function backupFileName(meta) {
    const clean = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
    // Immer derselbe Dateiname je Verein: beim Sichern in "Dateien" einfach "Ersetzen" wählen
    return `FCM27_Backup_${clean(meta.club) || 'Spielstand'}.json`;
}
function exportSlotBackup(id, snapshot) {
    if (backupExportPending) return Promise.resolve(false);
    // Listenexport liest den letzten bestätigten Stand, auch während eines Autosaves.
    const save = snapshot?.save ?? (FCMStore.mode === 'idb' ? FCMStore.committed[slotKey(id)] : storeGet(slotKey(id)));
    if (!save) { alert('Spielstand nicht gefunden.'); return Promise.resolve(false); }
    const meta = snapshot?.meta ?? (getSlotIndex().find(s => s.id === id) || {});
    const payload = JSON.stringify({
        fcmBackup: 2,
        version: typeof GAME_VERSION !== 'undefined' ? GAME_VERSION : '',
        exportedAt: new Date().toISOString(),
        slot: meta,
        save,
        db: (FCMStore.mode === 'idb' ? FCMStore.committed[DB_KEY_NAME] : storeGet(DB_KEY_NAME)) || null
    });
    const name = backupFileName(meta);
    const blob = new Blob([payload], { type: 'application/json' });
    // Als Web-App (Home-Bildschirm) klappt der Download auf dem iPhone besser über "Teilen"
    try {
        const file = (typeof File !== 'undefined') ? new File([blob], name, { type: 'application/json' }) : null;
        if (file && navigator.standalone && navigator.canShare && navigator.canShare({ files: [file] })) {
            // Erfolg erst melden, wenn der Teilen-Dialog wirklich abgeschlossen wurde (Abbrechen = kein Backup)
            backupExportPending = true;
            return navigator.share({ files: [file], title: name }).then(() => true).catch(() => false).finally(() => { backupExportPending = false; });
        }
    } catch (e) { backupExportPending = false; /* weiter mit Download */ }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    backupExportPending = true;
    try { a.click(); }
    catch (_) {
        URL.revokeObjectURL(url);
        backupExportPending = false;
        return Promise.resolve(false);
    } finally { a.remove(); }
    setTimeout(() => { URL.revokeObjectURL(url); backupExportPending = false; }, 1200);
    return Promise.resolve(true);
}
function validateSaveObject(gs) {
    if (!gs || typeof gs !== 'object' || Array.isArray(gs)) return 'Der Spielstand ist leer oder hat ein falsches Format.';
    if (!gs.meta || typeof gs.meta !== 'object') return 'Im Spielstand fehlen die Grunddaten (meta).';
    if (!gs.activeClubId) return 'Im Spielstand ist kein eigener Verein hinterlegt.';
    if (!gs.clubs || typeof gs.clubs !== 'object') return 'Im Spielstand fehlen die Vereinsdaten.';
    if (!gs.clubs[gs.activeClubId]) return 'Der eigene Verein fehlt in den Vereinsdaten des Spielstands.';
    if (!gs.leagues || typeof gs.leagues !== 'object' || Object.keys(gs.leagues).length === 0) return 'Im Spielstand fehlen die Ligadaten.';
    if (!Array.isArray(gs.players) || gs.players.length === 0) return 'Im Spielstand fehlen die Spielerdaten.';
    const record = v => v && typeof v === 'object' && !Array.isArray(v);
    if (!record(gs.meta) || !record(gs.clubs) || !record(gs.leagues)) return 'Ungültige Grunddaten.';
    if (gs.saveFmt !== undefined && gs.saveFmt !== 2 && gs.saveFmt !== 1) return 'Unbekanntes Spielstandformat.';
    if (!record(gs.clubs[gs.activeClubId])) return 'Ungültiger eigener Verein.';
    const club = gs.clubs[gs.activeClubId];
    if (!club.leagueId || !record(gs.leagues[club.leagueId])) return 'Die Liga des eigenen Vereins fehlt.';
    const packed = gs.saveFmt === 2;
    for (const [id, entry] of Object.entries(gs.leagues)) {
        if (!record(entry) || entry.id !== id || typeof entry.name !== 'string') return 'Beschädigte Liga.';
    }
    for (const entry of Object.values(gs.clubs)) {
        if (!record(entry) || typeof entry.name !== 'string' || !gs.leagues[entry.leagueId]) return 'Beschädigter Verein.';
    }
    const ids = new Set();
    for (const p of gs.players) {
        if (packed ? (!Array.isArray(p) || p.length < 10 || (p.length > 10 && !record(p[10]))) : !record(p)) return 'Beschädigte Spielerdaten.';
        if (packed && p[10] && SAVE_PLAYER_KEYS.some(key => Object.prototype.hasOwnProperty.call(p[10], key))) return 'Widersprüchliche Spielerdaten.';
        const id = packed ? p[0] : p.id;
        const name = packed ? p[3] : p.name;
        const rating = packed ? p[5] : p.rating;
        if ((typeof id !== 'string' && typeof id !== 'number') || String(id) === '' || ids.has(String(id)) || typeof name !== 'string' || !name.trim() || !Number.isFinite(rating)) return 'Ungültiger oder doppelter Spieler.';
        const clubId = packed ? p[1] : p.clubId;
        if (clubId && clubId !== 'free' && !gs.clubs[clubId]) return 'Ein Spieler ist einem unbekannten Verein zugeordnet.';
        ids.add(String(id));
    }
    if (gs.schedule != null) {
        if (!record(gs.schedule)) return 'Ungültiger Spielplan.';
        for (const league of Object.values(gs.schedule)) {
            if (!record(league) || !Array.isArray(league.matchdays)) return 'Beschädigter Ligaspielplan.';
            for (const day of league.matchdays) {
                if (!record(day) || !Array.isArray(day.matches)) return 'Beschädigter Spieltag.';
                for (const m of day.matches) {
                    if (Array.isArray(m) ? (!packed || m.length < 4 || m[0] == null || m[1] == null || (m[5] != null && !record(m[5]))) : (!record(m) || m.homeId == null || m.awayId == null)) return 'Beschädigte Begegnung.';
                }
            }
        }
    }
    if (gs.statistics != null && (!record(gs.statistics) || !record(gs.statistics.seasons) ||
        !record(gs.statistics.clubs) || !Array.isArray(gs.statistics.transfers))) return 'Beschädigte Statistikdaten.';
    return '';
}
function readSavedState(text) {
    const state = JSON.parse(text);
    const error = validateSaveObject(state);
    if (error) throw Error(error);
    return expandSavedState(state);
}
async function importSlotBackup(text) {
    let data;
    try { data = JSON.parse(text); } catch (e) { alert('Die Datei ist keine gültige Backup-Datei.'); return null; }
    let save = null;
    let db = null;
    if (data && data.fcmBackup && typeof data.save === 'string') {
        if (![1, 2].includes(Number(data.fcmBackup))) { alert('Dieses Backup stammt aus einer neueren Spielversion und kann hier nicht geladen werden.'); return null; }
        save = data.save;
        db = typeof data.db === 'string' ? data.db : null;
    } else if (data && data.meta && data.activeClubId) {
        save = text; // altes Backup ("Backup exportieren" aus dem Admin bis v1.8)
    }
    if (!save) { alert('In der Datei wurde kein Spielstand gefunden.'); return null; }
    let gs;
    try { gs = JSON.parse(save); } catch (e) { alert('Der Spielstand in der Datei ist beschädigt.'); return null; }
    const useDb = db && !storeGet(DB_KEY_NAME) ? db : null;
    if (useDb) {
        try { const snapshot = JSON.parse(useDb); if (!snapshot || !Array.isArray(snapshot.players) || !snapshot.clubs || !snapshot.leagues) throw Error('snapshot'); }
        catch (e) { alert('Die Datenbank im Backup ist beschädigt.'); return null; }
    }
    const err = validateSaveObject(gs);
    if (err) { alert('⚠️ Backup nicht importiert:\n\n' + err); return null; }
    const id = createSlotId();
    let ok = false;
    try { ok = await saveSlotAtomic(id, save, gs, { db: useDb }); } catch (e) { ok = false; }
    if (!ok) {
        alert('⚠️ Das Backup konnte nicht gespeichert werden (Speicher voll oder privater Modus).');
        return null;
    }
    return id;
}

// settings.js
const CREST_KEY = 'fcm_crests_v1';
let legacyCrestRaw, legacyCrestMap;
function readCrests() {
    const raw=storeGet(CREST_KEY);
    if (raw!==legacyCrestRaw) {
        legacyCrestRaw=raw;
        try { legacyCrestMap=JSON.parse(raw || '{}') || {}; } catch (_) { legacyCrestMap={}; }
    }
    return legacyCrestMap || {};
}
function clubCrestSource(club) {
    if (!club) return 'logo.png';
    const imported=PackageStore.image('clubs',club.id);
    if (imported) return imported;
    const custom = readCrests();
    if (Object.prototype.hasOwnProperty.call(custom, club.id)) {
        const src = custom[club.id];
        if (typeof src === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(src)) return src;
    }
    const label = String(club.name || 'FC').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9 ]/g,'').trim().split(/ +/).map(x=>x[0]).join('').slice(0,3).toUpperCase() || 'FC';
    const hue = Array.from(String(club.id || club.name)).reduce((a,c)=>(a*31+c.charCodeAt(0))%360,0);
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 72"><path d="M5 5H59V38Q59 57 32 68Q5 57 5 38Z" fill="hsl('+hue+',45%,28%)" stroke="#e8bd62" stroke-width="3"/><text x="32" y="39" text-anchor="middle" fill="white" font-family="sans-serif" font-size="17" font-weight="bold">'+label+'</text><path d="M19 48H45" stroke="#e8bd62" stroke-width="3"/></svg>';
    return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
const SETTINGS_KEY = 'fcm_settings';
const SETTINGS_DEFAULTS = {
    sound: true,       // Sounds an/aus
    wakeLock: true,    // Bildschirm bleibt an, solange das Spiel geöffnet ist
    interviews: true,  // Trainer-Interviews vor/nach manchen Spielen
    preTalk: true,     // Ansprache vor dem Spiel anbieten (überspringbar)
    transferNews: true, // v1.29: Transfernews der Konkurrenz im Postfach (gebündelt pro Woche)
    weekPlan: 'needed',  // v1.33: Wochenplanung: 'always' | 'needed' | 'co'
    matchPrep: 'always', // v1.33: Spielvorbereitung: 'always' | 'needed' | 'co'
    coLineup: false,     // v1.33: Co-Trainer stellt vor jedem Spiel auf (mit Rotation)
    dramaSlow: true,     // v1.36: knappe Schlussphase im Ticker langsamer
    difficulty: 'normal',  // 'easy' | 'normal' | 'hard'
    openSections: {}       // aufgeklappte Abschnitte in den Einstellungen
};
const DIFFICULTY_LEVELS = {
    easy:   { label: 'Leicht',  icon: '🙂', str: 0.10,  rev: 1.05, nego: 0.00, inj: 0.90, desc: 'Entspannt: etwas mehr Einnahmen, großzügigere Verhandlungspartner.' },
    normal: { label: 'Normal',  icon: '⚽', str: -0.08, rev: 1.00, nego: 0.02, inj: 1.00, desc: 'Realistisch: Favoriten verlieren öfter, Verhandlungen sind härter.' },
    hard:   { label: 'Schwer',  icon: '🔥', str: -0.25, rev: 0.92, nego: 0.05, inj: 1.15, desc: 'Hart: Dein Team startet mit Nachteil, weniger Geld, mehr Verletzte.' }
};
function getSettings() {
    let s = {};
    try { s = JSON.parse(storeGet(SETTINGS_KEY) || '{}') || {}; } catch (e) { s = {}; }
    delete s.theme;
    return { ...SETTINGS_DEFAULTS, ...s };
}
function getSetting(key) {
    return getSettings()[key];
}
function getDifficulty() {
    return DIFFICULTY_LEVELS[getSetting('difficulty')] || DIFFICULTY_LEVELS.normal;
}

// sound.js
const audioRandom = (() => {
    let state = 0x3e27a9b5;
    return () => {
        state ^= state << 13;
        state ^= state >>> 17;
        state ^= state << 5;
        return (state >>> 0) / 4294967296;
    };
})();
const SoundFX = {
    ctx: null,
    master: null,
    noise: null,
    amb: null,             // laufende Stadion-Atmosphäre
    eventsMuted: false,    // true während "Bis zur Pause vorspulen"
    lastPlay: {},
    unlocked: false,       // iPhone: Audio wurde per Berührung freigeschaltet
    silentEl: null,
    _remotePlayers: [],
    _skipRemoteAmbienceOnce: false,
    REAL_SFX: {}, // Standardsynthese. Dateien werden ausschließlich als lokales Paket geladen.

    enabled() {
        return Boolean(getSetting('sound'));
    },

    // AudioContext erst nach einer Nutzer-Interaktion erzeugen (iPhone-Vorgabe)
    ensure() {
        if (!this.enabled()) return null;
        if (!this.ctx) {
            const AC = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
            if (!AC) return null;
            try {
                this.ctx = new AC();
                this.master = this.ctx.createGain();
                this.master.gain.value = 0.82;
                const comp = this.ctx.createDynamicsCompressor ? this.ctx.createDynamicsCompressor() : null;
                if (comp) {
                    comp.threshold.value = -10;
                    comp.knee.value = 12;
                    comp.ratio.value = 4;
                    comp.attack.value = 0.005;
                    comp.release.value = 0.15;
                    this.master.connect(comp);
                    comp.connect(this.ctx.destination);
                } else {
                    this.master.connect(this.ctx.destination);
                }
                this.noise = this.makeNoiseBuffer(2);
                this.makeStadiumVerb();
                this.makeRoomVerb();
            } catch (e) {
                this.ctx = null;
                return null;
            }
        }
        // iPhone kennt neben 'suspended' auch 'interrupted' (z. B. nach Anruf / App-Wechsel)
        if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
        return this.ctx;
    },

    // Muss direkt in einer Berührung (touchend/click) aufgerufen werden – sonst bleibt Safari stumm
    unlock() {
        if (!this.enabled()) return;
        // 1) iOS 17+: Wiedergabe-Modus "playback" -> Ton auch bei aktivem Stummschalter
        try {
            if (typeof navigator !== 'undefined' && navigator.audioSession && navigator.audioSession.type !== 'playback') {
                navigator.audioSession.type = 'playback';
            }
        } catch (e) { /* ältere Geräte */ }
        // 2) Ältere iPhones: kurzer stiller HTML-Audio-Clip schaltet ebenfalls auf "Wiedergabe" um
        if (!this.unlocked) {
            try {
                if (!this.silentEl) {
                    this.silentEl = new Audio('data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==');
                    this.silentEl.setAttribute('playsinline', '');
                    this.silentEl.volume = 0.01;
                }
                const pr = this.silentEl.play();
                if (pr && pr.catch) pr.catch(() => {});
            } catch (e) { /* ignorieren */ }
        }
        // 3) AudioContext innerhalb der Berührung erzeugen/fortsetzen und einen stillen Puffer abspielen
        const ctx = this.ensure();
        if (!ctx) return;
        try {
            const buf = ctx.createBuffer(1, 1, 22050);
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.connect(ctx.destination);
            src.start(0);
        } catch (e) { /* ignorieren */ }
        if (ctx.state === 'running') this.unlocked = true;
        this.ensureCrowd();
    },

    statusLabel() {
        if (!this.enabled()) return 'aus';
        const AC = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
        if (!AC) return '❌ Browser unterstützt kein Web-Audio';
        if (!this.ctx) return '⏳ startet beim nächsten Tippen';
        if (this.ctx.state === 'running') return '✅ aktiv';
        return '⏳ blockiert – einmal auf den Bildschirm tippen';
    },

    // Weiter Stadionhall (2,3 s) für Schiri-Pfiffe, Fan-Pfiffe & Außenklänge
    makeStadiumVerb() {
        if (!this.ctx.createConvolver) return;
        const R = this.ctx.sampleRate, n = Math.round(R * 2.3);
        const ir = this.ctx.createBuffer(2, n, R);
        for (let c = 0; c < 2; c++) {
            const d = ir.getChannelData(c);
            let lp = 0;
            const pre = Math.round(R * (0.028 + c * 0.005));
            for (let i = pre; i < n; i++) {
                const t = (i - pre) / R;
                lp += 0.32 * ((audioRandom() * 2 - 1) - lp);
                const early = (i - pre < R * 0.11 && audioRandom() < 0.005) ? 3.5 : 1;
                d[i] = lp * Math.exp(-t * 2.9) * early;
            }
        }
        this.verb = this.ctx.createConvolver();
        this.verb.buffer = ir;
        this.verbIn = this.ctx.createGain();
        this.verbIn.gain.value = 0.52;
        this.verbIn.connect(this.verb);
        this.verb.connect(this.master);
    },

    // Kompakter Raumhall (0,46 s) für Kabine & Büro (Ansprachen, Verhandlungen, Türknallen)
    makeRoomVerb() {
        if (!this.ctx.createConvolver) return;
        const R = this.ctx.sampleRate, n = Math.round(R * 0.46);
        const ir = this.ctx.createBuffer(2, n, R);
        const taps = [0.011, 0.019, 0.029, 0.041, 0.058, 0.079];
        for (let c = 0; c < 2; c++) {
            const d = ir.getChannelData(c);
            let lp = 0;
            for (let i = 0; i < n; i++) {
                const t = i / R;
                lp += 0.45 * ((audioRandom() * 2 - 1) - lp);
                d[i] = lp * Math.exp(-t * 11.5) * 0.45;
            }
            taps.forEach((tp, idx) => {
                const pos = Math.round((tp + c * 0.0025) * R);
                if (pos < n) d[pos] += (idx % 2 === 0 ? 1 : -1) * Math.exp(-tp * 14) * 0.85;
            });
        }
        this.roomVerb = this.ctx.createConvolver();
        this.roomVerb.buffer = ir;
        this.roomVerbIn = this.ctx.createGain();
        this.roomVerbIn.gain.value = 0.42;
        this.roomVerbIn.connect(this.roomVerb);
        this.roomVerb.connect(this.master);
    },

    toOut(node, send = 0.35) {
        node.connect(this.master);
        if (this.verbIn && send > 0) {
            const s = this.ctx.createGain();
            s.gain.value = send;
            node.connect(s);
            s.connect(this.verbIn);
        }
    },

    toRoom(node, send = 0.35) {
        node.connect(this.master);
        if (this.roomVerbIn && send > 0) {
            const s = this.ctx.createGain();
            s.gain.value = send;
            node.connect(s);
            s.connect(this.roomVerbIn);
        }
    },

    makeNoiseBuffer(seconds) {
        const len = Math.floor(this.ctx.sampleRate * seconds);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
            const w = audioRandom() * 2 - 1;
            b0 = 0.99765 * b0 + w * 0.0990460;
            b1 = 0.96300 * b1 + w * 0.2965164;
            b2 = 0.57000 * b2 + w * 1.0526913;
            d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2;
        }
        return buf;
    },

    throttle(key, minGapMs) {
        const now = Date.now();
        if (this.lastPlay[key] && now - this.lastPlay[key] < minGapMs) return false;
        this.lastPlay[key] = now;
        return true;
    },

    // ---------- Bausteine ----------
    noiseSource(loop = false) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noise;
        src.loop = loop;
        if (!loop) src.loopStart = 0;
        return src;
    },

    envGain(t0, attack, hold, release, peak) {
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + attack);
        g.gain.setValueAtTime(Math.max(0.0002, peak), t0 + attack + hold);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + hold + release);
        return g;
    },

    filter(type, freq, q = 1) {
        const f = this.ctx.createBiquadFilter();
        f.type = type;
        f.frequency.value = freq;
        f.Q.value = q;
        return f;
    },

    crowdBurst({ t = 0, dur = 2, attack = 0.2, release = 1.5, peak = 0.5, f0 = 900, f1 = 1200, q = 0.8, type = 'bandpass' }) {
        const ctx = this.ctx;
        const t0 = ctx.currentTime + t;
        const src = this.noiseSource(true);
        const bp = this.filter(type, f0, q);
        bp.frequency.setValueAtTime(f0, t0);
        bp.frequency.linearRampToValueAtTime(f1, t0 + attack + dur * 0.5);
        const g = this.envGain(t0, attack, Math.max(0, dur - attack), release, peak);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.master);
        src.start(t0, audioRandom());
        src.stop(t0 + dur + release + 0.1);
    },

    // Physische Dual-Kammer-Trillerpfeife mit Korkkugel, Atemluft & Sättigung
    whistleTone(t, dur, vol = 0.24, dropOff = false) {
        const ctx = this.ctx;
        const t0 = ctx.currentTime + t;
        const f = 2760 + audioRandom() * 110;
        const endF = dropOff ? f * 0.84 : f * 0.985;

        const out = ctx.createGain();
        out.gain.setValueAtTime(0.0001, t0);
        out.gain.exponentialRampToValueAtTime(vol, t0 + 0.018);
        out.gain.setValueAtTime(vol, t0 + Math.max(0.03, dur - 0.06));
        out.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.04);

        const shaper = ctx.createWaveShaper();
        const curve = new Float32Array(256);
        for (let i = 0; i < 256; i++) {
            const x = (i * 2) / 255 - 1;
            curve[i] = Math.tanh(x * 1.8);
        }
        shaper.curve = curve;

        // Korkkugel-Triller (~36 Hz)
        const trem = ctx.createGain();
        trem.gain.value = 0.64;
        const lfo = ctx.createOscillator();
        lfo.frequency.setValueAtTime(33, t0);
        lfo.frequency.linearRampToValueAtTime(dropOff ? 26 : 39, t0 + dur);
        const lfoG = ctx.createGain();
        lfoG.gain.value = 0.36;
        lfo.connect(lfoG);
        lfoG.connect(trem.gain);

        const mkOsc = (freq, endFreq, g, type = 'sine') => {
            const o = ctx.createOscillator();
            o.type = type;
            o.frequency.setValueAtTime(freq * 0.88, t0);
            o.frequency.exponentialRampToValueAtTime(freq, t0 + 0.032);
            if (dropOff) {
                o.frequency.setValueAtTime(freq, t0 + dur * 0.65);
                o.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
            }
            const fm = ctx.createGain();
            fm.gain.value = freq * 0.022;
            lfo.connect(fm);
            fm.connect(o.frequency);
            const og = ctx.createGain();
            og.gain.value = g;
            o.connect(og);
            og.connect(trem);
            o.start(t0);
            o.stop(t0 + dur + 0.08);
        };

        mkOsc(f, endF, 0.72, 'sine');
        mkOsc(f * 1.096, endF * 1.096, 0.38, 'sine');
        mkOsc(f * 2.0, endF * 2.0, 0.07, 'triangle');

        // Anblas-Atemluft
        const nz = this.noiseSource(true);
        const bp = this.filter('bandpass', f * 1.05, 5.5);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.65, t0);
        ng.gain.exponentialRampToValueAtTime(0.32, t0 + 0.08);
        nz.connect(bp);
        bp.connect(ng);
        ng.connect(trem);
        nz.start(t0, audioRandom());
        nz.stop(t0 + dur + 0.08);

        trem.connect(shaper);
        shaper.connect(out);
        this.toOut(out, 0.58);
        lfo.start(t0);
        lfo.stop(t0 + dur + 0.08);
    },

    // Realistischer einzelner Handklatscher (Stereo-Panorama + Kabinenhall)
    clap(t, vol = 0.35, pan = 0) {
        const ctx = this.ctx;
        const t0 = ctx.currentTime + t;
        const src = this.noiseSource(false);
        const bp1 = this.filter('bandpass', 1150 + audioRandom() * 350, 1.3);
        const bp2 = this.filter('bandpass', 2400 + audioRandom() * 500, 1.8);
        const g = this.envGain(t0, 0.003, 0.008, 0.075, vol);
        const mix = ctx.createGain();
        mix.gain.value = 0.9;
        src.connect(bp1);
        src.connect(bp2);
        bp1.connect(mix);
        bp2.connect(mix);
        mix.connect(g);
        if (ctx.createStereoPanner) {
            const p = ctx.createStereoPanner();
            p.pan.value = Math.max(-1, Math.min(1, pan));
            g.connect(p);
            this.toRoom(p, 0.38);
        } else {
            this.toRoom(g, 0.38);
        }
        src.start(t0, audioRandom() * 1.5);
        src.stop(t0 + 0.14);
    },

    // Natürliche menschliche Stimme: Glottis-Puls + Brustresonanz + 3 Vokal-Formanten + Atemanteil
    voice({
        t = 0, dur = 0.3, f0 = 160, f1 = null, vowel = 'a',
        vol = 0.24, voices = 1, detune = 0.02, vibrato = 0.01,
        attack = 0.025, release = 0.08, breath = 0.12, pan = 0, room = true
    }) {
        const ctx = this.ctx;
        const t0 = ctx.currentTime + t;
        const formants = {
            a: [760, 1220, 2550],
            o: [460, 860, 2450],
            u: [320, 780, 2300],
            m: [250, 460, 2100],
            e: [440, 1880, 2600]
        }[vowel] || [680, 1150, 2500];

        const out = this.envGain(t0, attack, Math.max(0.01, dur - attack), release, vol);
        const fChest = this.filter('lowpass', 220, 1.1);
        const f1n = this.filter('bandpass', formants[0], 5.5);
        const f2n = this.filter('bandpass', formants[1], 6.5);
        const f3n = this.filter('bandpass', formants[2], 8.0);

        const mix = ctx.createGain();
        mix.gain.value = vowel === 'm' ? 2.1 : 3.4;

        const gChest = ctx.createGain(); gChest.gain.value = vowel === 'm' ? 0.55 : 0.32;
        const g1 = ctx.createGain(); g1.gain.value = 1.0;
        const g2 = ctx.createGain(); g2.gain.value = vowel === 'm' ? 0.35 : 0.72;
        const g3 = ctx.createGain(); g3.gain.value = vowel === 'm' ? 0.12 : 0.32;

        fChest.connect(gChest); gChest.connect(mix);
        f1n.connect(g1); g1.connect(mix);
        f2n.connect(g2); g2.connect(mix);
        f3n.connect(g3); g3.connect(mix);
        mix.connect(out);

        if (ctx.createStereoPanner) {
            const p = ctx.createStereoPanner();
            p.pan.value = Math.max(-1, Math.min(1, pan));
            out.connect(p);
            if (room) this.toRoom(p, 0.32); else this.toOut(p, 0.32);
        } else {
            if (room) this.toRoom(out, 0.32); else this.toOut(out, 0.32);
        }

        // Glottis-Dämpfung (weicher als roher Sägezahn)
        const glottisLP = this.filter('lowpass', 1950, 0.7);
        glottisLP.connect(fChest);
        glottisLP.connect(f1n);
        glottisLP.connect(f2n);
        glottisLP.connect(f3n);

        for (let v = 0; v < voices; v++) {
            const osc = ctx.createOscillator();
            osc.type = vowel === 'm' ? 'triangle' : 'sawtooth';
            const det = voices > 1 ? (audioRandom() * 2 - 1) * detune : 0;
            osc.frequency.setValueAtTime(f0 * (1 + det), t0);
            if (f1) osc.frequency.exponentialRampToValueAtTime(Math.max(45, f1 * (1 + det)), t0 + dur);
            if (vibrato) {
                const l = ctx.createOscillator();
                l.frequency.value = 5.2 + audioRandom() * 1.2;
                const lg = ctx.createGain();
                lg.gain.value = f0 * vibrato;
                l.connect(lg);
                lg.connect(osc.frequency);
                l.start(t0);
                l.stop(t0 + dur + release + 0.05);
            }
            const vg = ctx.createGain();
            vg.gain.value = 1 / voices;
            osc.connect(vg);
            vg.connect(glottisLP);
            osc.start(t0);
            osc.stop(t0 + dur + release + 0.05);
        }

        // Feiner Atem-/Stimmband-Hauch
        if (breath > 0) {
            const nz = this.noiseSource(true);
            const bp = this.filter('bandpass', formants[1], 3.0);
            const bg = ctx.createGain();
            bg.gain.value = breath;
            nz.connect(bp);
            bp.connect(bg);
            bg.connect(f1n);
            bg.connect(f2n);
            nz.start(t0, audioRandom());
            nz.stop(t0 + dur + release + 0.05);
        }
    },

    // ---------- Stadion-Akustik-Synthese (integriert, keine crowd.js nötig) ----------
    crowd: {},
    crowdQueued: false,
    crowdProgress: 0,
    excite: 0.3,
    previewUntil: 0,

    JOB_NAMES: [
        'calm', 'excited', 'roar', 'groan', 'ooh',
        'jeers', 'applause', 'post', 'shouts',
        'chantClap', 'chantOle', 'chantOh'
    ],

    _makeBiquad(type, freq, Q, sr) {
        const w0 = (2 * Math.PI * Math.min(freq, sr * 0.45)) / sr;
        const cosW = Math.cos(w0), sinW = Math.sin(w0);
        const alpha = sinW / (2 * Math.max(0.1, Q));
        let b0, b1, b2, a0, a1, a2;
        if (type === 'bandpass') {
            b0 = alpha; b1 = 0; b2 = -alpha;
            a0 = 1 + alpha; a1 = -2 * cosW; a2 = 1 - alpha;
        } else if (type === 'lowpass') {
            b0 = (1 - cosW) / 2; b1 = 1 - cosW; b2 = (1 - cosW) / 2;
            a0 = 1 + alpha; a1 = -2 * cosW; a2 = 1 - alpha;
        } else {
            b0 = (1 + cosW) / 2; b1 = -(1 + cosW); b2 = (1 + cosW) / 2;
            a0 = 1 + alpha; a1 = -2 * cosW; a2 = 1 - alpha;
        }
        const nb0 = b0 / a0, nb1 = b1 / a0, nb2 = b2 / a0, na1 = a1 / a0, na2 = a2 / a0;
        let z1 = 0, z2 = 0;
        return (x) => {
            const y = nb0 * x + z1;
            z1 = nb1 * x - na1 * y + z2;
            z2 = nb2 * x - na2 * y;
            return y;
        };
    },

    _finishStereoBuffer(L, R, sr, { reverbMix = 0.28, loopFadeSec = 0, targetPeak = 0.86 } = {}) {
        const len = L.length;
        if (reverbMix > 0) {
            const d1 = Math.round(sr * 0.043), d2 = Math.round(sr * 0.071);
            const d3 = Math.round(sr * 0.113), d4 = Math.round(sr * 0.167);
            const outL = new Float32Array(len), outR = new Float32Array(len);
            let lpL = 0, lpR = 0;
            for (let i = 0; i < len; i++) {
                const rL = (i >= d1 ? R[i - d1] * 0.45 : 0) + (i >= d3 ? L[i - d3] * 0.32 : 0);
                const rR = (i >= d2 ? L[i - d2] * 0.45 : 0) + (i >= d4 ? R[i - d4] * 0.32 : 0);
                lpL += 0.25 * (rL - lpL);
                lpR += 0.25 * (rR - lpR);
                outL[i] = L[i] + lpL * reverbMix;
                outR[i] = R[i] + lpR * reverbMix;
            }
            L.set(outL);
            R.set(outR);
        }
        if (loopFadeSec > 0) {
            const xf = Math.min(Math.floor(len * 0.25), Math.round(sr * loopFadeSec));
            for (let i = 0; i < xf; i++) {
                const t = i / xf;
                const gIn = Math.sin(t * Math.PI * 0.5);
                const gOut = Math.cos(t * Math.PI * 0.5);
                const tailIdx = len - xf + i;
                L[i] = L[i] * gIn + L[tailIdx] * gOut;
                R[i] = R[i] * gIn + R[tailIdx] * gOut;
            }
            const trimLen = len - xf;
            L = L.subarray(0, trimLen);
            R = R.subarray(0, trimLen);
        }
        let peak = 0.0001;
        for (let i = 0; i < L.length; i++) {
            L[i] = Math.tanh(L[i] * 1.15);
            R[i] = Math.tanh(R[i] * 1.15);
            const m = Math.max(Math.abs(L[i]), Math.abs(R[i]));
            if (m > peak) peak = m;
        }
        const scale = targetPeak / peak;
        for (let i = 0; i < L.length; i++) {
            L[i] *= scale;
            R[i] *= scale;
        }
        const buf = this.ctx.createBuffer(2, L.length, sr);
        if (buf.copyToChannel) {
            buf.copyToChannel(L, 0);
            buf.copyToChannel(R, 1);
        } else {
            buf.getChannelData(0).set(L);
            buf.getChannelData(1).set(R);
        }
        return buf;
    },

    _injectClaps(L, R, sr, startSec, endSec, densityPerSec, amp = 0.35) {
        const startIdx = Math.max(0, Math.floor(startSec * sr));
        const endIdx = Math.min(L.length, Math.floor(endSec * sr));
        const totalClaps = Math.floor((endSec - startSec) * densityPerSec);
        const clapLen = Math.round(sr * 0.045);
        for (let c = 0; c < totalClaps; c++) {
            const pos = startIdx + Math.floor(audioRandom() * Math.max(1, endIdx - startIdx - clapLen));
            const pan = audioRandom();
            const gL = Math.cos(pan * Math.PI * 0.5) * amp * (0.5 + audioRandom() * 0.8);
            const gR = Math.sin(pan * Math.PI * 0.5) * amp * (0.5 + audioRandom() * 0.8);
            let prev = 0;
            for (let k = 0; k < clapLen; k++) {
                const env = Math.exp(-k / (sr * (0.006 + audioRandom() * 0.004)));
                const raw = (audioRandom() * 2 - 1);
                const bp = raw - prev * 0.72;
                prev = raw;
                const s = bp * env;
                L[pos + k] += s * gL;
                R[pos + k] += s * gR;
            }
        }
    },

    _buildStadiumBuffer(name) {
        const sr = this.ctx.sampleRate;

        if (name === 'calm' || name === 'excited') {
            const isExc = name === 'excited';
            const dur = 8.5;
            const len = Math.round(sr * dur);
            const L = new Float32Array(len), R = new Float32Array(len);
            const fL1 = this._makeBiquad('bandpass', isExc ? 440 : 320, 1.3, sr);
            const fL2 = this._makeBiquad('bandpass', isExc ? 980 : 720, 1.8, sr);
            const fR1 = this._makeBiquad('bandpass', isExc ? 465 : 340, 1.3, sr);
            const fR2 = this._makeBiquad('bandpass', isExc ? 1030 : 760, 1.8, sr);
            let b0L = 0, b1L = 0, b0R = 0, b1R = 0;
            for (let i = 0; i < len; i++) {
                const t = i / sr;
                const swell = 0.85 + 0.15 * Math.sin(2 * Math.PI * t * (isExc ? 0.35 : 0.18));
                const wL = audioRandom() * 2 - 1, wR = audioRandom() * 2 - 1;
                b0L = 0.992 * b0L + wL * 0.08; b1L = 0.94 * b1L + wL * 0.18;
                b0R = 0.992 * b0R + wR * 0.08; b1R = 0.94 * b1R + wR * 0.18;
                const base = isExc ? 0.55 : 0.34;
                L[i] = (fL1(b0L + b1L) * 1.4 + fL2(b1L) * 0.9) * base * swell;
                R[i] = (fR1(b0R + b1R) * 1.4 + fR2(b1R) * 0.9) * base * swell;
            }
            if (isExc) this._injectClaps(L, R, sr, 0.2, dur - 0.2, 45, 0.18);
            return this._finishStereoBuffer(L, R, sr, { reverbMix: 0.25, loopFadeSec: 1.0, targetPeak: isExc ? 0.42 : 0.28 });
        }

        if (name === 'roar') {
            // TORJUBEL: Formant-Chor ("TOOOOR!") + Brust-Rumble + Stereo-Applaus-Gewitter
            const dur = 4.8;
            const len = Math.round(sr * dur);
            const L = new Float32Array(len), R = new Float32Array(len);
            const fLowL = this._makeBiquad('lowpass', 240, 0.9, sr);
            const fLowR = this._makeBiquad('lowpass', 250, 0.9, sr);
            const fForm1L = this._makeBiquad('bandpass', 580, 3.2, sr);
            const fForm2L = this._makeBiquad('bandpass', 1040, 3.6, sr);
            const fForm1R = this._makeBiquad('bandpass', 610, 3.2, sr);
            const fForm2R = this._makeBiquad('bandpass', 1090, 3.6, sr);
            const fAir = this._makeBiquad('bandpass', 2350, 2.4, sr);

            const voices = [138, 154, 172, 195, 224, 258, 292, 330];
            const phases = voices.map(() => audioRandom());
            let pinkL = 0, pinkR = 0;

            for (let i = 0; i < len; i++) {
                const t = i / sr;
                const att = Math.min(1, t / 0.32);
                const dec = t < 2.2 ? 1.0 : Math.exp(-(t - 2.2) * 0.95);
                const surge = 1 + 0.14 * Math.sin(2 * Math.PI * t * 1.4);
                const env = Math.pow(att, 0.75) * dec * surge;

                const wL = audioRandom() * 2 - 1, wR = audioRandom() * 2 - 1;
                pinkL = 0.985 * pinkL + wL * 0.14;
                pinkR = 0.985 * pinkR + wR * 0.14;

                let choirL = 0, choirR = 0;
                for (let v = 0; v < voices.length; v++) {
                    const pitchRise = t < 1.2 ? (1 + 0.12 * Math.sin((t / 1.2) * Math.PI)) : 1.0;
                    const freq = voices[v] * pitchRise * (1 + 0.008 * Math.sin(t * (5 + v)));
                    phases[v] = (phases[v] + freq / sr) % 1;
                    const saw = phases[v] * 2 - 1;
                    if (v % 2 === 0) choirL += saw; else choirR += saw;
                }

                const excL = pinkL * 1.6 + choirL * 0.16;
                const excR = pinkR * 1.6 + choirR * 0.16;
                const air = fAir((wL + wR) * 0.5) * 0.55;

                L[i] = (fLowL(pinkL) * 1.7 + fForm1L(excL) * 2.2 + fForm2L(excL) * 1.5 + air) * env;
                R[i] = (fLowR(pinkR) * 1.7 + fForm1R(excR) * 2.2 + fForm2R(excR) * 1.5 + air) * env;
            }
            this._injectClaps(L, R, sr, 0.25, 4.4, 340, 0.32);
            return this._finishStereoBuffer(L, R, sr, { reverbMix: 0.34, targetPeak: 0.92 });
        }

        if (name === 'ooh') {
            // RAUNEN BEI GROSSCHANCE: Erst Luft anhalten ("Oooooh!"), dann enttäuschtes "Aaaaw"
            const dur = 2.7;
            const len = Math.round(sr * dur);
            const L = new Float32Array(len), R = new Float32Array(len);
            const f1L = this._makeBiquad('bandpass', 410, 4.2, sr);
            const f2L = this._makeBiquad('bandpass', 780, 4.5, sr);
            const f1R = this._makeBiquad('bandpass', 430, 4.2, sr);
            const f2R = this._makeBiquad('bandpass', 810, 4.5, sr);
            const fAwL = this._makeBiquad('bandpass', 620, 3.2, sr);
            const fAwR = this._makeBiquad('bandpass', 650, 3.2, sr);

            const voices = [148, 165, 182, 205, 232, 260];
            const phases = voices.map(() => audioRandom());
            let pink = 0;

            for (let i = 0; i < len; i++) {
                const t = i / sr;
                const env = Math.min(1, t / 0.22) * Math.exp(-Math.max(0, t - 0.85) * 1.35);
                const w = audioRandom() * 2 - 1;
                pink = 0.985 * pink + w * 0.12;

                const contour = t < 0.85 ? (0.94 + (t / 0.85) * 0.24) : (1.18 - Math.min(0.42, (t - 0.85) * 0.28));
                let cL = 0, cR = 0;
                for (let v = 0; v < voices.length; v++) {
                    phases[v] = (phases[v] + (voices[v] * contour) / sr) % 1;
                    const s = phases[v] * 2 - 1;
                    if (v % 2 === 0) cL += s; else cR += s;
                }
                const blendAw = Math.max(0, Math.min(1, (t - 0.75) / 0.45));
                const inL = pink * 1.3 + cL * 0.24;
                const inR = pink * 1.3 + cR * 0.24;
                const oohL = f1L(inL) * 2.4 + f2L(inL) * 1.6;
                const oohR = f1R(inR) * 2.4 + f2R(inR) * 1.6;
                const awL = fAwL(inL) * 2.1;
                const awR = fAwR(inR) * 2.1;
                L[i] = (oohL * (1 - blendAw * 0.65) + awL * blendAw) * env;
                R[i] = (oohR * (1 - blendAw * 0.65) + awR * blendAw) * env;
            }
            this._injectClaps(L, R, sr, 1.15, 2.5, 95, 0.22);
            return this._finishStereoBuffer(L, R, sr, { reverbMix: 0.32, targetPeak: 0.84 });
        }

        if (name === 'groan') {
            // GEGENTOR / ENTTÄUSCHUNG: Tiefes kollektives Stöhnen ("Ooooh nein...")
            const dur = 3.0;
            const len = Math.round(sr * dur);
            const L = new Float32Array(len), R = new Float32Array(len);
            const f1L = this._makeBiquad('bandpass', 360, 3.6, sr);
            const f2L = this._makeBiquad('bandpass', 710, 3.8, sr);
            const f1R = this._makeBiquad('bandpass', 380, 3.6, sr);
            const f2R = this._makeBiquad('bandpass', 740, 3.8, sr);
            const voices = [135, 152, 168, 188, 210];
            const phases = voices.map(() => audioRandom());
            let pink = 0;

            for (let i = 0; i < len; i++) {
                const t = i / sr;
                const env = Math.min(1, t / 0.26) * Math.exp(-Math.max(0, t - 0.6) * 1.1);
                const w = audioRandom() * 2 - 1;
                pink = 0.988 * pink + w * 0.12;
                const drop = 1.05 - Math.min(0.38, t * 0.18);
                let cL = 0, cR = 0;
                for (let v = 0; v < voices.length; v++) {
                    phases[v] = (phases[v] + (voices[v] * drop) / sr) % 1;
                    const s = phases[v] * 2 - 1;
                    if (v % 2 === 0) cL += s; else cR += s;
                }
                const inL = pink * 1.5 + cL * 0.22;
                const inR = pink * 1.5 + cR * 0.22;
                L[i] = (f1L(inL) * 2.5 + f2L(inL) * 1.5) * env;
                R[i] = (f1R(inR) * 2.5 + f2R(inR) * 1.5) * env;
            }
            return this._finishStereoBuffer(L, R, sr, { reverbMix: 0.30, targetPeak: 0.80 });
        }

        if (name === 'jeers') {
            // PFEIFKONZERT & BUHRUFE BEI ROTER KARTE
            const dur = 3.6;
            const len = Math.round(sr * dur);
            const L = new Float32Array(len), R = new Float32Array(len);
            const fBooL = this._makeBiquad('bandpass', 340, 3.4, sr);
            const fBooR = this._makeBiquad('bandpass', 365, 3.4, sr);
            const fMid = this._makeBiquad('bandpass', 860, 1.6, sr);
            let pink = 0;

            for (let i = 0; i < len; i++) {
                const t = i / sr;
                const env = Math.min(1, t / 0.24) * Math.exp(-Math.max(0, t - 2.1) * 1.25);
                const w = audioRandom() * 2 - 1;
                pink = 0.985 * pink + w * 0.14;
                L[i] = (fBooL(pink) * 2.8 + fMid(pink) * 1.1) * env;
                R[i] = (fBooR(pink) * 2.8 + fMid(pink) * 1.1) * env;
            }

            // 26 schrille Zuschauer-Pfiffe im Stereo-Panorama
            for (let wIdx = 0; wIdx < 26; wIdx++) {
                const startT = 0.08 + audioRandom() * 2.5;
                const wDur = 0.45 + audioRandom() * 0.65;
                const s0 = Math.floor(startT * sr);
                const s1 = Math.min(len, Math.floor((startT + wDur) * sr));
                const baseF = 1850 + audioRandom() * 1450;
                const pan = audioRandom();
                const gL = Math.cos(pan * Math.PI * 0.5) * (0.14 + audioRandom() * 0.14);
                const gR = Math.sin(pan * Math.PI * 0.5) * (0.14 + audioRandom() * 0.14);
                const downSlide = audioRandom() < 0.6;
                let ph = audioRandom();
                for (let k = s0; k < s1; k++) {
                    const lt = (k - s0) / sr;
                    const prog = lt / wDur;
                    const wEnv = Math.min(1, lt / 0.04) * Math.min(1, (wDur - lt) / 0.08);
                    const freq = downSlide
                        ? baseF * (1.12 - prog * 0.34)
                        : baseF * (0.85 + Math.sin(prog * Math.PI) * 0.32);
                    ph = (ph + freq / sr) % 1;
                    const sig = Math.sin(2 * Math.PI * ph) * wEnv;
                    L[k] += sig * gL;
                    R[k] += sig * gR;
                }
            }
            return this._finishStereoBuffer(L, R, sr, { reverbMix: 0.35, targetPeak: 0.88 });
        }

        if (name === 'applause') {
            // APPLAUS (Verletzung / Auswechslung)
            const dur = 3.2;
            const len = Math.round(sr * dur);
            const L = new Float32Array(len), R = new Float32Array(len);
            const fWarm = this._makeBiquad('bandpass', 520, 1.4, sr);
            let pink = 0;
            for (let i = 0; i < len; i++) {
                const t = i / sr;
                const env = Math.min(1, t / 0.25) * Math.exp(-Math.max(0, t - 1.6) * 1.2);
                const w = audioRandom() * 2 - 1;
                pink = 0.985 * pink + w * 0.1;
                const bed = fWarm(pink) * 0.8 * env;
                L[i] = bed;
                R[i] = bed;
            }
            this._injectClaps(L, R, sr, 0.08, 2.9, 280, 0.34);
            return this._finishStereoBuffer(L, R, sr, { reverbMix: 0.30, targetPeak: 0.82 });
        }

        if (name === 'post') {
            // ALU-PFOSTENTREFFER / LATTENSCHUSS
            const dur = 1.9;
            const len = Math.round(sr * dur);
            const L = new Float32Array(len), R = new Float32Array(len);
            const modes = [
                { f: 318, tau: 0.42, a: 0.55 },
                { f: 842, tau: 0.28, a: 0.48 },
                { f: 1590, tau: 0.16, a: 0.32 },
                { f: 2480, tau: 0.09, a: 0.20 }
            ];
            let thudPh = 0;
            for (let i = 0; i < len; i++) {
                const t = i / sr;
                const thudEnv = Math.exp(-t / 0.022);
                const thudF = 125 * Math.exp(-t * 18) + 42;
                thudPh = (thudPh + thudF / sr) % 1;
                const thud = Math.sin(2 * Math.PI * thudPh) * thudEnv * 0.95;

                let ringL = 0, ringR = 0;
                for (let m = 0; m < modes.length; m++) {
                    const md = modes[m];
                    const e = Math.exp(-t / md.tau) * md.a;
                    ringL += Math.sin(2 * Math.PI * md.f * t) * e;
                    ringR += Math.sin(2 * Math.PI * (md.f * 1.004) * t) * e;
                }
                L[i] = thud + ringL;
                R[i] = thud + ringR;
            }
            return this._finishStereoBuffer(L, R, sr, { reverbMix: 0.42, targetPeak: 0.90 });
        }

        if (name === 'shouts') {
            // 8 EINZELNE ZURUFE AUS DEM PUBLIKUM (je 1.25s Slot -> 10.0s gesamt)
            const slotSec = 1.25;
            const dur = slotSec * 8;
            const len = Math.round(sr * dur);
            const L = new Float32Array(len), R = new Float32Array(len);
            const f1 = this._makeBiquad('bandpass', 760, 4.8, sr);
            const f2 = this._makeBiquad('bandpass', 1420, 5.2, sr);

            for (let s = 0; s < 8; s++) {
                const baseIdx = Math.floor(s * slotSec * sr + sr * 0.06);
                const pan = (s % 2 === 0 ? 0.2 : 0.8) + (audioRandom() - 0.5) * 0.25;
                const gL = Math.cos(pan * Math.PI * 0.5);
                const gR = Math.sin(pan * Math.PI * 0.5);
                const sylCount = 1 + (s % 2);
                let curIdx = baseIdx;
                for (let syl = 0; syl < sylCount; syl++) {
                    const sLen = Math.round(sr * (0.18 + audioRandom() * 0.16));
                    const pitch0 = 145 + audioRandom() * 95;
                    const pitch1 = pitch0 * (0.78 + audioRandom() * 0.35);
                    let ph = 0;
                    for (let k = 0; k < sLen && curIdx + k < len; k++) {
                        const p = k / sLen;
                        const env = Math.sin(p * Math.PI) * 0.55;
                        const freq = pitch0 + (pitch1 - pitch0) * p;
                        ph = (ph + freq / sr) % 1;
                        const raw = (ph * 2 - 1) + (audioRandom() * 2 - 1) * 0.15;
                        const v = (f1(raw) * 2.2 + f2(raw) * 1.6) * env;
                        L[curIdx + k] += v * gL;
                        R[curIdx + k] += v * gR;
                    }
                    curIdx += sLen + Math.round(sr * 0.07);
                }
            }
            return this._finishStereoBuffer(L, R, sr, { reverbMix: 0.38, targetPeak: 0.72 });
        }

        if (name === 'chantClap' || name === 'chantOle' || name === 'chantOh') {
            // 3 STADION-FANGESÄNGE (je 4.8s Stereo)
            const dur = 4.8;
            const len = Math.round(sr * dur);
            const L = new Float32Array(len), R = new Float32Array(len);

            if (name === 'chantClap') {
                const pattern = [0.2, 0.55, 1.0, 1.25, 1.5, 1.95, 2.15, 2.35, 2.55, 3.1, 3.45, 3.9, 4.15, 4.4];
                pattern.forEach(beat => {
                    this._injectClaps(L, R, sr, beat - 0.03, beat + 0.06, 950, 0.45);
                });
                const fHey1 = this._makeBiquad('bandpass', 640, 3.5, sr);
                const fHey2 = this._makeBiquad('bandpass', 1750, 4.0, sr);
                const h0 = Math.floor(2.75 * sr), h1 = Math.floor(3.05 * sr);
                let ph = 0;
                for (let k = h0; k < h1; k++) {
                    const p = (k - h0) / (h1 - h0);
                    const env = Math.sin(p * Math.PI) * 0.7;
                    ph = (ph + (185 - p * 35) / sr) % 1;
                    const raw = (ph * 2 - 1) + (audioRandom() * 2 - 1) * 0.4;
                    const sig = (fHey1(raw) * 2.0 + fHey2(raw) * 1.4) * env;
                    L[k] += sig;
                    R[k] += sig;
                }
                return this._finishStereoBuffer(L, R, sr, { reverbMix: 0.36, targetPeak: 0.85 });
            }

            const isOle = name === 'chantOle';
            const notes = isOle
                ? [
                    { t: 0.15, d: 0.35, f: 196 }, { t: 0.55, d: 0.65, f: 220 },
                    { t: 1.35, d: 0.35, f: 196 }, { t: 1.75, d: 0.65, f: 220 },
                    { t: 2.55, d: 0.35, f: 247 }, { t: 2.95, d: 0.55, f: 220 },
                    { t: 3.60, d: 0.90, f: 196 }
                ]
                : [
                    { t: 0.15, d: 1.05, f: 147 }, { t: 1.25, d: 0.95, f: 165 },
                    { t: 2.25, d: 1.05, f: 175 }, { t: 3.35, d: 1.15, f: 147 }
                ];
            const fV1 = this._makeBiquad('bandpass', isOle ? 460 : 370, 4.0, sr);
            const fV2 = this._makeBiquad('bandpass', isOle ? 1550 : 760, 4.5, sr);
            const choirVoices = [0.985, 0.994, 1.0, 1.007, 1.016, 1.995, 2.008];
            const phases = choirVoices.map(() => audioRandom());

            for (let i = 0; i < len; i++) {
                const t = i / sr;
                let activeNote = null;
                for (let n = 0; n < notes.length; n++) {
                    if (t >= notes[n].t && t <= notes[n].t + notes[n].d) {
                        activeNote = notes[n];
                        break;
                    }
                }
                if (!activeNote) continue;
                const lt = t - activeNote.t;
                const env = Math.min(1, lt / 0.08) * Math.min(1, (activeNote.d - lt) / 0.12);
                let cL = 0, cR = 0;
                for (let v = 0; v < choirVoices.length; v++) {
                    const freq = activeNote.f * choirVoices[v] * (1 + 0.01 * Math.sin(t * (4.5 + v)));
                    phases[v] = (phases[v] + freq / sr) % 1;
                    const s = phases[v] * 2 - 1;
                    if (v % 2 === 0) cL += s; else cR += s;
                }
                const breath = (audioRandom() * 2 - 1) * 0.25;
                L[i] = (fV1(cL * 0.35 + breath) * 2.2 + fV2(cL * 0.35 + breath) * 1.4) * env;
                R[i] = (fV1(cR * 0.35 + breath) * 2.2 + fV2(cR * 0.35 + breath) * 1.4) * env;
            }
            for (let b = 0.3; b < 4.5; b += 0.6) {
                this._injectClaps(L, R, sr, b - 0.02, b + 0.05, 520, 0.28);
            }
            return this._finishStereoBuffer(L, R, sr, { reverbMix: 0.36, targetPeak: 0.82 });
        }

        return null;
    },

    ensureCrowd() {
        if (this.crowdQueued) return;
        const ctx = this.ensure();
        if (!ctx) return;
        this.crowdQueued = true;
        const names = this.JOB_NAMES.slice();
        const next = () => {
            const name = names.shift();
            if (!name) {
                this.crowdProgress = this.JOB_NAMES.length;
                return;
            }
            setTimeout(() => {
                try {
                    const buf = this._buildStadiumBuffer(name);
                    if (buf) this.crowd[name] = buf;
                } catch (e) {
                    console.warn('Publikum ' + name + ' konnte nicht erzeugt werden', e);
                }
                this.crowdProgress++;
                next();
            }, 0);
        };
        next();
    },

    crowdReady() {
        return Boolean(this.crowd.calm && this.crowd.excited);
    },

    crowdStatusLabel() {
        const total = this.JOB_NAMES.length;
        if (!this.enabled()) return 'aus';
        if (this.crowdProgress >= total) return '✅ fertig berechnet';
        if (!this.crowdQueued) return '⏳ startet beim nächsten Tippen';
        return `⏳ wird berechnet (${this.crowdProgress}/${total})`;
    },

    _remoteAudioAvailable() {
        return typeof Audio !== 'undefined';
    },

    playRemoteSfx(name, { gain = 1, rate = 1, loop = false } = {}) {
        const url = this.REAL_SFX[name];
        if (!url || !this._remoteAudioAvailable()) return false;
        try {
            const audio = new Audio(url);
            audio.preload = 'auto';
            audio.volume = Math.max(0, Math.min(1, gain));
            audio.playbackRate = rate;
            audio.loop = loop;
            this._remotePlayers.push(audio);
            const cleanup = () => { this._remotePlayers = this._remotePlayers.filter(x => x !== audio); };
            audio.addEventListener('ended', cleanup, { once: true });
            audio.addEventListener('error', cleanup, { once: true });
            const promise = audio.play();
            if (promise && typeof promise.catch === 'function') promise.catch(() => cleanup());
            return true;
        } catch (e) { return false; }
    },

    playBuf(name, { gain = 1, rate = 1, offset = 0, dur = null, category = 'events' } = {}) {
        if (!PackageAudio.enabled(category)) return false;
        gain *= PackageAudio.settings(category).volume;
        if (this.REAL_SFX[name] && this.playRemoteSfx(name, { gain, rate })) return true;
        const buf = this.crowd[name];
        if (!buf || !this.ctx || !this.master) return false;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        if (src.playbackRate) src.playbackRate.value = rate;
        const g = this.ctx.createGain();
        g.gain.value = gain;
        src.connect(g);
        g.connect(this.master);
        if (dur != null) src.start(0, offset, dur);
        else src.start(0, offset);
        return true;
    },

    bump(v) {
        this.excite = Math.max(this.excite, v);
        this.applyExcite(0.35);
    },

    baseExcite() {
        const st = liveMatchState;
        if (!st || !st.userMatch) return 0.3;
        const m = st.minute || 0;
        let b = m <= 3 ? 0.5 : (m < 70 ? 0.22 : (m < 82 ? 0.32 : 0.42));
        const um = st.userMatch;
        if (m >= 60 && Math.abs((um.homeGoals || 0) - (um.awayGoals || 0)) <= 1) b += 0.15;
        return Math.min(0.7, b);
    },

    applyExcite(ramp = 1.2) {
        const a = this.amb;
        if (!a) return;
        const e = Math.max(0, Math.min(1, this.excite));
        if (a.remoteAudio) {
            a.remoteAudio.volume = Math.max(0.08, Math.min(0.72, 0.24 + e * 0.42));
            return;
        }
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        try {
            a.cg.gain.cancelScheduledValues(t);
            a.eg.gain.cancelScheduledValues(t);
            a.cg.gain.linearRampToValueAtTime(Math.cos(e * Math.PI / 2), t + ramp);
            a.eg.gain.linearRampToValueAtTime(Math.sin(e * Math.PI / 2), t + ramp);
        } catch (err) { /* ignorieren */ }
    },

    startAmbience() {
        if (this.amb || !this.ensure()) return false;
        this.ensureCrowd();
        if (!this._skipRemoteAmbienceOnce && this.REAL_SFX.ambience && this._remoteAudioAvailable()) {
            try {
                const audio = new Audio(this.REAL_SFX.ambience);
                audio.preload = 'auto';
                audio.loop = true;
                audio.volume = 0.34;
                this.amb = { remoteAudio: audio, tick: null, shout: null, chant: null, whistle: null };
                const playPromise = audio.play();
                if (playPromise && typeof playPromise.catch === 'function') {
                    playPromise.catch(() => {
                        if (this.amb && this.amb.remoteAudio === audio) {
                            this.stopAmbience();
                            this._skipRemoteAmbienceOnce = true;
                            this.startAmbience();
                        }
                    });
                }
                this.excite = this.baseExcite();
                this.applyExcite(0.5);
                this.scheduleAmbTick();
                this.scheduleShout();
                this.scheduleChant();
                this.scheduleCrowdWhistle();
                return true;
            } catch (e) { /* Offline-/Browser-Fallback unten */ }
        }
        this._skipRemoteAmbienceOnce = false;
        if (!this.crowdReady()) return false;
        const ctx = this.ctx;
        const now = ctx.currentTime;
        const out = ctx.createGain();
        out.gain.setValueAtTime(0.0001, now);
        out.gain.linearRampToValueAtTime(1.0, now + 1.6);
        out.connect(this.master);
        const mkLoop = (buf) => {
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.loop = true;
            const g = ctx.createGain();
            g.gain.value = 0.0001;
            src.connect(g);
            g.connect(out);
            return { src, g };
        };
        const calm = mkLoop(this.crowd.calm), exc = mkLoop(this.crowd.excited);
        const off = audioRandom() * 5;
        calm.src.start(0, off % this.crowd.calm.duration);
        exc.src.start(0, off % this.crowd.excited.duration);
        this.amb = { out, cg: calm.g, eg: exc.g, srcs: [calm.src, exc.src], tick: null, shout: null, chant: null, whistle: null };
        this.excite = this.baseExcite();
        this.applyExcite(0.5);
        this.scheduleAmbTick();
        this.scheduleShout();
        this.scheduleChant();
        this.scheduleCrowdWhistle();
        return true;
    },

    scheduleAmbTick() {
        const a = this.amb;
        if (!a) return;
        a.tick = setTimeout(() => {
            if (!this.amb) return;
            const base = this.baseExcite();
            this.excite = base + (this.excite - base) * 0.90;
            this.applyExcite(1.0);
            this.scheduleAmbTick();
        }, 1000);
    },

    scheduleShout() {
        const a = this.amb;
        if (!a) return;
        a.shout = setTimeout(() => {
            if (!this.amb) return;
            if (!this.eventsMuted) {
                const i = Math.floor(audioRandom() * 8);
                this.playBuf('shouts', { category:'ambience', offset: i * 1.25, dur: 1.2, gain: 0.5 + this.excite * 0.55, rate: 0.95 + audioRandom() * 0.1 });
            }
            this.scheduleShout();
        }, (2600 + audioRandom() * 5200) / (0.6 + this.excite));
    },

    scheduleChant() {
        const a = this.amb;
        if (!a) return;
        a.chant = setTimeout(() => {
            if (!this.amb) return;
            if (!this.eventsMuted && this.excite > 0.25) this.playChant();
            this.scheduleChant();
        }, 28000 + audioRandom() * 30000);
    },

    playChant() {
        if (!PackageAudio.enabled('chants')) return;
        if (PackageAudio.play('chants',['chant','cheer','clap','drums'],PackageAudio.context(audioRandom()<0.72?'home':'away'))) return;
        const names = ['chantClap', 'chantOle', 'chantOh'].filter(n => this.crowd[n]);
        if (!names.length || !this.ensure()) return;
        const n = names[Math.floor(audioRandom() * names.length)];
        this.playBuf(n, { gain: 0.88, category:'chants' });
        this.bump(Math.max(this.excite, 0.55));
    },

    scheduleCrowdWhistle() {
        const a = this.amb;
        if (!a) return;
        a.whistle = setTimeout(() => {
            if (!this.amb) return;
            if (!this.eventsMuted && this.ctx) this.crowdWhistle();
            this.scheduleCrowdWhistle();
        }, 30000 + audioRandom() * 40000);
    },

    // Realistische Zwei-Finger-Pfiffe aus dem Publikum (Doppel-Resonanz + Atemluft + Stereo)
    crowdWhistle() {
        const ctx = this.ctx;
        const t0 = ctx.currentTime;
        const n = 1 + Math.floor(audioRandom() * 3);
        for (let i = 0; i < n; i++) {
            const st = t0 + i * (0.09 + audioRandom() * 0.28);
            const len = 0.45 + audioRandom() * 0.48;
            const f = 1950 + audioRandom() * 1050;
            const panVal = audioRandom() * 2 - 1;

            const g = this.envGain(st, 0.035, len * 0.58, len * 0.38, 0.024 + audioRandom() * 0.015);
            const lp = this.filter('lowpass', 3600, 0.8);

            // Hauptton + leichter Luftwirbel-Oberton
            const o1 = ctx.createOscillator();
            const o2 = ctx.createOscillator();
            o1.type = 'sine';
            o2.type = 'sine';
            const g2 = ctx.createGain();
            g2.gain.value = 0.25;

            if (audioRandom() < 0.55) {
                o1.frequency.setValueAtTime(f * 0.78, st);
                o1.frequency.exponentialRampToValueAtTime(f * 1.24, st + len * 0.42);
                o1.frequency.exponentialRampToValueAtTime(f * 0.72, st + len);
            } else {
                o1.frequency.setValueAtTime(f * 0.88, st);
                o1.frequency.exponentialRampToValueAtTime(f * 1.12, st + len * 0.8);
                o1.frequency.exponentialRampToValueAtTime(f * 0.94, st + len);
            }
            o2.frequency.setValueAtTime(f * 1.007, st);
            o2.frequency.exponentialRampToValueAtTime(f * 1.015, st + len);

            // Anblas-Luftgeräusch
            const nz = this.noiseSource(true);
            const bp = this.filter('bandpass', f * 1.04, 7.5);
            const ng = ctx.createGain();
            ng.gain.value = 0.45;

            o1.connect(lp);
            o2.connect(g2); g2.connect(lp);
            nz.connect(bp); bp.connect(ng); ng.connect(lp);
            lp.connect(g);

            if (ctx.createStereoPanner) {
                const p = ctx.createStereoPanner();
                p.pan.value = panVal;
                g.connect(p);
                this.toOut(p, 0.72);
            } else {
                this.toOut(g, 0.72);
            }

            o1.start(st); o1.stop(st + len + 0.08);
            o2.start(st); o2.stop(st + len + 0.08);
            nz.start(st, audioRandom()); nz.stop(st + len + 0.08);
        }
    },

    stopAmbience() {
        const a = this.amb;
        if (!a) return;
        ['tick', 'shout', 'chant', 'whistle'].forEach(k => { if (a[k]) clearTimeout(a[k]); });
        this.amb = null;
        if (a.remoteAudio) {
            try { a.remoteAudio.pause(); a.remoteAudio.currentTime = 0; } catch (e) { /* ignorieren */ }
            return;
        }
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        try {
            a.out.gain.cancelScheduledValues(t);
            a.out.gain.setValueAtTime(a.out.gain.value || 1.0, t);
            a.out.gain.linearRampToValueAtTime(0.0001, t + 0.8);
            a.srcs.forEach(n => { try { n.stop(t + 0.9); } catch (e) { /* bereits gestoppt */ } });
        } catch (e) { /* ignorieren */ }
    },

    choir({ t = 0, dur = 1.5, f0 = 160, f1 = 160, vowel = 'a', vol = 0.12, voices = 10 }) {
        this.voice({ t, dur, f0, f1, vowel, vol, voices, detune: 0.05, vibrato: 0.012, attack: Math.min(0.2, dur * 0.2), release: Math.min(1.0, dur * 0.5), breath: 0.2, room: false });
    },

    // ---------- Ereignisse im Live-Ticker ----------
    playTickerEvent(type, text = '') {
        if (!PackageAudio.enabled('events') || !this.enabled() || this.eventsMuted || !this.ensure()) return;
        this.ensureCrowd();
        const has = (n) => Boolean(this.REAL_SFX[n] || this.crowd[n]);
        if (type === 'goal') {
            if (!this.throttle('goal', 1500)) return;
            if (has('roar')) {
                this.playBuf('roar', { gain: 1 });
                this.bump(1);
                if (this.amb && audioRandom() < 0.6) {
                    setTimeout(() => { if (this.amb && !this.eventsMuted) this.playChant(); }, 5000 + audioRandom() * 1400);
                }
            } else {
                this.choir({ dur: 2.4, f0: 150, f1: 235, vowel: 'a', vol: 0.5, voices: 12 });
            }
        } else if (type === 'opp-goal') {
            if (!this.throttle('opp', 1500)) return;
            if (has('groan')) {
                this.playBuf('groan', { gain: 1 });
                this.excite = Math.min(this.excite, 0.2);
                this.applyExcite(0.6);
            } else {
                this.choir({ dur: 1.6, f0: 175, f1: 110, vowel: 'o', vol: 0.30, voices: 10 });
            }
        } else if (type === 'card-red') {
            if (!this.throttle('card', 800)) return;
            if (this.playRemoteSfx('red')) { this.bump(0.75); return; }
            if (has('jeers')) {
                this.playBuf('jeers', { gain: 0.92 });
                this.bump(0.75);
            } else if (has('groan')) {
                this.playBuf('groan', { gain: 0.8, offset: 0.1 });
                this.bump(0.7);
            }
            this.crowdWhistle();
        } else if (type === 'card-yellow') {
            if (!this.throttle('card', 800)) return;
            if (this.playRemoteSfx('yellow')) { this.bump(0.45); return; }
            if (has('groan')) this.playBuf('groan', { gain: 0.45, rate: 1.08 });
            this.bump(0.45);
        } else if (type === 'injury') {
            if (!this.throttle('inj', 800)) return;
            this.playRemoteSfx('short');
            if (has('applause')) this.playBuf('applause', { gain: 0.55 });
        } else if (type === 'info' && /pfosten|latte|knapp|gefährlich|rettet|pariert/i.test(text)) {
            if (!this.throttle('chance', 2500)) return;
            if (/pfosten|latte/i.test(text) && has('post')) {
                this.playBuf('post', { gain: 0.95 });
                setTimeout(() => {
                    if (has('ooh') && !this.eventsMuted) this.playBuf('ooh', { gain: 0.95 });
                }, 140);
                this.bump(0.72);
            } else if (has('ooh')) {
                this.playBuf('ooh', { gain: 1 });
                this.bump(0.65);
            } else {
                this.choir({ dur: 1.0, f0: 150, f1: 240, vowel: 'u', vol: 0.25, voices: 8 });
            }
        }
    },

    // Vorschau in den Einstellungen
    preview(kind) {
        this.unlock();
        this.ensureCrowd();
        if (!this.crowdReady() && kind === 'stadium' && !this._remoteAudioAvailable()) return 'wait';
        const map = { goal: 'roar', groan: 'groan', ooh: 'ooh', applause: 'applause', jeers: 'jeers', post: 'post', chant: null };
        if (kind === 'whistle') {
            this.playWhistle('fulltime');
            return 'ok';
        }
        if (kind === 'stadium') {
            this.previewUntil = Date.now() + 14000;
            this.stopAmbience();
            this.startAmbience();
            this.excite = 0.35;
            this.applyExcite(0.5);
            setTimeout(() => {
                if (Date.now() >= this.previewUntil) {
                    this.previewUntil = 0;
                    this.syncAmbience();
                }
            }, 14200);
            return 'ok';
        }
        if (kind === 'chant') {
            if (!this.crowd.chantOle) return 'wait';
            this.playChant();
            return 'ok';
        }
        if (kind === 'coach_motivation') {
            return this.speakGerman('Männer, wir sind bereit. Von der ersten Minute an mutig sein, füreinander kämpfen und dieses Spiel gewinnen!', { rate: 0.96, pitch: 0.80 }) ? 'ok' : 'unsupported';
        }
        if (kind && kind.startsWith('talk_')) {
            this.playTeamTalk(kind.slice(5));
            return 'ok';
        }
        if (kind && kind.startsWith('neg_')) {
            this.playNegotiation(kind.slice(4));
            return 'ok';
        }
        if (kind === 'ui') {
            this.playUi();
            return 'ok';
        }
        const buf = map[kind];
        if (!buf || !(this.REAL_SFX[buf] || this.crowd[buf])) return 'wait';
        this.playBuf(buf, { gain: 1 });
        return 'ok';
    },

    // Pfiffe: Anpfiff (1 lang), Halbzeit (2), Abpfiff (3, der letzte lang mit abfallender Luft)
    playWhistle(kind, fallback=false) {
        if (!PackageAudio.enabled('events')) return;
        if (!fallback && PackageAudio.play('events',[kind],PackageAudio.context(null),
            {onDone:reason=>{if(reason==='error') this.playWhistle(kind,true);}})) return;
        if (!this.ensure()) return;
        const play = name => { if (this.enabled() && !this.eventsMuted) this.playRemoteSfx(name); };
        if (kind === 'kickoff') play('long');
        else if (kind === 'halftime') { play('short'); setTimeout(() => play('long'), 650); }
        else if (kind === 'fulltime') { play('short'); setTimeout(() => play('short'), 650); setTimeout(() => play('long'), 1300); }
    },

    // ---------- Kabinen-Ansprache (v2.1: Formant-Stimme + Kabinenhall + Foley) ----------
    // Realistische Silben-Kadenz mit Vokalwechseln, Brustresonanz und Kabinenhall
    wahWah({ syllables = 9, base = 155, spread = 45, minLen = 0.12, maxLen = 0.28, vol = 0.24, angry = false, rising = false }) {
        const vowels = angry ? ['a', 'o', 'e', 'a'] : ['o', 'a', 'e', 'u'];
        let t = 0;
        for (let i = 0; i < syllables; i++) {
            const len = minLen + audioRandom() * (maxLen - minLen);
            const isLast = i === syllables - 1;
            const accent = (angry && i % 3 === 2) || (rising && isLast);
            const pitch0 = base + (audioRandom() * 2 - 1) * spread + (accent ? spread * 0.75 : 0);
            const pitch1 = rising && isLast
                ? pitch0 * 1.24
                : pitch0 * (angry ? 0.84 : (0.88 + audioRandom() * 0.18));
            const vowel = vowels[(i + Math.floor(audioRandom() * 2)) % vowels.length];

            this.voice({
                t,
                dur: len,
                f0: pitch0,
                f1: pitch1,
                vowel,
                vol: vol * (accent ? 1.18 : 0.95),
                voices: 1,
                vibrato: angry ? 0.006 : 0.012,
                attack: angry ? 0.014 : 0.025,
                release: 0.06,
                breath: angry ? 0.22 : 0.12,
                pan: -0.12,
                room: true
            });

            t += len + (audioRandom() < 0.24 ? 0.11 : 0.035);
        }
        return t;
    },

    // Physischer Schlag auf den Kabinentisch / die Taktiktafel
    _lockerSlam(t, vol = 0.65) {
        const ctx = this.ctx;
        const t0 = ctx.currentTime + t;

        // 1) Tiefer Korpus-Wumms
        const sub = ctx.createOscillator();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(105, t0);
        sub.frequency.exponentialRampToValueAtTime(36, t0 + 0.18);
        const subG = this.envGain(t0, 0.003, 0.015, 0.22, vol * 0.95);
        sub.connect(subG);
        this.toRoom(subG, 0.45);
        sub.start(t0);
        sub.stop(t0 + 0.28);

        // 2) Holz-/Metall-Anschlag
        const src = this.noiseSource(false);
        const bpWood = this.filter('bandpass', 260, 2.2);
        const bpCrack = this.filter('bandpass', 1450, 1.5);
        const gWood = this.envGain(t0, 0.002, 0.012, 0.16, vol * 0.85);
        const gCrack = this.envGain(t0, 0.001, 0.005, 0.06, vol * 0.55);
        src.connect(bpWood); bpWood.connect(gWood);
        src.connect(bpCrack); bpCrack.connect(gCrack);
        this.toRoom(gWood, 0.5);
        this.toRoom(gCrack, 0.55);
        src.start(t0, audioRandom());
        src.stop(t0 + 0.25);
    },

    // Taktiktafel-Magnet-Klick & Stift-Tippen
    _boardTap(t, pitch = 2100, vol = 0.28) {
        const ctx = this.ctx;
        const t0 = ctx.currentTime + t;
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(pitch, t0);
        osc.frequency.exponentialRampToValueAtTime(pitch * 0.45, t0 + 0.025);
        const g = this.envGain(t0, 0.001, 0.004, 0.028, vol);
        osc.connect(g);
        this.toRoom(g, 0.42);
        osc.start(t0);
        osc.stop(t0 + 0.05);
    },

    // Verständliche deutsche Trainer- und Verhandlungssprache über die im Gerät
    // vorhandene Sprachsynthese. Keine Cloud, kein API-Key und kein kostenpflichtiger Dienst.
    // Die tatsächlich verfügbare Stimme hängt vom Browser/Betriebssystem ab.
    speakGerman(text, { rate = 0.94, pitch = 0.82, volume = 0.92, delay = 0, category = 'teamTalk' } = {}) {
        if (!this.enabled() || typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return false;
        try {
            const synth = window.speechSynthesis;
            const utter = new SpeechSynthesisUtterance(text);
            utter.lang = 'de-DE';
            utter.rate = rate;
            utter.pitch = pitch;
            utter.volume = volume*PackageAudio.settings(category).volume;
            const voices = synth.getVoices ? synth.getVoices() : [];
            const german = voices.filter(v => v.localService===true && /^de(-|_)/i.test(v.lang || ''));
            // Wenn das Betriebssystem männlich klingende deutsche Stimmen anbietet,
            // werden sie bevorzugt; Namen/Verfügbarkeit variieren je nach Gerät.
            const maleLike = german.find(v => /markus|stefan|daniel|yannick|male|thomas|hans/i.test(v.name || ''));
            const preferred = maleLike || german.find(v => /de-de/i.test(v.lang || '')) || german[0];
            if (!preferred) return false;
            utter.voice = preferred;
            if (this._speechTimer) clearTimeout(this._speechTimer);
            // Alte Ansprache beenden, damit keine Stimmen übereinanderliegen.
            synth.cancel();
            this._speechTimer = setTimeout(() => {
                try { synth.speak(utter); } catch (e) { /* Browser blockiert Sprache */ }
            }, Math.max(0, delay));
            return true;
        } catch (e) { return false; }
    },

    playTeamTalk(talkId) {
        if (!PackageAudio.enabled('teamTalk') || !this.enabled() || !this.ensure()) return;
        if (talkId === 'wake_up') {
            // Wutrede: energischer Trainer + zwei kräftige Schläge auf den Kabinentisch
            const spoken = this.speakGerman('Jungs, wacht endlich auf! Wir sind viel zu passiv. Geht raus, gewinnt eure Zweikämpfe und zeigt, dass ihr dieses Spiel unbedingt gewinnen wollt!', { rate: 1.02, pitch: 0.76 });
            const t = spoken ? 3.8 : this.wahWah({ syllables: 12, base: 185, spread: 52, minLen: 0.09, maxLen: 0.20, vol: 0.28, angry: true });
            this._lockerSlam(0.78, 0.68);
            this._lockerSlam(Math.max(1.35, t * 0.72), 0.74);
        } else if (talkId === 'praise') {
            // Lob: warme Ansprache + ehrlicher Mannschafts-Applaus & "Jawohl!"-Rufe in der Kabine
            const spoken = this.speakGerman('Starke Leistung, genau so! Ihr habt füreinander gekämpft und euch diesen Moment verdient. Weiter so, Männer!', { rate: 0.92, pitch: 0.84 });
            const t = spoken ? 3.4 : this.wahWah({ syllables: 7, base: 168, spread: 34, minLen: 0.14, maxLen: 0.26, vol: 0.22, rising: true });
            for (let i = 0; i < 24; i++) {
                const pan = (audioRandom() * 2 - 1) * 0.85;
                this.clap(t + 0.08 + i * 0.075 + audioRandom() * 0.05, 0.18 + audioRandom() * 0.12, pan);
            }
            this.voice({ t: t + 0.22, dur: 0.34, f0: 155, f1: 195, vowel: 'a', vol: 0.18, voices: 4, detune: 0.04, pan: 0.3, breath: 0.18 });
        } else if (talkId === 'tactical') {
            // Taktik: Magnetsteine klacken auf die Taktiktafel, ruhige Analyse
            this._boardTap(0.04, 2350, 0.30);
            this._boardTap(0.28, 1950, 0.26);
            const spoken = this.speakGerman('Wir verschieben kompakter. Der Außenverteidiger sichert ab, und im Zentrum halten wir die Abstände klein. Nach Ballgewinn spielen wir schnell in die Tiefe.', { rate: 0.88, pitch: 0.80 });
            const t = spoken ? 4.2 : this.wahWah({ syllables: 9, base: 150, spread: 28, minLen: 0.14, maxLen: 0.28, vol: 0.21 });
            this._boardTap(t * 0.55, 2550, 0.28);
            this._boardTap(t + 0.05, 1850, 0.25);
        } else if (talkId === 'calm') {
            // Beruhigen: tiefer, ruhiger Bariton mit entspanntem Atemzug
            if (!this.speakGerman('Ganz ruhig, Männer. Wir bleiben konzentriert, spielen unseren Fußball und machen keine hektischen Fehler.', { rate: 0.86, pitch: 0.78 })) {
                this.wahWah({ syllables: 6, base: 128, spread: 18, minLen: 0.22, maxLen: 0.36, vol: 0.19 });
            }
        } else if (talkId === 'humor') {
            // Humor: lockerer Spruch + herzhaftes Lachen in der Kabine
            const spoken = this.speakGerman('Heute läuft sogar der Ball für uns. Also bleibt locker und habt Spaß!', { rate: 0.98, pitch: 0.88 });
            const t = spoken ? 2.6 : this.wahWah({ syllables: 6, base: 165, spread: 38, minLen: 0.12, maxLen: 0.24, vol: 0.21, rising: true });
            setTimeout(() => {
                this.playNegotiation('happy');
                // Zweiter Mitspieler lacht leicht versetzt mit
                this.voice({ t: 0.12, dur: 0.11, f0: 195, f1: 170, vowel: 'a', vol: 0.14, pan: 0.45, breath: 0.2 });
                this.voice({ t: 0.29, dur: 0.11, f0: 182, f1: 155, vowel: 'a', vol: 0.13, pan: 0.45, breath: 0.2 });
            }, Math.round(t * 1000) + 70);
        }
    },

    // ---------- Verhandlungen (v2.1: Organische Stimm-Reaktionen & echtes Türknallen) ----------
    playNegotiation(mood) {
        if (!PackageAudio.enabled('negotiation') || !this.enabled() || !this.ensure()) return;
        const ctx = this.ctx;

        if (mood === 'happy') {
            if (this.speakGerman('Das klingt nach einer guten Einigung. Willkommen im Team!', { category:'negotiation', rate: 0.92, pitch: 0.86 })) {
                this._boardTap(0.75, 3200, 0.22);
                return;
            }
            // Herzhaftes Lachen ("Ha-ha-ha-ha-ha") mit Glottis-Puls, Atem-Hauch & Vertrags-Klick
            let t = 0;
            const base = 225 + audioRandom() * 35;
            for (let i = 0; i < 5; i++) {
                const f = base * (1 - i * 0.05);
                const len = 0.095 + (i === 4 ? 0.04 : 0);
                this.voice({
                    t,
                    dur: len,
                    f0: f * 1.06,
                    f1: f * 0.88,
                    vowel: i % 2 === 0 ? 'a' : 'o',
                    vol: 0.24 * (1 - i * 0.08),
                    attack: 0.01,
                    release: 0.045,
                    breath: 0.26,
                    pan: 0.15,
                    room: true
                });
                t += 0.145 + (i === 2 ? 0.035 : 0);
            }
            // Kugelschreiber-Klick zum Abschluss
            this._boardTap(t + 0.06, 3200, 0.22);
        } else if (mood === 'positive') {
            if (this.speakGerman('Damit können wir arbeiten. Das Angebot ist interessant.', { category:'negotiation', rate: 0.9, pitch: 0.84 })) return;
            // Zustimmendes "Mmh-hm!" (zweisilbig ansteigend)
            this.voice({ t: 0.00, dur: 0.18, f0: 132, f1: 122, vowel: 'm', vol: 0.28, attack: 0.03, release: 0.04, breath: 0.05, pan: 0.12 });
            this.voice({ t: 0.22, dur: 0.46, f0: 128, f1: 184, vowel: 'm', vol: 0.34, attack: 0.04, release: 0.14, vibrato: 0.01, breath: 0.08, pan: 0.12 });
        } else if (mood === 'skeptical') {
            if (this.speakGerman('Da bin ich noch nicht überzeugt. Können wir über die Details sprechen?', { category:'negotiation', rate: 0.86, pitch: 0.82 })) return;
            // Nachdenkliches, skeptisches "Hmmmm..." (abfallend mit kleinem Seufzer am Ende)
            this.voice({ t: 0.00, dur: 0.92, f0: 146, f1: 102, vowel: 'm', vol: 0.34, attack: 0.08, release: 0.22, vibrato: 0.012, breath: 0.08, pan: 0.12 });
            const t0 = ctx.currentTime + 0.82;
            const nz = this.noiseSource(false);
            const bp = this.filter('bandpass', 720, 1.4);
            const g = this.envGain(t0, 0.04, 0.06, 0.22, 0.09);
            nz.connect(bp); bp.connect(g); this.toRoom(g, 0.3);
            nz.start(t0); nz.stop(t0 + 0.36);
        } else if (mood === 'angry') {
            if (this.speakGerman('So kommen wir nicht zusammen. Das Angebot ist deutlich zu niedrig.', { category:'negotiation', rate: 1.0, pitch: 0.78 })) return;
            // Verärgertes "Hmpf!" + scharfes Schnauben
            this.voice({ t: 0.00, dur: 0.24, f0: 124, f1: 82, vowel: 'm', vol: 0.38, attack: 0.016, release: 0.06, breath: 0.15, pan: 0.12 });
            const t0 = ctx.currentTime + 0.21;
            const src = this.noiseSource(false);
            const bp = this.filter('bandpass', 1150, 1.8);
            bp.frequency.setValueAtTime(1250, t0);
            bp.frequency.exponentialRampToValueAtTime(620, t0 + 0.16);
            const g = this.envGain(t0, 0.008, 0.03, 0.14, 0.26);
            src.connect(bp); bp.connect(g); this.toRoom(g, 0.35);
            src.start(t0); src.stop(t0 + 0.22);
        } else if (mood === 'quit') {
            // Verhandlungsabbruch: Stuhl rückt zurück -> Türschnapper -> schweres Vollholz-Türknallen!
            const now = ctx.currentTime;

            // 1) Kurzes Stuhlrücken / Aufstehen (t = 0.0s)
            const chairSrc = this.noiseSource(false);
            const chairBP = this.filter('bandpass', 210, 3.5);
            const chairG = this.envGain(now, 0.015, 0.04, 0.08, 0.22);
            chairSrc.connect(chairBP); chairBP.connect(chairG); this.toRoom(chairG, 0.4);
            chairSrc.start(now); chairSrc.stop(now + 0.16);

            // 2) Metallischer Türschnapper (t = 0.17s)
            this._boardTap(0.17, 3600, 0.32);

            // 3) Schweres Türknallen (t = 0.20s)
            const tSlam = now + 0.20;
            const slamSub = ctx.createOscillator();
            slamSub.type = 'sine';
            slamSub.frequency.setValueAtTime(92, tSlam);
            slamSub.frequency.exponentialRampToValueAtTime(32, tSlam + 0.26);
            const slamSubG = this.envGain(tSlam, 0.002, 0.025, 0.32, 0.92);
            slamSub.connect(slamSubG);
            this.toRoom(slamSubG, 0.55);
            slamSub.start(tSlam);
            slamSub.stop(tSlam + 0.42);

            const slamNoise = this.noiseSource(false);
            const bpBody = this.filter('bandpass', 185, 1.8);
            const bpFrame = this.filter('bandpass', 980, 1.4);
            const gBody = this.envGain(tSlam, 0.002, 0.02, 0.28, 0.85);
            const gFrame = this.envGain(tSlam, 0.001, 0.008, 0.11, 0.65);
            slamNoise.connect(bpBody); bpBody.connect(gBody);
            slamNoise.connect(bpFrame); bpFrame.connect(gFrame);
            this.toRoom(gBody, 0.6);
            this.toRoom(gFrame, 0.65);
            slamNoise.start(tSlam, audioRandom());
            slamNoise.stop(tSlam + 0.38);
        }
    },

    // Moderner, warmer Bestätigungston (Broadcast-/Marimba-Klang)
    playUi(kind) {
        if (!PackageAudio.enabled('ui') || PackageAudio.play('ui',[kind==='cancel'?'cancel':'confirm'],PackageAudio.context(null)) || !this.ensure()) return;
        const t0 = this.ctx.currentTime;
        const notes = kind === 'cancel' ? [660, 495] : [587.33, 880];
        notes.forEach((f, i) => {
            const st = t0 + i * 0.075;
            const o1 = this.ctx.createOscillator();
            const o2 = this.ctx.createOscillator();
            o1.type = 'sine';
            o2.type = 'triangle';
            o1.frequency.value = f;
            o2.frequency.value = f * 2;
            const g2 = this.ctx.createGain();
            g2.gain.value = 0.14;
            const g = this.envGain(st, 0.006, 0.03, 0.16, 0.16);
            o1.connect(g);
            o2.connect(g2); g2.connect(g);
            this.toRoom(g, 0.22);
            o1.start(st); o1.stop(st + 0.24);
            o2.start(st); o2.stop(st + 0.24);
        });
    },

    // Atmosphäre passend zum Live-Spiel an/aus (wird bei jeder Header-Aktualisierung geprüft)
    syncAmbience() {
        const st = liveMatchState;
        let shouldRun = PackageAudio.enabled('ambience') && this.enabled() && st && st.userMatch && !st.isPaused &&
            (st.phase === 'FIRST_HALF' || st.phase === 'SECOND_HALF') &&
            (typeof document === 'undefined' || document.visibilityState !== 'hidden');
        if (PackageAudio.syncAmbience(st,shouldRun)) shouldRun=false;
        if (this.previewUntil && Date.now() < this.previewUntil) return;
        if (shouldRun && !this.amb) {
            const ok = this.startAmbience();
            if (!ok && !this.retryTimer && this.enabled()) {
                this.retryTimer = setTimeout(() => {
                    this.retryTimer = null;
                    this.syncAmbience();
                }, 1500);
            }
        } else if (!shouldRun && this.amb) {
            this.stopAmbience();
        }
    },

    onSettingChanged(on) {
        if (!on) {
            PackageAudio.stopAll(true);
            clearTimeout(this._speechTimer);
            window.speechSynthesis?.cancel();
            this._remotePlayers.forEach(audio=>audio.pause());
            this.stopAmbience();
            if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
        } else {
            this.ensure();
            this.syncAmbience();
        }
    }
};

// data.js
const GAME_VERSION = "3.2.0";
const FORMATIONS = {
    "4-4-2":   ["TW", "LV", "IV", "IV", "RV", "LM", "ZM", "ZM", "RM", "ST", "ST"],
    "4-3-3":   ["TW", "LV", "IV", "IV", "RV", "ZM", "ZM", "OM", "LA", "ST", "RA"],
    "4-2-3-1": ["TW", "LV", "IV", "IV", "RV", "DM", "DM", "LM", "OM", "RM", "ST"],
    "3-5-2":   ["TW", "IV", "IV", "IV", "LM", "DM", "ZM", "OM", "RM", "ST", "ST"],
    "5-3-2":   ["TW", "LV", "IV", "IV", "IV", "RV", "ZM", "ZM", "OM", "ST", "ST"],
    // v1.29: weitere Systeme (auch für Computer-Teams und Nationalmannschaften)
    "4-1-4-1": ["TW", "LV", "IV", "IV", "RV", "DM", "LM", "ZM", "ZM", "RM", "ST"],
    "4-3-2-1": ["TW", "LV", "IV", "IV", "RV", "ZM", "DM", "ZM", "OM", "OM", "ST"],
    "4-4-2 Raute": ["TW", "LV", "IV", "IV", "RV", "DM", "ZM", "ZM", "OM", "ST", "ST"],
    "4-2-2-2": ["TW", "LV", "IV", "IV", "RV", "DM", "DM", "LM", "RM", "ST", "ST"],
    "3-4-3":   ["TW", "IV", "IV", "IV", "LM", "ZM", "ZM", "RM", "LA", "ST", "RA"],
    "3-4-2-1": ["TW", "IV", "IV", "IV", "LM", "DM", "DM", "RM", "OM", "OM", "ST"],
    "5-4-1":   ["TW", "LV", "IV", "IV", "IV", "RV", "LM", "ZM", "ZM", "RM", "ST"],
    "4-5-1":   ["TW", "LV", "IV", "IV", "RV", "LM", "DM", "OM", "DM", "RM", "ST"]
};
const FORMATION_COORDS = {
    "4-4-2": [
        { x: 50, y: 88 },
        { x: 15, y: 69 }, { x: 38, y: 72 }, { x: 62, y: 72 }, { x: 85, y: 69 },
        { x: 15, y: 44 }, { x: 38, y: 48 }, { x: 62, y: 48 }, { x: 85, y: 44 },
        { x: 35, y: 18 }, { x: 65, y: 18 }
    ],
    "4-3-3": [
        { x: 50, y: 88 },
        { x: 15, y: 69 }, { x: 38, y: 72 }, { x: 62, y: 72 }, { x: 85, y: 69 },
        { x: 26, y: 49 }, { x: 74, y: 49 }, { x: 50, y: 39 },
        { x: 18, y: 20 }, { x: 50, y: 15 }, { x: 82, y: 20 }
    ],
    "4-2-3-1": [
        { x: 50, y: 88 },
        { x: 15, y: 70 }, { x: 38, y: 73 }, { x: 62, y: 73 }, { x: 85, y: 70 },
        { x: 35, y: 54 }, { x: 65, y: 54 },
        { x: 18, y: 35 }, { x: 50, y: 34 }, { x: 82, y: 35 },
        { x: 50, y: 15 }
    ],
    "3-5-2": [
        { x: 50, y: 88 },
        { x: 24, y: 72 }, { x: 50, y: 74 }, { x: 76, y: 72 },
        { x: 13, y: 45 }, { x: 36, y: 53 }, { x: 64, y: 53 }, { x: 50, y: 36 }, { x: 87, y: 45 },
        { x: 35, y: 17 }, { x: 65, y: 17 }
    ],
    "5-3-2": [
        { x: 50, y: 88 },
        { x: 13, y: 66 }, { x: 31, y: 73 }, { x: 50, y: 75 }, { x: 69, y: 73 }, { x: 87, y: 66 },
        { x: 28, y: 47 }, { x: 72, y: 47 }, { x: 50, y: 38 },
        { x: 35, y: 17 }, { x: 65, y: 17 }
    ],
    "4-1-4-1": [
        { x: 50, y: 88 },
        { x: 15, y: 70 }, { x: 38, y: 73 }, { x: 62, y: 73 }, { x: 85, y: 70 },
        { x: 50, y: 57 },
        { x: 14, y: 40 }, { x: 37, y: 43 }, { x: 63, y: 43 }, { x: 86, y: 40 },
        { x: 50, y: 15 }
    ],
    "4-3-2-1": [
        { x: 50, y: 88 },
        { x: 15, y: 70 }, { x: 38, y: 73 }, { x: 62, y: 73 }, { x: 85, y: 70 },
        { x: 24, y: 51 }, { x: 50, y: 56 }, { x: 76, y: 51 },
        { x: 34, y: 32 }, { x: 66, y: 32 },
        { x: 50, y: 15 }
    ],
    "4-4-2 Raute": [
        { x: 50, y: 88 },
        { x: 15, y: 70 }, { x: 38, y: 73 }, { x: 62, y: 73 }, { x: 85, y: 70 },
        { x: 50, y: 58 }, { x: 24, y: 46 }, { x: 76, y: 46 }, { x: 50, y: 35 },
        { x: 36, y: 17 }, { x: 64, y: 17 }
    ],
    "4-2-2-2": [
        { x: 50, y: 88 },
        { x: 15, y: 70 }, { x: 38, y: 73 }, { x: 62, y: 73 }, { x: 85, y: 70 },
        { x: 36, y: 55 }, { x: 64, y: 55 },
        { x: 20, y: 36 }, { x: 80, y: 36 },
        { x: 37, y: 17 }, { x: 63, y: 17 }
    ],
    "3-4-3": [
        { x: 50, y: 88 },
        { x: 24, y: 72 }, { x: 50, y: 74 }, { x: 76, y: 72 },
        { x: 13, y: 47 }, { x: 37, y: 51 }, { x: 63, y: 51 }, { x: 87, y: 47 },
        { x: 18, y: 21 }, { x: 50, y: 15 }, { x: 82, y: 21 }
    ],
    "3-4-2-1": [
        { x: 50, y: 88 },
        { x: 24, y: 72 }, { x: 50, y: 74 }, { x: 76, y: 72 },
        { x: 13, y: 48 }, { x: 37, y: 54 }, { x: 63, y: 54 }, { x: 87, y: 48 },
        { x: 34, y: 32 }, { x: 66, y: 32 },
        { x: 50, y: 15 }
    ],
    "5-4-1": [
        { x: 50, y: 88 },
        { x: 13, y: 66 }, { x: 31, y: 73 }, { x: 50, y: 75 }, { x: 69, y: 73 }, { x: 87, y: 66 },
        { x: 15, y: 43 }, { x: 38, y: 47 }, { x: 62, y: 47 }, { x: 85, y: 43 },
        { x: 50, y: 17 }
    ],
    "4-5-1": [
        { x: 50, y: 88 },
        { x: 15, y: 70 }, { x: 38, y: 73 }, { x: 62, y: 73 }, { x: 85, y: 70 },
        { x: 13, y: 44 }, { x: 33, y: 52 }, { x: 50, y: 38 }, { x: 67, y: 52 }, { x: 87, y: 44 },
        { x: 50, y: 15 }
    ]
};
const POS_GROUPS = {
    "TW": ["TW"],
    "LV": ["LV", "RV", "IV"],
    "RV": ["RV", "LV", "IV"],
    "IV": ["IV", "LV", "RV", "DM"],
    "DM": ["DM", "ZM", "IV"],
    "ZM": ["ZM", "DM", "OM", "LM", "RM"],
    "OM": ["OM", "ZM", "LA", "RA", "ST"],
    "LM": ["LM", "LA", "ZM", "LV"],
    "RM": ["RM", "RA", "ZM", "RV"],
    "LA": ["LA", "LM", "ST", "OM"],
    "RA": ["RA", "RM", "ST", "OM"],
    "ST": ["ST", "LA", "RA", "OM"]
};
const POS_ORDER = {
    "TW": 1, "LV": 2, "IV": 3, "RV": 4,
    "DM": 5, "ZM": 6, "LM": 7, "RM": 8, "OM": 9,
    "LA": 10, "RA": 11, "ST": 12
};
const MAX_BENCH_SIZE = 10;
const SPONSOR_BRANDS_MAIN = [
    { name: "Bavaria Tech AG", sector: "Industrie & Robotik", style: "Sicher" },
    { name: "Apex Financial Group", sector: "Bankwesen", style: "Erfolg" },
    { name: "RheinEnergie Mobility", sector: "Energie & E-Auto", style: "Ausgewogen" },
    { name: "TurboSport Apparel", sector: "Sportartikel", style: "Erfolg" },
    { name: "AlpenGold Brauerei", sector: "Getränke", style: "Sicher" },
    { name: "NordStar Airlines", sector: "Luftfahrt", style: "Ausgewogen" }
];
const SPONSOR_BRANDS_KIT = [
    { name: "Strikeline Sportswear", sector: "Ausrüster & Fanartikel", style: "Sicher" },
    { name: "Kickwerk Athletics", sector: "Ausrüster & Fanartikel", style: "Ausgewogen" },
    { name: "NordFlex Teamwear", sector: "Ausrüster & Fanartikel", style: "Erfolg" },
    { name: "Eleven Gear", sector: "Ausrüster & Fanartikel", style: "Ausgewogen" },
    { name: "Vantaro Sport", sector: "Ausrüster & Fanartikel", style: "Sicher" },
    { name: "Tribuna Wear", sector: "Ausrüster & Fanartikel", style: "Erfolg" }
];
const SPONSOR_BRANDS_NAMING = [
    { name: "Alpina Versicherung", short: "Alpina", suffix: "Arena", sector: "Versicherung", style: "Sicher" },
    { name: "VoltaNet Telekom", short: "VoltaNet", suffix: "Park", sector: "Telekommunikation", style: "Ausgewogen" },
    { name: "Brauhaus Kaltenberger", short: "Kaltenberger", suffix: "Stadion", sector: "Getränke", style: "Sicher" },
    { name: "Orbis Motors", short: "Orbis", suffix: "Arena", sector: "Automobil", style: "Erfolg" },
    { name: "Helvion Pharma", short: "Helvion", suffix: "Dome", sector: "Gesundheit", style: "Ausgewogen" },
    { name: "Quantis Bank", short: "Quantis", suffix: "Arena", sector: "Finanzen", style: "Erfolg" },
    { name: "Grünfeld Energie", short: "Grünfeld", suffix: "Stadion", sector: "Energie", style: "Sicher" },
    { name: "SkyLine Logistics", short: "SkyLine", suffix: "Park", sector: "Logistik", style: "Ausgewogen" }
];
const SPONSOR_BRANDS_BOARDS = [
    { name: "KronoBau Süd GmbH", sector: "Bauwesen", style: "Sicher" },
    { name: "BlitzLogistik 24", sector: "Spedition", style: "Ausgewogen" },
    { name: "PixelBet Arena", sector: "Sportwetten", style: "Erfolg" },
    { name: "SüdWerk Werkzeugbau", sector: "Handwerk & Technik", style: "Sicher" },
    { name: "VeloCity Bikes", sector: "Mobilität", style: "Ausgewogen" },
    { name: "Solaris Energy", sector: "Solartechnik", style: "Erfolg" }
];
let GameState = {
    meta: {
        coreVersion: "1.22.0",
        season: "2026/27",
        phase: "preseason", // 'preseason' | 'season' | 'winter'
        preseasonWeek: 1,   // 1..4
        matchday: 1,
        installedUpdates: [],
          managerName: "",
        selectedCountry: "",
        playableCountries: null, // null = alle Länder spielbar; sonst Liste der Länder-Codes
        currentDate: null,  // ISO-Datum (YYYY-MM-DD)
        tick: 0,            // Zeit-Zähler (Woche / Spiel) für Verhandlungssperren
        harshWinter: false,
        weatherSeason: null,
        freeAgentsSeeded: false,
        salaryCalib: null
    },
    activeClubId: null,
    leagues: {},
    clubs: {},
    players: [],
    competitions: {},
    schedule: {},
    catchUps: [],          // Nachholspiele nach wetterbedingten Absagen
    cups: null,            // Pokal & Europapokal der laufenden Saison
    prevStandings: {},     // Abschlusstabellen der Vorsaison (Europapokal-Qualifikation)
    cupHistory: {},        // Pokalsieger der Vorsaison
    finance: null,         // Saison-Buchhaltung des eigenen Vereins
    matchReports: [],      // Spielberichte aller eigenen Pflichtspiele der laufenden Saison
    transferOffers: [],    // Angebote anderer Vereine für Spieler auf der Transferliste
    transferNews: [],      // Transfer-Ticker (alle Wechsel)
    transferRecords: null, // Ablöse-Rekord je Liga (für Zeitungsmeldungen)
    fans: null,            // Fan-Stimmung
    seasonEvents: null,    // gebuchte Fan-Termine während der Saison
    pendingTransfers: [],  // vereinbarte Wechsel, die zum Transferfenster vollzogen werden
    board: null,           // Stimmung im Präsidium
    press: null,           // Öffentlichkeit / Medienbild
      interviews: null,      // Interview-Statistik
            coach: null,           // Trainervertrag (Gehalt, Laufzeit, Saisonziel)
    training: null,        // Trainingsplan, Mannschafts-Werte (Taktik, Pressing, Standards)
    career: null,          // Trainerkarriere: Stationen & Titel
    intl: null,            // Nationalmannschaften, Länderspiele, EM/WM
    pendingCelebrations: [], // gewonnene Titel, deren Feier noch angezeigt wird
    preseason: null,
    winterBreak: null,
    lastBreakReport: null,
    lastMatchReport: null,
    lastSeasonDevelopmentReport: null,
    inbox: [],
    staff: {},
    staffOffers: [],
    staffOffersSeason: null,
    negoBlocks: {},
    tactics: {
        formation: "4-4-2",
        mentality: "normal",
        aggression: "normal",
        lineup: [],
        bench: []
    },
    youthAcademy: {
        clubId: null,
        players: []
    },
    sponsors: {
        clubId: null,
        main: null,
        boards: null,
        offersMain: [],
        offersBoards: []
    },
    stadiumProject: null
};
function resetCareerFields(clubId) {
    GameState.activeClubId = clubId;
    Object.assign(GameState.meta, {
        season: "2026/27", phase: "preseason", preseasonWeek: 1, matchday: 1,
        currentDate: null, tick: 0, harshWinter: false, weatherSeason: null,
        natVer: 0, welcomedClubId: undefined, worldNewsLast: undefined, worldRumorLast: undefined, worldTeamLast: undefined, worldCoachRumorLast: undefined
    });
    GameState.schedule = {};
    GameState.catchUps = [];
    GameState.cups = null;
    GameState.prevStandings = {};
    GameState.cupHistory = {};
    GameState.finance = null;
    GameState.matchReports = [];
    GameState.transferOffers = [];
    GameState.transferNews = [];
    GameState.transferRecords = null;
    GameState.statistics = null;
    GameState.internationalWorld = null;
    GameState.fans = null;
    GameState.seasonEvents = null;
    GameState.pendingTransfers = [];
    GameState.board = null;
    GameState.press = null;
      GameState.interviews = null;
            GameState.coach = null;
      GameState.training = null;
      GameState.career = null;
      GameState.intl = null;
      GameState.pendingCelebrations = [];
      GameState.preseason = null;
    GameState.winterBreak = null;
    GameState.lastBreakReport = null;
    GameState.lastMatchReport = null;
    GameState.lastSeasonDevelopmentReport = null;
    GameState.inbox = [];
    GameState.staff = {};
    GameState.staffOffers = [];
    GameState.staffOffersSeason = null;
    GameState.negoBlocks = {};
    GameState.tactics.lineup = [];
    GameState.tactics.bench = [];
    GameState.youthAcademy = { clubId: null, players: [] };
    GameState.sponsors = { clubId, main: null, boards: null, kit: null, offersMain: [], offersBoards: [], offersKit: [] };
    GameState.stadiumProject = null;
    GameState.captain = null;
    GameState.chronicles = null;
    GameState.chemistry = null;
    GameState.scouting = null;      // v1.35
    GameState.nlz = null;
    GameState.credit = null;
    GameState.boardBudget = null;
}
function escHtml(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
const UI = {
    selectedSwapSource: null,
    draggedSwapSource: null,
    suppressSwapClickUntil: 0,   // iPhone: nach einem Touch-Drop kurz keine Klicks auswerten
    squadSubTab: 'roster',
    rosterSortBy: 'rating',
    rosterSortDir: 'desc',
    marketPosFilter: 'ALL',
    marketExactPos: 'ALL',     // v1.30: Einzelposition (TW, LV, IV …)
    marketNameSearch: '',      // v1.30: Namenssuche
    marketScope: 'market',     // 'market' = nur Transfermarkt • 'all' = alle Spieler weltweit
    marketAgeMin: '', marketAgeMax: '', marketMinRating: '', marketMaxFee: '', marketContractMax: '',
    marketStatus: 'ALL', marketLeague: 'ALL', marketNat: 'ALL', marketLimit: 40, marketFiltersOpen: false,
    marketSortBy: 'rating',
    contractFilter: 'ALL',
    leagueSubTab: 'table',   // 'table' | 'fixtures' | 'scorers'
    selectedLeagueViewId: null,
    selectedFixtureMatchday: null,
    calendarSubTab: 'preseason',   // 'preseason' | 'season_cal'
    preseasonCollapsedInSeason: true,
    bookingDialogState: null,   // { week: 1..4, category: 'friendly'|'camp'|'event' }
    liveSelectedPitchSlot: null,
    liveTacticsDisplayMode: 'pitch',   // 'pitch' | 'list'
    contractsSubTab: 'players',   // 'players' | 'staff'
    openInboxMsgId: null,
    inboxShowAll: false,
    officeFinanceOpen: false,
    selectedCupViewId: null,
    selectedCupRoundIdx: null,
    cupsSubTab: 'rounds',   // 'rounds' | 'bracket' | 'table'
    calendarOpenReportKey: null,   // aufgeklappter Spielbericht im Kalender
    playerCardId: null,   // geöffnete Spielerkarte im Kader
    tacticsEditMode: false,   // Formations-Editor aktiv
    liveFormationEditMode: false,   // Formations-Editor in der Halbzeitpause
    viewedClubId: null,   // Kader eines anderen Vereins (aus der Tabelle)
    liveConfLeagueId: null,   // Liga-Auswahl in der Live-Konferenz
    liveConfOpenKey: null,   // aufgeklapptes Konferenz-Spiel
    viewedPlayerId: null,   // geöffnete Spielerkarte eines fremden Spielers
    openMatchKey: null,   // aufgeklapptes (beendetes) Spiel in Tabelle / Pokal
    officeFansOpen: false,
    officeReportOpen: false,   // letzter Spielbericht im Büro: standardmäßig eingeklappt
    intlSubTab: 'overview',
    intlViewNat: null,
    intlViewGroup: null,
    intlSquadFilter: 'ALL',
    trainerSubTab: 'career',   // 'career' | 'titles' | 'contract'
    trainingSubTab: 'plan',   // 'plan' | 'players' | 'units'
    trainingSortKey: 'pos',
    youthCardId: null,
    agendaSelectedDay: null,   // ISO-Datum der aufgeklappten Tageskarte
    agendaDialog: null,   // { iso }
    st3dAngle: 0,
};
let liveMatchState = null;
let activeNegotiation = null;
const MAX_SQUAD_SIZE = 30;
const MAX_SQUAD_USER = 30;
const DB_STORAGE_KEY = 'fcm_database_v1';
function deepCopy(obj) {
    return JSON.parse(JSON.stringify(obj));
}
const SNAP_FIELDS = ['id', 'clubId', 'pos', 'name', 'age', 'rating', 'salary', 'contractUntil'];
function loadDatabaseSnapshot() {
    try {
        const raw = storeGet(DB_STORAGE_KEY);
        if (!raw) return null;
        const db = JSON.parse(raw);
        if (Array.isArray(db.players) && db.players.length > 0 && Array.isArray(db.players[0])) {
            db.players = db.players.map(t => Object.fromEntries(SNAP_FIELDS.map((k, i) => [k, t[i]])));
        }
        return db;
    } catch (e) {
        return null;
    }
}
function validateDataPackage(pkg) {
    const errors = [];
    if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) return ['Das Paket hat kein gültiges Format.'];
    const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);
    const unsafe = (v) => typeof v === 'string' && /[<>]/.test(v);
    if (pkg.leagues !== undefined && !isObj(pkg.leagues)) errors.push('„leagues“ muss ein Objekt sein.');
    if (pkg.clubs !== undefined && !isObj(pkg.clubs)) errors.push('„clubs“ muss ein Objekt sein.');
    if (pkg.players !== undefined && !Array.isArray(pkg.players)) errors.push('„players“ muss eine Liste sein.');
    if (errors.length) return errors;
    Object.entries(pkg.leagues || {}).forEach(([id, l]) => {
        if (!isObj(l)) errors.push(`Liga ${id}: ungültiger Eintrag.`);
        else if (!l.name || unsafe(l.name)) errors.push(`Liga ${id}: Name fehlt oder enthält < >.`);
    });
    const knownClubs = new Set(Object.keys(pkg.clubs || {}));
    let dbClubs = null;
    Object.entries(pkg.clubs || {}).forEach(([id, c]) => {
        if (!isObj(c)) { errors.push(`Verein ${id}: ungültiger Eintrag.`); return; }
        if (!c.name || unsafe(c.name)) errors.push(`Verein ${id}: Name fehlt oder enthält < >.`);
        if (c.budget !== undefined && !Number.isFinite(Number(c.budget))) errors.push(`Verein ${id}: Budget ist keine Zahl.`);
    });
    const ids = new Set();
    (pkg.players || []).forEach((p, i) => {
        const tag = `Spieler ${i + 1}${p && p.name ? ' (' + String(p.name).slice(0, 30) + ')' : ''}`;
        if (!isObj(p)) { errors.push(`${tag}: ungültiger Eintrag.`); return; }
        if (!p.id) errors.push(`${tag}: ID fehlt.`);
        else if (ids.has(p.id)) errors.push(`${tag}: doppelte ID ${p.id}.`);
        else ids.add(p.id);
        if (!p.name || typeof p.name !== 'string' || unsafe(p.name)) errors.push(`${tag}: Name fehlt oder enthält < >.`);
        if (typeof p.rating !== 'number' || !Number.isFinite(p.rating)) errors.push(`${tag}: Stärke ist keine Zahl.`);
        if (p.age !== undefined && (!Number.isFinite(Number(p.age)) || p.age < 14 || p.age > 50)) errors.push(`${tag}: Alter unplausibel.`);
        if (p.salary !== undefined && (!Number.isFinite(Number(p.salary)) || p.salary < 0)) errors.push(`${tag}: Gehalt ungültig.`);
        if (p.contractUntil !== undefined && !Number.isFinite(Number(p.contractUntil))) errors.push(`${tag}: Vertragsende ungültig.`);
        if (!p.pos || typeof p.pos !== 'string') errors.push(`${tag}: Position fehlt.`);
        if (p.clubId && p.clubId !== 'free' && !knownClubs.has(p.clubId)) {
            if (dbClubs === null) { const db = loadDatabaseSnapshot(); dbClubs = new Set(Object.keys((db && db.clubs) || {})); }
            if (!dbClubs.has(p.clubId) && !(typeof GameState !== 'undefined' && GameState.clubs && GameState.clubs[p.clubId])) errors.push(`${tag}: unbekannter Verein ${p.clubId}.`);
        }
    });
    return errors;
}
const TOP_COUNTRIES = ['DE', 'EN', 'ES', 'IT', 'FR'];
function useCareerDatabase(db, id) {
    GameState.leagues = db.leagues;
    GameState.clubs = db.clubs;
    GameState.players = db.players;
    GameState.referenceData = db.referenceData || {};
    GameState.meta.databaseId = id;
    GameState.meta.installedUpdates = db.updates || [];
    GameState.meta.freeAgentsSeeded = false;
    GameState.meta.salaryCalib = null;
}
const WINTER_BREAK_WEEKS = {
    DE: 3, AT: 4, CH: 4, FR: 2, NL: 2, IT: 1, ES: 1, PT: 1, BE: 1, TR: 2, GR: 1,
    NO: 4, CZ: 4, SK: 4, UA: 4, RU: 4,
    EN: 0,  // England: keine Winterpause (Boxing Day!)
    BR: 4, SA: 3, US: 4   // v1.25: Brasilien & USA spielen im Kalenderjahr – Pause rund um den Jahreswechsel
};
const COUNTRY_LABELS = { DE: "Deutschland", AT: "Österreich", CH: "Schweiz", FR: "Frankreich", NL: "Niederlande", IT: "Italien", ES: "Spanien", EN: "England", PT: "Portugal", BE: "Belgien", TR: "Türkei", SC: "Schottland", GR: "Griechenland", NO: "Norwegen", CZ: "Tschechien", SK: "Slowakei", UA: "Ukraine", RU: "Russland", BR: "Brasilien", SA: "Saudi-Arabien", US: "USA" };
const UEFA_EXCLUDED = ['RU', 'BR', 'SA', 'US'];
const AI_COACH_STYLES = {
    offensiv:   { label: 'Offensivtrainer',   icon: '⚔️', forms: ['4-3-3', '3-4-3', '4-2-3-1'], goalsFor: 1.06, goalsAgainst: 1.05, poss: 2,  desc: 'spielt mutig nach vorne – Tore auf beiden Seiten' },
    defensiv:   { label: 'Defensivtrainer',   icon: '🛡️', forms: ['5-3-2', '5-4-1', '4-5-1'],   goalsFor: 0.92, goalsAgainst: 0.90, poss: -3, desc: 'steht tief und kompakt – wenig Torchancen' },
    ballbesitz: { label: 'Ballbesitztrainer', icon: '🎯', forms: ['4-1-4-1', '4-3-2-1', '4-2-3-1'], goalsFor: 1.00, goalsAgainst: 0.95, poss: 6, desc: 'kontrolliert das Spiel mit viel Ballbesitz' },
    konter:     { label: 'Kontertrainer',     icon: '⚡', forms: ['4-4-2', '4-2-2-2', '3-5-2'],   goalsFor: 1.03, goalsAgainst: 0.98, poss: -6, desc: 'lauert auf Ballgewinne und schnelle Gegenstöße' }
};
const CAMP_FOCUS = {
    kondition:    { icon: '🏃', label: 'Kondition',            units: [['kondition', 'technik'], ['spritzig', 'taktik'], ['kondition', 'spielform']] },
    technik:      { icon: '⚽', label: 'Technik',              units: [['technik', 'torschuss'], ['technik', 'spielverh'], ['spielform', 'technik']] },
    taktik:       { icon: '🧠', label: 'Taktik',               units: [['taktik', 'spielverh'], ['taktik', 'pressing'], ['taktik', 'standards']] },
    defensiv:     { icon: '🛡️', label: 'Defensivarbeit',      units: [['zweikampf', 'taktik'], ['pressing', 'spielverh'], ['zweikampf', 'torwart']] },
    offensiv:     { icon: '🎯', label: 'Offensivarbeit',       units: [['torschuss', 'technik'], ['spritzig', 'spielform'], ['torschuss', 'spielverh']] },
    standards:    { icon: '🚩', label: 'Standardsituationen',  units: [['standards', 'torschuss'], ['standards', 'taktik'], ['technik', 'standards']] },
    zusammenhalt: { icon: '🤝', label: 'Mannschaftszusammenhalt', units: [['spielform', 'frei'], ['taktik', 'spielform'], ['technik', 'frei']], mot: 0.8 },
    regeneration: { icon: '🧘', label: 'Regeneration',         units: [['frische', 'technik'], ['frische', 'taktik'], ['frische', 'frei']] },
    nachwuchs:    { icon: '🌱', label: 'Nachwuchsförderung',   units: [['technik', 'spielverh'], ['spielform', 'torschuss'], ['technik', 'zweikampf']], youth: 1.25 }
};
const CAMP_INTENSITY = {
    locker:   { label: 'Locker',   eff: 1.10, drain: 0.75, inj: 0.6, restEvery: 2, desc: 'weniger Verletzungen, gute Erholung, kleinere Fortschritte' },
    normal:   { label: 'Normal',   eff: 1.25, drain: 1.00, inj: 1.0, restEvery: 3, desc: 'ausgewogene Entwicklung' },
    intensiv: { label: 'Intensiv', eff: 1.40, drain: 1.30, inj: 1.6, restEvery: 4, desc: 'größte Wirkung, aber hohe Belastung und mehr Verletzungen' }
};
const STAFF_ROLES = {
    co:      { group: 'coach', title: "Co-Trainer",        icon: "🧑‍🏫", baseSalary: 420000, desc: "Taktik-Coaching: +Teamstärke in Pflichtspielen" },
    fitness: { group: 'coach', title: "Konditionstrainer", icon: "🏃",   baseSalary: 260000, desc: "Weniger Verletzungen & bessere Saisonentwicklung" },
    gk:      { group: 'coach', title: "Torwarttrainer",    icon: "🧤",   baseSalary: 220000, desc: "Bessere Entwicklung der Torhüter" },
    physio:  { group: 'coach', title: "Physio / Teamarzt", icon: "🩺",   baseSalary: 240000, desc: "Kürzere Verletzungspausen" },
    scout:   { group: 'coach', title: "Chefscout",         icon: "🔭",   baseSalary: 200000, desc: "Scout-Berichte schneller & genauer, mehr Aufträge gleichzeitig, bessere Suchtreffer" },
    youth:   { group: 'coach', title: "Jugendtrainer",     icon: "🌱",   baseSalary: 180000, desc: "Stärkere Talente im Nachwuchs-Camp" },
    cook:    { group: 'emp', title: "Mannschaftskoch",     icon: "👨‍🍳", baseSalary: 90000,  desc: "Gutes Essen hebt die Stimmung – ein schlechter Koch sorgt auch mal für Magenprobleme" },
    kitman:  { group: 'emp', title: "Zeugwart",            icon: "👕",   baseSalary: 70000,  desc: "Sorgt für reibungslose Abläufe – oder vergisst die Trikots" },
    fanrep:  { group: 'emp', title: "Fan-Beauftragter",    icon: "📣",   baseSalary: 80000,  desc: "Verbessert jede Woche die Fan-Stimmung und organisiert Aktionen" },
    psych:   { group: 'emp', title: "Sportpsychologe",     icon: "🧠",   baseSalary: 150000, desc: "Baut unzufriedene Spieler wieder auf" }
};
const STAFF_FIRST_NAMES = ["Markus", "Thomas", "Andreas", "Stefan", "Michael", "Frank", "Peter", "Jürgen", "Christian", "Daniel", "Sven", "Uwe", "Rainer", "Holger", "Dirk", "Carlos", "Marco", "Luca", "Pierre", "Jan"];
const STAFF_LAST_NAMES = ["Hoffmann", "Brandt", "Vogt", "Kessler", "Lorenz", "Pfeiffer", "Seidel", "Winkler", "Busch", "Haas", "Graf", "Ziegler", "Kuhn", "Engel", "Arnold", "Ruiz", "Bianchi", "Dubois", "de Vries", "Novak"];
const FINANCE_CATEGORIES = {
      tickets:   { label: "Zuschauereinnahmen", icon: "🎟️" },
    sponsors:  { label: "Sponsoren", icon: "💼" },
    tv:        { label: "TV-Gelder (Raten je Spieltag)", icon: "📺" },
    merch:     { label: "Merchandising & Vermarktung", icon: "👕" },
    prizes:    { label: "Pokal- & Europapokal-Prämien", icon: "🏆" },
    transfersIn:  { label: "Spielerverkäufe", icon: "📤" },
    transfersOut: { label: "Ablösen & Handgelder", icon: "📥" },
    salaries:  { label: "Spielergehälter", icon: "💶" },
    staff:     { label: "Trainerstab", icon: "🧑‍🏫" },
    stadium:   { label: "Stadionausbau", icon: "🏗️" },
    operations: { label: "Betriebskosten (Geschäftsstelle, Infrastruktur)", icon: "🏢" },
    preseason: { label: "Testspiele, Camps & Events", icon: "📅" },
    youth:     { label: "Nachwuchs & Scouting", icon: "🌱" },
    bonuses:   { label: "Spielerprämien (Siege & Remis)", icon: "🏅" },
    matchops:  { label: "Spieltagskosten (Ordner, Sicherheit)", icon: "🦺" },
    travel:    { label: "Reisekosten (Auswärtsspiele)", icon: "🚌" },
    agents:    { label: "Beraterhonorare", icon: "🤝" },
    interest:  { label: "Zinsen auf Schulden & Kredite", icon: "🏦" },
    credit:    { label: "Bankkredit (Auszahlung / Tilgung)", icon: "💳" },
    other:     { label: "Sonstiges", icon: "📎" }
};
const SAVE_PLAYER_KEYS = ['id', 'clubId', 'pos', 'name', 'age', 'rating', 'salary', 'contractUntil', 'talent', 'motivation'];
const SAVE_PLAYER_KEY_SET = new Set(SAVE_PLAYER_KEYS);
const SAVE_MATCH_KEY_SET = new Set(['homeId', 'awayId', 'homeGoals', 'awayGoals', 'weather']);
function packPlayerTuple(o) {
    const t = SAVE_PLAYER_KEYS.map(k => (o[k] === undefined ? null : o[k]));
    const extra = {};
    let hasExtra = false;
    for (const k in o) {
        if (!SAVE_PLAYER_KEY_SET.has(k)) { extra[k] = o[k]; hasExtra = true; }
    }
    if (hasExtra) t.push(extra);
    return t;
}
function unpackPlayerTuple(t) {
    const o = {};
    SAVE_PLAYER_KEYS.forEach((k, i) => { if (t[i] !== null && t[i] !== undefined) o[k] = t[i]; });
    if (t.length > SAVE_PLAYER_KEYS.length && t[SAVE_PLAYER_KEYS.length]) Object.assign(o, t[SAVE_PLAYER_KEYS.length]);
    return o;
}
function packMatchTuple(m) {
    const t = [m.homeId, m.awayId, m.homeGoals, m.awayGoals, m.weather || 0];
    const extra = {};
    let hasExtra = false;
    for (const k in m) {
        if (SAVE_MATCH_KEY_SET.has(k)) continue;
        if (k === 'events' && (!m.events || m.events.length === 0)) continue;
        extra[k] = m[k];
        hasExtra = true;
    }
    if (hasExtra) t.push(extra);
    return t;
}
function unpackMatchTuple(t) {
    const m = { homeId: t[0], awayId: t[1], homeGoals: t[2], awayGoals: t[3], events: [] };
    if (t[4]) m.weather = t[4];
    if (t[5]) Object.assign(m, t[5]);
    return m;
}
function packSchedule(schedule) {
    const out = {};
    Object.keys(schedule || {}).forEach(lid => {
        const s = schedule[lid];
        out[lid] = { ...s, matchdays: (s.matchdays || []).map(md => ({ ...md, matches: md.matches.map(packMatchTuple) })) };
    });
    return out;
}
function encodeSaveState(state, packPlayer = packPlayerTuple) {
    return JSON.stringify({
        ...state,
        saveFmt: 2,
        players: state.players.map(player => packPlayer(player)),
        schedule: packSchedule(state.schedule)
    });
}
function expandSavedState(parsed) {
    if (!parsed) return parsed;
    if (parsed.saveFmt === 2) {
        parsed.players = (parsed.players || []).map(unpackPlayerTuple);
        Object.keys(parsed.schedule || {}).forEach(lid => {
            (parsed.schedule[lid].matchdays || []).forEach(md => {
                md.matches = md.matches.map(m => (Array.isArray(m) ? unpackMatchTuple(m) : m));
            });
        });
        delete parsed.saveFmt;
    }
    return parsed;
}
const PLAYER_NAME_POOLS = {
    DE: [["Lukas", "Finn", "Leon", "Jonas", "Elias", "Paul", "Felix", "Noah", "Ben", "Luis", "Emil", "Mats", "Henri", "Anton", "Theo", "Jannik", "Malik", "Yusuf"], ["Müller", "Schmidt", "Schneider", "Fischer", "Weber", "Wagner", "Becker", "Hoffmann", "Schulz", "Koch", "Richter", "Klein", "Wolf", "Neumann", "Braun", "Krüger", "Yilmaz", "Kaya"]],
    AT: [["Lukas", "David", "Maximilian", "Tobias", "Florian", "Simon", "Fabian", "Matthias", "Jakob", "Raphael"], ["Gruber", "Huber", "Bauer", "Wagner", "Pichler", "Steiner", "Moser", "Mayer", "Hofer", "Leitner"]],
    CH: [["Noah", "Luca", "Nico", "Silvan", "Cedric", "Fabian", "Jan", "Levin", "Dario", "Ardon"], ["Müller", "Meier", "Keller", "Widmer", "Frei", "Gerber", "Baumann", "Brunner", "Ammann", "Zimmermann"]],
    EN: [["Jack", "Harry", "Oliver", "George", "Charlie", "Alfie", "Mason", "Callum", "Reece", "Jamal", "Kai", "Tyler"], ["Smith", "Jones", "Taylor", "Brown", "Wilson", "Davies", "Walker", "Wright", "Hughes", "Turner", "Campbell", "Mensah"]],
    ES: [["Pablo", "Sergio", "Álvaro", "Hugo", "Iker", "Marcos", "Unai", "Mario", "Adrián", "Gonzalo"], ["García", "Martínez", "López", "Sánchez", "Pérez", "Gómez", "Ruiz", "Moreno", "Navarro", "Torres"]],
    IT: [["Lorenzo", "Matteo", "Leonardo", "Francesco", "Andrea", "Davide", "Riccardo", "Tommaso", "Simone", "Gabriele"], ["Rossi", "Russo", "Ferrari", "Esposito", "Bianchi", "Romano", "Colombo", "Ricci", "Marino", "Greco"]],
    FR: [["Lucas", "Hugo", "Théo", "Nathan", "Enzo", "Mathis", "Rayan", "Yanis", "Moussa", "Ibrahima"], ["Martin", "Bernard", "Dubois", "Petit", "Durand", "Moreau", "Laurent", "Diallo", "Traoré", "Koné"]],
    PT: [["João", "Rodrigo", "Diogo", "Tiago", "Francisco", "Gonçalo", "Rafael", "Rúben", "Bernardo", "Nuno"], ["Silva", "Santos", "Ferreira", "Pereira", "Oliveira", "Costa", "Martins", "Sousa", "Gomes", "Lopes"]],
    NL: [["Daan", "Sem", "Milan", "Levi", "Luuk", "Thijs", "Jesse", "Bram", "Ruben", "Stijn"], ["de Jong", "Jansen", "de Vries", "Bakker", "Visser", "Smit", "Meijer", "de Boer", "Mulder", "Bos"]],
    BE: [["Arthur", "Louis", "Jules", "Victor", "Mathis", "Senne", "Arne", "Wout", "Jelle", "Maxim"], ["Peeters", "Janssens", "Maes", "Jacobs", "Mertens", "Willems", "Claes", "Goossens", "Wouters", "Lambert"]],
    TR: [["Mehmet", "Emre", "Burak", "Arda", "Kerem", "Kaan", "Yusuf", "Semih", "Mert", "Oğuz"], ["Yılmaz", "Kaya", "Demir", "Şahin", "Çelik", "Yıldız", "Öztürk", "Aydın", "Arslan", "Doğan"]],
    GR: [["Giorgos", "Dimitris", "Nikos", "Kostas", "Giannis", "Christos", "Vasilis", "Thanasis", "Petros", "Stelios"], ["Papadopoulos", "Georgiou", "Oikonomou", "Nikolaou", "Vlachos", "Pappas", "Makris", "Ioannidis", "Dimitriou", "Athanasiou"]],
    NO: [["Ole", "Lars", "Erik", "Magnus", "Henrik", "Sander", "Mathias", "Sindre", "Tobias", "Kasper"], ["Hansen", "Johansen", "Olsen", "Larsen", "Andersen", "Pedersen", "Nilsen", "Berg", "Haugen", "Strand"]],
    CZ: [["Jan", "Jakub", "Tomáš", "Lukáš", "Ondřej", "Matěj", "Adam", "Filip", "Vojtěch", "Patrik"], ["Novák", "Svoboda", "Novotný", "Dvořák", "Černý", "Procházka", "Kučera", "Veselý", "Horák", "Král"]],
    SK: [["Martin", "Peter", "Tomáš", "Marek", "Lukáš", "Michal", "Matúš", "Dávid", "Juraj", "Erik"], ["Horváth", "Kováč", "Varga", "Tóth", "Nagy", "Baláž", "Szabó", "Molnár", "Polák", "Kollár"]],
    UA: [["Oleksandr", "Andriy", "Dmytro", "Bohdan", "Artem", "Maksym", "Taras", "Vladyslav", "Illia", "Danylo"], ["Kovalenko", "Bondarenko", "Tkachenko", "Kravchenko", "Oliynyk", "Melnyk", "Savchenko", "Rudenko", "Moroz", "Boyko"]],
    BR: [["Gabriel", "Lucas", "Matheus", "Pedro", "Guilherme", "Rafael", "Vitor", "Gustavo", "Felipe", "Bruno", "Thiago", "João", "Igor", "Kauã"], ["Silva", "Santos", "Oliveira", "Souza", "Rodrigues", "Ferreira", "Alves", "Pereira", "Lima", "Gomes", "Ribeiro", "Carvalho"]],
    SA: [["Mohammed", "Abdullah", "Fahad", "Salem", "Saud", "Faisal", "Nasser", "Sultan", "Turki", "Abdulrahman", "Hassan", "Nawaf"], ["Al-Dawsari", "Al-Shehri", "Al-Ghamdi", "Al-Harbi", "Al-Qahtani", "Al-Otaibi", "Al-Zahrani", "Al-Mutairi", "Al-Anazi", "Al-Shammari"]],
    US: [["Tyler", "Brandon", "Christian", "Jordan", "Kyle", "Cole", "Jack", "Bryce", "Aidan", "Caden", "Diego", "Owen"], ["Johnson", "Williams", "Miller", "Davis", "Anderson", "Thomas", "Jackson", "White", "Harris", "Martin", "Ramirez", "Flores"]],
    RU: [["Aleksandr", "Dmitri", "Andrei", "Maksim", "Ivan", "Nikita", "Artyom", "Daniil", "Kirill", "Matvei"], ["Ivanov", "Smirnov", "Kuznetsov", "Popov", "Petrov", "Sokolov", "Volkov", "Lebedev", "Kozlov", "Orlov"]]
};
function randomPlayerName(country) {
    const pool = PLAYER_NAME_POOLS[country] || PLAYER_NAME_POOLS.DE;
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    return `${pick(pool[0])} ${pick(pool[1])}`;
}
function formatMoneyShort(amount) {
    // Mio-Beträge mit 1 Nachkommastelle – oder 2, wenn sonst zwei verschiedene Beträge gleich aussähen (z. B. 8,15 Mio)
    if (Math.abs(amount) >= 1000000) {
        const v = amount / 1000000;
        const oneDec = Math.abs(v * 10 - Math.round(v * 10)) < 1e-6;
        return v.toFixed(oneDec ? 1 : 2).replace('.', ',') + ' Mio';
    }
    if (Math.abs(amount) >= 1000) return Math.round(amount / 1000) + 'k €';
    return Math.round(amount) + ' €';
}

// zipdata.js
const PackageZip = (() => {
    const MiB = 1024 * 1024;
    const maxArchive = 192 * MiB;
    const maxEntry = 40 * MiB;
    const maxExpanded = 240 * MiB;
    const decoder = new TextDecoder('utf-8', { fatal: true });
    const crcTable = Array.from({ length: 256 }, (_, n) => {
        for (let bit = 0; bit < 8; bit++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
        return n;
    });
    function updateCrc(crc, bytes) {
        for (const byte of bytes) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
        return crc;
    }
    function check(ok, message = 'Beschädigtes oder nicht unterstütztes ZIP.') {
        if (!ok) throw Error(message);
    }
    function validPath(name) {
        return name.length <= 512 && !/[:\\<>\u0000-\u001f\u007f]/.test(name) &&
            name.replace(/\/$/, '').split('/').every(part => part && part !== '.' && part !== '..');
    }

    async function read(file) {
        check(file && file.size >= 22 && file.size <= maxArchive, 'ZIP fehlt oder überschreitet 192 MiB.');
        const bytes = new Uint8Array(await file.arrayBuffer());
        const view = new DataView(bytes.buffer);
        const u16 = at => view.getUint16(at, true);
        const u32 = at => view.getUint32(at, true);
        let end = bytes.length - 22;
        const minimum = Math.max(0, end - 65535);
        while (end >= minimum && (u32(end) !== 0x06054b50 || end + 22 + u16(end + 20) !== bytes.length)) end--;
        check(end >= minimum);
        const count = u16(end + 10);
        const directory = u32(end + 16);
        check(!u32(end + 4) && count === u16(end + 8) && count > 0 && count <= 4000 &&
            directory + u32(end + 12) === end);
        const entries = new Map(), lowerNames = new Set(), ranges = [];
        let expanded = 0;
        let cursor = directory;
        for (let i = 0; i < count; i++) {
            check(cursor + 46 <= end && u32(cursor) === 0x02014b50);
            const flags = u16(cursor + 8), method = u16(cursor + 10);
            const crc = u32(cursor + 16), compressed = u32(cursor + 20), size = u32(cursor + 24);
            const nameLength = u16(cursor + 28);
            const next = cursor + 46 + nameLength + u16(cursor + 30) + u16(cursor + 32);
            const local = u32(cursor + 42), mode = u32(cursor + 38) >>> 16;
            check(next <= end && !(flags & ~0x080e) && (method === 0 || method === 8) &&
                !u16(cursor + 34) && (mode & 0xf000) !== 0xa000);
            const name = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLength));
            check(validPath(name) && !lowerNames.has(name.toLowerCase()), 'Ungültiger oder doppelter ZIP-Pfad.');
            lowerNames.add(name.toLowerCase());
            expanded += size;
            check(size <= maxEntry && expanded <= maxExpanded, 'Entpackte Dateien überschreiten das Größenlimit.');
            check(local + 30 <= directory && u32(local) === 0x04034b50 &&
                u16(local + 6) === flags && u16(local + 8) === method && u16(local + 26) === nameLength);
            const data = local + 30 + nameLength + u16(local + 28);
            check(data + compressed <= directory &&
                name === decoder.decode(bytes.subarray(local + 30, local + 30 + nameLength)));
            if (!(flags & 8)) check(u32(local + 14) === crc && u32(local + 18) === compressed && u32(local + 22) === size);
            if (method === 0) check(compressed === size);
            ranges.push([local, data + compressed]);
            if (name.endsWith('/')) check(size === 0);
            else entries.set(name, { method, crc, size, data, compressed });
            cursor = next;
        }
        check(cursor === end);
        ranges.sort((a, b) => a[0] - b[0]);
        for (let i = 1; i < ranges.length; i++) check(ranges[i - 1][1] <= ranges[i][0]);

        function extract(name) {
            const entry = entries.get(name);
            check(entry, 'Referenzierte Datei fehlt: ' + name);
            const input = bytes.subarray(entry.data, entry.data + entry.compressed);
            let output = input;
            if (entry.method === 8) {
                output = new Uint8Array(entry.size);
                let offset = 0;
                const inflate = new pako.Inflate({ raw: true, chunkSize: 65536 });
                inflate.onData = chunk => {
                    check(offset + chunk.length <= output.length, 'Tatsächliche Dateigröße überschreitet ZIP-Angabe.');
                    output.set(chunk, offset);
                    offset += chunk.length;
                };
                for (let i = 0; i < input.length; i += 65536) {
                    const last = i + 65536 >= input.length;
                    check(inflate.push(input.subarray(i, i + 65536), last) && (!inflate.ended || last));
                }
                check(inflate.ended && offset === output.length);
            }
            check((~updateCrc(0xffffffff, output) >>> 0) === entry.crc, 'Datei im ZIP ist beschädigt: ' + name);
            return output;
        }
        return { entries, extract, archive: bytes };
    }
    function createStored(files) {
        const encoder=new TextEncoder(), chunks=[], directory=[];
        let cursor=0;
        for (const [name,data] of Object.entries(files)) {
            check(validPath(name));
            const nameBytes=encoder.encode(name);
            const bytes=typeof data==='string'?encoder.encode(data):data;
            const crc=~updateCrc(0xffffffff,bytes)>>>0;
            const make=(size,signature)=>{
                const raw=new Uint8Array(size);
                const view=new DataView(raw.buffer);
                view.setUint32(0,signature,true);
                return {raw,w:(i,v)=>view.setUint16(i,v,true),d:(i,v)=>view.setUint32(i,v,true)};
            };
            const local=make(30,0x04034b50);
            local.w(4,20);local.w(6,0x800);local.d(14,crc);local.d(18,bytes.length);local.d(22,bytes.length);local.w(26,nameBytes.length);
            const entry=make(46,0x02014b50);
            entry.w(4,20);entry.w(6,20);entry.w(8,0x800);entry.d(16,crc);entry.d(20,bytes.length);entry.d(24,bytes.length);
            entry.w(28,nameBytes.length);entry.d(42,cursor);
            chunks.push(local.raw,nameBytes,bytes);
            directory.push(entry.raw,nameBytes);
            cursor+=local.raw.length+nameBytes.length+bytes.length;
        }
        const end=new Uint8Array(22), view=new DataView(end.buffer);
        view.setUint32(0,0x06054b50,true);
        view.setUint16(8,directory.length/2,true);view.setUint16(10,directory.length/2,true);
        view.setUint32(12,directory.reduce((sum,b)=>sum+b.length,0),true);view.setUint32(16,cursor,true);
        return new File([...chunks,...directory,end],'FCM27_bisherige_Wappen.zip',{type:'application/zip'});
    }
    return { read, decoder, validPath, createStored };
})();

// package_audio.js
const PACKAGE_AUDIO_CATEGORIES = {
    teamTalk:'Kabinenansprachen', negotiation:'Verhandlungen', ambience:'Stadionatmosphäre',
    chants:'Fangesänge', announcer:'Stadionsprecher', events:'Spielereignisse', ui:'Benutzeroberfläche'
};
const PACKAGE_AUDIO_EVENTS = {
    teamTalk: ['praise','praiseStrong','overconfidence','motivate','calm','encourage','dissatisfied','performanceCriticism','effort','wakeUp','disappointed','defenceCriticism','midfieldCriticism','finishingCriticism','noChances','slowStart','timid','goodAttack','goodMidfield','protectLead','invitePressure','fullThrottle','tactical'],
    negotiation: ['rejected','lowOffer','positive','accepted'],
    ambience: ['stadium.loop'],
    chants: ['chant','cheer','clap','drums','victory','defeat','title','leagueTitle','cupTitle','protest','poorPerformance'],
    announcer: ['goal','announcement'],
    ui: ['click','confirm','cancel'],
    events: ['goal','chance','corner','card','injury','kickoff','halftime','fulltime','clap','drums','cheer','victory','title','poorPerformance']
};
const soundToken = value=>String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const packageCategoryAliases = {
    lockerroom:'teamTalk', halftime:'teamTalk', cabinet:'teamTalk', teamtalk:'teamTalk', kabinenansprache:'teamTalk', kabinenansprachen:'teamTalk', traineransprache:'teamTalk',
    verhandlung:'negotiation', verhandlungen:'negotiation', verhandlungsreaktion:'negotiation', contract:'negotiation', stadium:'ambience', stadion:'ambience',
    atmosphere:'ambience', stadiumambience:'ambience', stadionsounds:'ambience', stadionatmosphare:'ambience', fans:'chants', fangesange:'chants',
    fangesang:'chants', chant:'chants', stadionsprecher:'announcer', spielereignisse:'events', matchevent:'events'
};
const packageEventAliases = {
    wakeup:'wakeUp', praiseplayer:'praisePlayer', halbzeit:'halftime', lob:'praise', motivation:'motivate',
    lowball:'lowOffer', toolow:'lowOffer', contractaccepted:'accepted', quit:'rejected', angry:'lowOffer',
    atmosphere:'stadium.loop', ambience:'stadium.loop', stadiumloop:'stadium.loop', cornerkick:'corner',
    homegoal:'goal', awaygoal:'goal', homechance:'chance', awaychance:'chance',
    ecke:'corner', tor:'goal', torchance:'chance', anfeuerung:'cheer', klatschen:'clap', trommeln:'drums'
};
function packageSoundRoute(sound) {
    const categoryToken=soundToken(sound.category);
    let category=Object.keys(PACKAGE_AUDIO_CATEGORIES).find(key=>soundToken(key)===categoryToken) || packageCategoryAliases[categoryToken];
    const token=soundToken(sound.event);
    if (!category) return null;
    if (category==='ambience' && ['goal','chance','corner','homegoal','awaygoal','homechance','awaychance','cornerkick','tor','ecke','torchance','clap','drums','cheer','klatschen','trommeln','anfeuerung'].includes(token)) category='events';
    const event=PACKAGE_AUDIO_EVENTS[category].find(key=>soundToken(key)===token) || packageEventAliases[token];
    if (!event || !PACKAGE_AUDIO_EVENTS[category].includes(event)) return null;
    const hint=String(sound.clubHint || '');
    const size=sound.stadiumSize || (/small|klein/.test(token)?'small':/large|gros/.test(token)?'large':/medium|mittel/.test(token)?'medium':null);
    const side=sound.side || (/^(home|heim)/.test(token)?'home':/^(away|auswart)/.test(token)?'away':null);
    return {category,event,hint,size,side};
}
function isSupportedPackageSound(sound) {
    const route=packageSoundRoute(sound);
    const filename=String(sound.file || '').split('/').pop();
    const original=String(sound.originalFile || '').split(/[\\/]/).pop();
    if (!route || (route.event==='protest' && (sound.reviewed!==true || /youllneverwalkalone|ynwa/i.test(soundToken(sound.name+' '+filename))))) return false;
    if ([filename,original].some(name=>/^(radio_eigenwerbung|werbung_lokalwerbung_hair|trixi|oma|quiz03)\.mp3$/i.test(name))) return false;
    if ([filename,original].some(name=>/^trainer\.mp3$/i.test(name)) && sound.reviewed!==true) return false;
    if ((sound.opponentClubId || sound.conditions?.opponentClubId) && sound.reviewed!==true) return false;
    return true;
}
const PackageAudio = (() => {
    const cooldowns=new Map(), previous=new Map();
    const active=new Map();
    const bags=new Map();
    let chantTimer=null;
    let ambienceKey='';
    let audition=null;
    const normalize=soundToken;
    const randomBytes=new Uint32Array(1);
    function random() { return crypto.getRandomValues(randomBytes)[0] / 4294967296; }

    function settings(category) {
        const profile=typeof getSetting==='function' ? getSetting('packageAudio')?.[category] : null;
        return {enabled:profile?.enabled!==false,volume:Number.isFinite(profile?.volume)?profile.volume:0.80};
    }
    function enabled(category) {
        return typeof getSetting==='function' && getSetting('sound') && settings(category).enabled;
    }

    function context(side, extra={}) {
        const st=typeof liveMatchState!=='undefined' ? liveMatchState : null;
        const match=st?.userMatch;
        const own=typeof GameState!=='undefined' ? GameState.activeClubId : null;
        const team=side==='away'?match?.awayId:side==='home'?match?.homeId:own;
        const opponent=team===match?.homeId?match?.awayId:match?.homeId;
        const club=GameState.clubs[team];
        const host=GameState.clubs[match?.homeId];
        const capacity=host?.stadium?.capacity;
        const delta=match?match.homeGoals-match.awayGoals:0;
        const lead=team===match?.awayId?-delta:delta;
        const ownSide=team===match?.awayId?'away':team===match?.homeId?'home':null;
        const gameShots=ownSide==='away'?st?.stats?.awayShots:st?.stats?.homeShots;
        const oppositionShots=ownSide==='away'?st?.stats?.homeShots:st?.stats?.awayShots;
        const homePossession=st?.stats?.homePossession;
        const possession=Number.isFinite(homePossession)?(ownSide==='away'?100-homePossession:homePossession):null;
        return {clubId:team,clubName:club?.name,opponentClubId:opponent,side:side || ownSide,
            stadiumSize:Number.isFinite(capacity)?(capacity<20000?'small':capacity<45000?'medium':'large'):null,
            score:lead>0?'leading':lead<0?'trailing':'level', goalDifference:lead,
            minute:st?.minute||0, phase:st?.phase, ownShots:gameShots, oppositionShots,possession, ...extra};
    }

    function hasClub(sound, route, ctx) {
        if (sound.clubId) return sound.clubId===ctx.clubId;
        const alternatives=[sound.clubName,route.hint,...(Array.isArray(sound.clubAliases)?sound.clubAliases:[])].filter(Boolean).map(normalize);
        if (!alternatives.length) return true;
        const matches=Object.values(GameState.clubs).filter(club=>alternatives.includes(normalize(club.name)));
        return matches.length===1 && matches[0].id===ctx.clubId;
    }

    function matchesConditions(sound, ctx) {
        const conditions=sound.conditions;
        if (conditions === undefined) return true;
        if (!conditions || Array.isArray(conditions) || typeof conditions!=='object') return false;
        const predicates = {
            score: v=>ctx.score===v, phase:v=>ctx.phase===v, side:v=>ctx.side===v,
            minMinute:v=>Number.isFinite(v)&&ctx.minute>=v, maxMinute:v=>Number.isFinite(v)&&ctx.minute<=v,
            minGoalDifference:v=>Number.isFinite(v)&&ctx.goalDifference>=v,
            maxGoalDifference:v=>Number.isFinite(v)&&ctx.goalDifference<=v,
            maxOwnShots:v=>Number.isFinite(v)&&Number.isFinite(ctx.ownShots)&&ctx.ownShots<=v,
            minOwnShots:v=>Number.isFinite(v)&&Number.isFinite(ctx.ownShots)&&ctx.ownShots>=v,
            opponentClubId:v=>ctx.opponentClubId===v, playerId:v=>ctx.playerId===v
        };
        return Object.entries(conditions).every(([key,v])=>Object.hasOwn(predicates,key)&&predicates[key](v));
    }

    function installed() {
        const pack=PackageStore.get('sound');
        return Array.isArray(pack?.data)?pack.data:pack?.data?.sounds || [];
    }

    function sound242(sound) {
        const isNumber = value => /^0*242$/.test(String(value ?? ''));
        const stem = value => String(value || '').split(/[\\/]/).pop().replace(/\.[^.]*$/, '');
        const fileMatches = value => /(?:^|[^a-z0-9])(?:s(?:ound)?[-_ ]*)?0*242(?:$|[^0-9])/i.test(stem(value));
        return isNumber(sound.soundNumber) || isNumber(sound.number) ||
            /^(?:(?:fcm[-_])?sound[-_ ]*|s)?0*242$/i.test(sound.id) || fileMatches(sound.file) || fileMatches(sound.originalFile);
    }

    function ambienceChoices() {
        return installed().filter(sound=>sound.enabled && isSupportedPackageSound(sound) && packageSoundRoute(sound).category==='ambience');
    }

    function select(category,events,ctx) {
        if (!enabled(category)) return null;
        const now=Date.now();
        const matches=installed().flatMap(sound=>{
            if (!sound.enabled || !isSupportedPackageSound(sound)) return [];
            const route=packageSoundRoute(sound);
            if (route.category!==category || !events.includes(route.event) || (route.size && route.size!==ctx.stadiumSize) ||
                (route.side && route.side!==ctx.side) || (sound.opponentClubId && sound.opponentClubId!==ctx.opponentClubId) ||
                !hasClub(sound,route,ctx) || !matchesConditions(sound,ctx) ||
                (category!=='ambience' && cooldowns.has(sound.id) && now-cooldowns.get(sound.id)<(sound.cooldownMs??2500))) return [];
            const specificity=(sound.clubId||sound.clubName||route.hint?5:1)*(route.side?2:1)*(route.size?2:1);
            return [{sound,priority:(sound.priority??0)*specificity,weight:specificity*(1+(sound.priority??0)/24)}];
        });
        if (!matches.length) return null;
        const key=[category,events.join(','),ctx.clubId,ctx.side,ctx.stadiumSize].join('|');
        if (category==='ambience') {
            const option=getSetting('stadiumSound242');
            const chosen=matches.find(x=>x.sound.id===option) || matches.find(x=>sound242(x.sound));
            if (chosen) return {...chosen,key,restart:false};
        }
        let bag=bags.get(key);
        let pool=matches.filter(x=>!bag?.has(x.sound.id));
        const restart=!pool.length;
        if (restart) pool=matches;
        if (pool.length>1) pool=pool.filter(x=>x.sound.id!==previous.get(key));
        let draw=random()*pool.reduce((sum,x)=>sum+x.weight,0);
        const choice=pool.find(x=>(draw-=x.weight)<0) || pool.at(-1);
        return {...choice,key,restart};
    }

    function remember(choice) {
        if (!bags.has(choice.key) && bags.size>=256) {
            const first=bags.keys().next().value;
            bags.delete(first);
            previous.delete(first);
        }
        if (choice.restart || !bags.has(choice.key)) bags.set(choice.key,new Set());
        bags.get(choice.key).add(choice.sound.id);
        previous.set(choice.key,choice.sound.id);
        cooldowns.set(choice.sound.id,Date.now());
        if (cooldowns.size>2500) cooldowns.delete(cooldowns.keys().next().value);
    }
    function duck() {
        const bed=active.get('ambience');
        if (bed) bed.setLevel(bed.volume * (['events','chants','announcer','teamTalk'].some(channel=>active.has(channel)) ? 0.32 : 1));
    }
    function stopAll(resumeTalk=false) {
        clearTimeout(chantTimer);
        chantTimer=null;
        for (const [channel,current] of [...active]) current.finish(channel==='teamTalk'&&resumeTalk?'skip':'cancel');
        ambienceKey='';
        audition=null;
    }
    function resetPackage() {
        stopAll(true);
        bags.clear(); previous.clear(); cooldowns.clear();
    }
    function play(category,events,ctx,options={}) {
        const choice=select(category,events,ctx);
        if (!choice) return false;
        const channel=category;
        const current=active.get(channel);
        if (current && !options.wait && current.priority>=choice.priority) return false;
        if (current) current.finish('cancel');
        const source=PackageStore.url('sound',choice.sound.file);
        if (!source) return false;
        let audio;
        try { audio=new Audio(source); } catch (_) { return false; }
        const volume=Math.min(1,settings(category).volume*(choice.sound.volume??1));
        let front=audio, incoming=null, fadeTimer=null, monitor=null, gain=volume;
        let fraction=0, fading=false;
        const localFade=Number(getSetting('stadiumCrossfade'));
        const fadeMs=options.loop?Math.min(800,Math.max(0,Number.isFinite(localFade)&&localFade>0?localFade:(choice.sound.loopCrossfadeMs||0))):0;
        function setMediaGain(media,value) {
            if (!media) return;
            media.volume=Math.min(1,Math.max(0,value));
        }
        function setLevel(value) {
            gain=value;
            setMediaGain(front,gain*(1-fraction));
            setMediaGain(incoming,gain*fraction);
        }
        setLevel(volume);
        audio.loop=Boolean(options.loop && !fadeMs);
        let timer, done=false;
        function finish(reason) {
            if (done) return;
            done=true;
            clearTimeout(timer);
            active.delete(channel);
            clearInterval(monitor);
            clearInterval(fadeTimer);
            front.pause();
            incoming?.pause();
            if (channel==='ambience' && reason==='error') audition=ambienceKey;
            duck();
            options.onDone?.(reason);
        }
        active.set(channel,{volume,priority:choice.priority,finish,setLevel});
        remember(choice);
        if (!options.loop) {
            const updateTimeout=()=>{
                const seconds=Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:60;
                clearTimeout(timer);
                timer=setTimeout(()=>finish('error'),Math.min(seconds+6,186)*1000);
            };
            timer=setTimeout(()=>finish('error'),8000);
            audio.addEventListener('loadedmetadata',updateTimeout,{once:true});
            audio.addEventListener('ended',()=>finish('ended'),{once:true});
        }
        audio.addEventListener('error',()=>finish('error'),{once:true});
        if (options.loop && fadeMs) {
            const recycle=element=>element.addEventListener('ended',()=>{
                if (done || fading || front!==element) return;
                element.currentTime=0;
                Promise.resolve(element.play()).catch(()=>finish('error'));
            });
            recycle(audio);
            monitor=setInterval(()=>{
                if (done || fading || front.paused || !Number.isFinite(front.duration) || front.duration<fadeMs/500 ||
                    (front.duration-front.currentTime)*1000>fadeMs+45) return;
                fading=true;
                try { incoming=new Audio(source); } catch (_) { fading=false; return; }
                const newAudio=incoming;
                setMediaGain(newAudio,0);
                Promise.resolve(newAudio.play()).then(()=>{
                    if (done) { newAudio.pause(); return; }
                    const started=performance.now();
                    fadeTimer=setInterval(()=>{
                        fraction=Math.min(1,(performance.now()-started)/fadeMs);
                        setLevel(gain);
                        if (fraction<1) return;
                        clearInterval(fadeTimer);
                        front.pause();
                        front=newAudio;
                        incoming=null;
                        fraction=0;
                        fading=false;
                        recycle(front);
                        setLevel(gain);
                    },30);
                }).catch(()=>{ incoming=null; fading=false; fraction=0; setLevel(gain); });
            },45);
        }
        duck();
        const start=()=>{
            try { Promise.resolve(audio.play()).catch(()=>finish('error')); }
            catch (_) { finish('error'); }
        };
        // Financial voice clips are only played when their real duration is known.
        if (category==='negotiation') {
            audio.addEventListener('loadedmetadata',()=>{
                if (done) return;
                const limit=choice.sound.reviewed===true?30:8;
                if (!Number.isFinite(audio.duration) || audio.duration>limit) finish('error');
                else start();
            },{once:true});
            audio.preload='metadata';
            audio.load();
        } else start();
        return true;
    }

    function half(talkId,done) {
        const ctx=context(null);
        const specialized={
            praise:['praise',...(ctx.goalDifference>=2?['praiseStrong']:[]),
                ...(ctx.ownShots>=8&&ctx.score!=='trailing'?['goodAttack']:[]),...(ctx.possession>=58?['goodMidfield']:[])],
            calm:['calm',...(ctx.score==='leading'?['overconfidence','protectLead']:['encourage'])],
            tactical:['tactical',...(ctx.score==='leading'?['protectLead','invitePressure']:[])],
            wake_up:['wakeUp','effort',...(ctx.score==='trailing'?['dissatisfied','performanceCriticism','disappointed']:[]),
                ...(ctx.goalDifference<=-2&&ctx.oppositionShots>=7?['defenceCriticism']:[]),
                ...(ctx.possession!==null&&ctx.possession<=40?['midfieldCriticism']:[]),
                ...(ctx.ownShots>=7&&ctx.score==='trailing'?['finishingCriticism']:[]),
                ...(ctx.ownShots===0?['noChances','slowStart']:[]),
                ...(ctx.ownShots<=2&&GameState.tactics.mentality==='defensive'?['timid']:[])]
        };
        return Boolean(specialized[talkId] && play('teamTalk',specialized[talkId],ctx,{wait:true,onDone:done}));
    }
    function prematch(talkId) {
        const events={motivate:['motivate','fullThrottle','encourage'],calm:['calm'],tactics:['tactical'],fire:['wakeUp','effort','fullThrottle']};
        return events[talkId] && play('teamTalk',events[talkId],context(null));
    }
    function syncAmbience(st,shouldRun) {
        if (!shouldRun || !enabled('ambience')) {
            clearTimeout(chantTimer); chantTimer=null;
            active.get('ambience')?.finish('cancel');
            ambienceKey='';
            audition=null;
            return false;
        }
        const key=st.userMatch.homeId+'|'+st.userMatch.awayId;
        ambienceKey=key;
        if (audition===key) return false;
        const playing=active.has('ambience') || play('ambience',['stadium.loop'],context('home'),{loop:true});
        if (playing && !chantTimer && enabled('chants')) {
            chantTimer=setTimeout(()=>{
                chantTimer=null;
                if (liveMatchState!==st || st.isPaused || !active.has('ambience')) return;
                play('chants',['chant','clap','drums','cheer'],context(random()<.72?'home':'away'));
                syncAmbience(st,true);
            },18000+random()*26000);
        }
        return playing;
    }
    function ticker(type,side,text,explicitEvent) {
        if (typeof SoundFX!=='undefined' && SoundFX.eventsMuted) return false;
        const event=explicitEvent || (['goal','opp-goal'].includes(type)?'goal':type.startsWith('card-')?'card':type==='injury'?'injury':
            type==='info' && /pfosten|latte|knapp|gefährlich|rettet|pariert/i.test(text)?'chance':null);
        if (!event || !['home','away'].includes(side)) return false;
        const ctx=context(side);
        if (event==='goal') {
            const spoken=play('announcer',['goal'],ctx);
            const crowd=play('chants',['cheer','chant'],ctx);
            const fallback=spoken||crowd ? undefined : reason=>{ if(reason==='error') SoundFX.playTickerEvent(type,text); };
            return play('events',[event],ctx,{onDone:fallback}) || spoken || crowd;
        }
        return play('events',[event],ctx,{onDone:reason=>{if(reason==='error') SoundFX.playTickerEvent(type,text);}});
    }
    return {settings,enabled,context,select,play,half,prematch,ticker,syncAmbience,stopAll,resetPackage,ambienceChoices,sound242,
        skipHalf:()=>active.get('teamTalk')?.finish('skip') };
})();

// packages.js
const PackageStore = (() => {
    const positions = new Set(['TW','IV','LV','RV','DM','ZM','OM','LM','RM','LA','RA','ST']);
    const types = { database: 'Fußballdatenbank', sound: 'Soundpaket', graphics: 'Grafikpaket' };
    const entries = { database: 'database.json', sound: 'soundmap.json', graphics: 'graphicsmap.json' };
    const idPattern = /^[A-Za-z0-9_.:-]{1,120}$/;
    const reservedKeys = new Set(['__proto__', 'constructor', 'prototype']);
    const mime = { mp3:'audio/mpeg', wav:'audio/wav', png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', webp:'image/webp' };
    const forbiddenAudio = /^(radio_eigenwerbung|werbung_lokalwerbung_hair|trixi|oma|quiz03)\.mp3$/i;
    const records = new Map(), urls = new Map();
    let database;
    let opening;
    let busy = false;

    const record = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
    const validId = value => typeof value === 'string' && idPattern.test(value) && !reservedKeys.has(value);
    function requireValue(ok, message) { if (!ok) throw Error(message); }

    function init() {
        if (opening) return opening;
        opening = new Promise((resolve, reject) => {
            const req = indexedDB.open(FCM_IDB_NAME + '-packages', 1);
            let blocked = false;
        req.onblocked = () => {
            blocked = true;
            reject(Object.assign(Error('Lokaler Speicher blockiert. Schließe weitere Spielfenster und versuche es erneut.'),{name:'StorageBusy'}));
        };
        req.onupgradeneeded = () => req.result.createObjectStore('packages', { keyPath: 'key' });
            req.onerror = () => reject(req.error);
            req.onsuccess = async () => {
                if (blocked) return req.result.close();
                database = req.result;
                database.onversionchange = () => req.result.close();
                try {
                    const saved = await idbRequest(database.transaction('packages').objectStore('packages').getAll());
                    saved.forEach(item => records.set(item.key, item));
                    resolve(true);
                } catch (error) { reject(error); }
            };
        }).catch(error => { if (error?.name === 'StorageBusy') throw error; return false; });
        return opening;
    }

    function transaction(change) {
        return new Promise((resolve, reject) => {
            requireValue(database, 'Für Datenpakete wird IndexedDB benötigt.');
            const tx = database.transaction('packages', 'readwrite');
            tx.oncomplete = resolve;
            tx.onabort = () => reject(tx.error || Error('Speichervorgang abgebrochen.'));
            change(tx.objectStore('packages'));
        });
    }

    function cleanTree(root) {
        const pending = [[root, 0]];
        let count = 0;
        while (pending.length) {
            const [node, depth] = pending.pop();
            requireValue(++count <= 2000000 && depth <= 24, 'JSON-Struktur zu umfangreich.');
            if (node && typeof node === 'object') {
                for (const [k, child] of Object.entries(node)) {
                    requireValue(!reservedKeys.has(k) && !/[<>]/.test(k), 'Ungültiger JSON-Schlüssel.');
                    pending.push([child, depth + 1]);
                }
            } else if (typeof node === 'string') requireValue(!/[<>\u0000]/.test(node) && node.length <= 32000, 'Ungültiger Text im Paket.');
            else if (typeof node === 'number') requireValue(Number.isFinite(node), 'Ungültige Zahl im Paket.');
        }
    }

    function uniqueJsonKeys(text) {
        const scopes=[];
        for (const token of text.matchAll(/"(?:\\.|[^"\\])*"|[{}\[\]]/g)) {
            const value=token[0];
            if (value==='{') scopes.push(new Set());
            else if (value==='[') scopes.push(null);
            else if (value==='}' || value===']') scopes.pop();
            else if (scopes[scopes.length-1]) {
                let i=token.index+value.length;
                while (i<text.length && /\s/.test(text[i])) i++;
                if (text[i]!==':') continue;
                const keys=scopes[scopes.length-1], key=JSON.parse(value);
                requireValue(!keys.has(key),'Doppelter JSON-Schlüssel: '+key);
                keys.add(key);
            }
        }
    }

    function validateDatabase(data) {
        requireValue(record(data) && record(data.leagues) && record(data.clubs) && Array.isArray(data.players), 'Ligen, Vereine und Spielerliste fehlen.');
        const leagues = Object.entries(data.leagues), clubs = Object.entries(data.clubs);
        requireValue(leagues.length && leagues.length <= 250 && clubs.length && clubs.length <= 5000 && data.players.length && data.players.length <= 90000, 'Ungültige Anzahl an Ligen, Vereinen oder Spielern.');
        leagues.forEach(([id, league]) => requireValue(validId(id) && record(league) && league.id === id && typeof league.name === 'string' && league.name.length && /^[A-Z]{2}$/.test(league.country) && Number.isInteger(league.tier) && league.tier > 0, 'Ungültige Liga: ' + id));
        clubs.forEach(([id, club]) => requireValue(validId(id) && record(club) && club.id === id && Object.hasOwn(data.leagues, club.leagueId) && typeof club.name === 'string' && club.name.length && (club.budget === undefined || Number.isFinite(club.budget)), 'Ungültiger Verein: ' + id));
        const ids = new Set();
        for (const player of data.players) {
            requireValue(record(player) && validId(player.id) && !ids.has(player.id) && (player.clubId === 'free' || Object.hasOwn(data.clubs, player.clubId)) &&
                typeof player.name === 'string' && player.name.length && positions.has(player.pos) &&
                Number.isFinite(player.rating) && player.rating >= 0 && player.rating <= 10 &&
                (player.age === undefined || Number.isFinite(player.age) && player.age >= 14 && player.age <= 60), 'Ungültiger Spieler oder doppelte ID: ' + (player?.id || '–'));
            ids.add(player.id);
        }
        const report = validateDataPackage(data);
        requireValue(!report.length, report[0]);
        if (data.referenceData !== undefined) validateReference(data.referenceData);
        return leagues.length + clubs.length + data.players.length;
    }

    function validateReference(data) {
        requireValue(record(data), 'Ungültige Referenzdaten.');
        const strings = x => Array.isArray(x) && x.every(n => typeof n === 'string');
        const finite = n => typeof n === 'number' && Number.isFinite(n);
        const rules = {
            NAT_STAR_LIST: v => record(v) && Object.values(v).every(x=>typeof x==='string'),
            NAT_SUPERSTARS: v => record(v) && Object.values(v).every(x=>Array.isArray(x) && x.length===5 && typeof x[0]==='string' && positions.has(x[1]) && finite(x[2]) && finite(x[3]) && typeof x[4]==='string'),
            STAR_SECOND_POS: v => record(v) && Object.values(v).every(x=>strings(x) && x.every(p=>positions.has(p))),
            EURO_CLUB_POOL: v => Array.isArray(v) && v.every(x=>Array.isArray(x) && typeof x[0]==='string' && typeof x[1]==='string' && finite(x[2])),
            AMATEUR_CLUBS: v => record(v) && Object.values(v).every(strings),
            FREE_AGENT_POOL: v => Array.isArray(v) && v.every(p=>record(p) && validId(p.id) && p.clubId==='free' && typeof p.name==='string' && positions.has(p.pos) && finite(p.rating)),
            REGIONAL_FRIENDLY_CLUBS: v => Array.isArray(v) && v.every(x=>record(x) && typeof x.name==='string' && finite(x.strength)),
            INTERNATIONAL_TOP_CLUBS: v => Array.isArray(v) && v.every(x=>record(x) && typeof x.name==='string' && finite(x.strength))
        };
        for (const [key, value] of Object.entries(data)) requireValue(!Object.hasOwn(rules,key) || rules[key](value), 'Ungültige Referenzdaten: ' + key);
    }

    function compatible(range, version = GAME_VERSION) {
        const current = version.split('.').map(Number);
        const terms = Array.isArray(range) ? range : [range];
        return terms.some(text => {
            if (typeof text !== 'string' || !text.trim()) return false;
            return text.trim().split(/\s+/).every(term => {
                const m = /^(>=|<=|>|<|=|\^|~)?(\d+)\.(\d+|x|\*)(?:\.(\d+|x|\*))?$/.exec(term);
                if (!m) return false;
                const [, op, mj, mn, pt] = m;
                const expected = [+mj, Number(mn) || 0, Number(pt) || 0];
                const cmp = current.findIndex((n,i)=>n!==expected[i]);
                const diff = cmp < 0 ? 0 : current[cmp]-expected[cmp];
                if (op === '^' || op === '~') return diff >= 0 && current[0] === expected[0] && (op !== '~' || current[1] === expected[1]);
                if (op === '>=') return diff >= 0;
                if (op === '<=') return diff <= 0;
                if (op === '>') return diff > 0;
                if (op === '<') return diff < 0;
                return current[0] === +mj && (!/^\d+$/.test(mn) || current[1] === +mn) && (!/^\d+$/.test(pt) || current[2] === +pt);
            });
        });
    }

    function mediaSignature(ext, bytes) {
        const ascii = (i,n) => String.fromCharCode(...bytes.subarray(i,i+n));
        if (ext==='wav') return ascii(0,4)==='RIFF' && ascii(8,4)==='WAVE';
        if (ext==='mp3') return ascii(0,3)==='ID3' || (bytes[0]===255 && (bytes[1] & 224)===224);
        if (ext==='png') {
            if (!(bytes[0]===137 && ascii(1,3)==='PNG' && ascii(12,4)==='IHDR') || bytes.length < 24) return false;
            const view = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
            return [view.getUint32(16),view.getUint32(20)].every(n=>n>0&&n<=4096);
        }
        if (ext==='webp') return ascii(0,4)==='RIFF' && ascii(8,4)==='WEBP' && bytes.length>=20;
        return bytes[0]===255 && bytes[1]===216 && bytes[2]===255;
    }

    function stadiumDimensions(media) {
        const {bytes,type} = media;
        const view = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
        if (type === 'image/png') return [view.getUint32(16),view.getUint32(20)];
        if (type === 'image/webp') {
            for (let offset=12;offset+8<=bytes.length;) {
                const tag = String.fromCharCode(...bytes.subarray(offset,offset+4));
                const length = view.getUint32(offset+4,true);
                const start = offset+8;
                if (start+length>bytes.length) break;
                if (tag==='VP8X' && length>=10) {
                    const read24 = at => bytes[at] | bytes[at+1]<<8 | bytes[at+2]<<16;
                    return [1+read24(start+4),1+read24(start+7)];
                }
                if (tag==='VP8L' && length>=5 && bytes[start]===0x2f) {
                    const size = view.getUint32(start+1,true);
                    return [1+(size&0x3fff),1+((size>>>14)&0x3fff)];
                }
                if (tag==='VP8 ' && length>=10 && bytes[start+3]===0x9d && bytes[start+4]===1 && bytes[start+5]===0x2a) {
                    return [view.getUint16(start+6,true)&0x3fff,view.getUint16(start+8,true)&0x3fff];
                }
                offset = start+length+(length%2);
            }
        }
        if (type === 'image/jpeg') {
            const frame = new Set([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf]);
            let i=2;
            while (i+3<bytes.length && bytes[i++]===0xff) {
                while (bytes[i]===0xff) i++;
                const marker = bytes[i++];
                if (marker===0xda || marker===0xd9 || i+2>bytes.length) break;
                const length = view.getUint16(i);
                if (length<2 || i+length>bytes.length) break;
                if (frame.has(marker) && length>=7) return [view.getUint16(i+5),view.getUint16(i+3)];
                i += length;
            }
        }
        return [];
    }

    async function validateStadiumImage(media) {
        const [width,height] = stadiumDimensions(media);
        requireValue(width > 0 && width <= 4096 && height > 0 && height <= 4096,
            'Stadionbild ist beschädigt oder größer als 4096 × 4096 Pixel.');
        const url = URL.createObjectURL(new Blob([media.bytes], {type:media.type}));
        try {
            const image = new Image();
            image.src = url;
            try { await image.decode(); }
            catch { throw Error('Ein Stadionbild konnte nicht gelesen werden.'); }
            requireValue(image.naturalWidth > 0 && image.naturalWidth <= 4096 &&
                image.naturalHeight > 0 && image.naturalHeight <= 4096, 'Stadionbild darf höchstens 4096 × 4096 Pixel groß sein.');
        } finally { URL.revokeObjectURL(url); }
    }

    async function inspect(file, expected) {
        const zip = await PackageZip.read(file);
        function readJson(path, limit) {
            requireValue(zip.entries.has(path) && zip.entries.get(path).size <= limit, 'JSON-Datei fehlt oder ist zu groß: ' + path);
            let value;
            try {
                const text=PackageZip.decoder.decode(zip.extract(path));
                value=JSON.parse(text);
                uniqueJsonKeys(text);
            }
            catch (e) { throw Error('Ungültige JSON-Datei: ' + path + ' · ' + e.message); }
            cleanTree(path==='manifest.json' && record(value) ? { ...value, compatibleGameVersions: undefined } : value);
            return value;
        }
        const manifest = readJson('manifest.json', 65536);
        requireValue(record(manifest) && manifest.schemaVersion === 1 && Object.hasOwn(types, manifest.packageType) &&
            validId(manifest.packageId) && typeof manifest.name === 'string' && manifest.name.length > 0 && manifest.name.length <= 150 &&
            typeof manifest.version === 'string' && /^\d+(?:\.\d+){0,2}(?:[-+][\w.-]+)?$/.test(manifest.version),
            'Manifest fehlt oder ist ungültig.');
        const type = manifest.packageType;
        requireValue(!expected || expected === type, 'Dieser Pakettyp passt hier nicht.');
        requireValue(compatible(manifest.compatibleGameVersions) || compatible(manifest.compatibleGameVersions,'3.1.0') || compatible(manifest.compatibleGameVersions,'2.3.3') || compatible(manifest.compatibleGameVersions,'2.3.2') || compatible(manifest.compatibleGameVersions,'2.3.1') || compatible(manifest.compatibleGameVersions,'2.3.0') || compatible(manifest.compatibleGameVersions,'2.2.1') || compatible(manifest.compatibleGameVersions,'2.2.0') || compatible(manifest.compatibleGameVersions,'2.1.0'), 'Paket ist mit dieser Spielversion nicht kompatibel.');
        requireValue(manifest.entryPoint === entries[type], 'Unbekannter Einstiegspunkt für dieses Paket.');
        const data = readJson(manifest.entryPoint, type === 'database' ? 40*1024*1024 : 4*1024*1024);
        const files = Object.create(null), warnings = [];
        const seen = new Set();
        const allowed = new Set(['manifest.json',manifest.entryPoint]);
        const loadMedia = (path, dir, extensions) => {
            requireValue(typeof path==='string' && path.startsWith(dir) && PackageZip.validPath(path), 'Ungültiger Medienpfad.');
            const ext = path.split('.').pop().toLowerCase();
            requireValue(extensions.includes(ext), 'Nicht unterstützter Medientyp: ' + path);
            allowed.add(path);
            if (!Object.hasOwn(files,path)) {
                if (dir.startsWith('graphics/')) requireValue(zip.entries.get(path)?.size <= 2*1024*1024, 'Grafik fehlt oder ist größer als 2 MiB.');
                const bytes=zip.extract(path);
                requireValue(mediaSignature(ext,bytes), 'Datei hat kein gültiges Medienformat: ' + path);
                files[path]={bytes,type:mime[ext]};
            }
        };
        let count;
        if (type==='database') count=validateDatabase(data);
        else if (type==='graphics') {
            requireValue(record(data) && (data.clubs || data.players || data.stadiums || data.clubColors), 'Grafikzuordnungen fehlen.');
            count=0;
            const stadiumFiles = new Set();
            for (const [group, dir] of [['clubs','graphics/clubs/'],['players','graphics/players/'],['stadiums','graphics/stadiums/']]) {
                const mapping=data[group] || {};
                requireValue(record(mapping), 'Ungültige Grafikzuordnung.');
                for (const [id,path] of Object.entries(mapping)) {
                    requireValue(validId(id), 'Ungültige Grafik-ID: ' + id);
                    loadMedia(path,dir,['png','jpg','jpeg','webp']);
                    if (group === 'stadiums') stadiumFiles.add(path);
                    count++;
                }
            }
            const colors = data.clubColors ?? {};
            requireValue(record(colors), 'Ungültige Vereinsfarben.');
            for (const [id, values] of Object.entries(colors)) {
                requireValue(validId(id) && record(values) && Object.hasOwn(values,'primary') &&
                    Object.entries(values).every(([key, value]) => ['primary','secondary','away','goalkeeper'].includes(key) &&
                        typeof value === 'string' && /^#[a-f\d]{6}$/i.test(value)), 'Ungültige Vereinsfarben: '+id);
                count++;
            }
            if (data.sources !== undefined) {
                requireValue(record(data.sources), 'Ungültige Bildquellen.');
                for (const [path, metadata] of Object.entries(data.sources)) {
                    requireValue(Object.hasOwn(files,path) && record(metadata) && Object.entries(metadata).every(([key, value]) =>
                        ['author','license','url'].includes(key) && typeof value === 'string' && value.length <= 2048),
                        'Ungültige Bildquelle: '+path);
                }
            }
            for (const path of stadiumFiles) await validateStadiumImage(files[path]);
        } else {
            const list=Array.isArray(data) ? data : data?.sounds;
            requireValue(Array.isArray(list) && list.length <= 2000, 'Soundliste fehlt oder ist zu groß.');
            for (const sound of list) {
                requireValue(record(sound) && validId(sound.id) && !seen.has(sound.id) && typeof sound.name==='string' &&
                    typeof sound.category==='string' && typeof sound.event==='string' &&
                    typeof sound.enabled==='boolean' && typeof sound.pauseTicker==='boolean', 'Ungültige oder doppelte Sound-ID: ' + (sound?.id || '–'));
                seen.add(sound.id);
                for (const [key,min,max] of [['volume',0,1],['priority',0,100],['cooldownMs',0,600000]]) {
                    requireValue(sound[key] === undefined || (Number.isFinite(sound[key]) && sound[key]>=min && sound[key]<=max), 'Ungültiger Soundwert: '+key);
                }
                loadMedia(sound.file,'audio/',['mp3','wav']);
                const filename=sound.file.split('/').pop();
                if (forbiddenAudio.test(filename) || (/^trainer\.mp3$/i.test(filename) && sound.reviewed!==true)) warnings.push(sound.id+': ausgeschlossen');
                else if (typeof isSupportedPackageSound === 'function' && !isSupportedPackageSound(sound)) warnings.push(sound.id+': Ereignis oder Kategorie wird nicht unterstützt');
            }
            count=list.length;
        }
        for (const path of zip.entries.keys()) {
            if (allowed.has(path)) continue;
            const extraAudio=type==='sound' && path.startsWith('audio/') && /\.(mp3|wav)$/i.test(path);
            const original=type==='sound' && path.startsWith('original/') && /\.(txt|csv|json|xml|md)$/i.test(path);
            requireValue(extraAudio || original, 'Nicht zugelassene Datei: ' + path);
            zip.extract(path);
        }
        return { key:type==='database'?type+':'+manifest.packageId:type, manifest, data, files, count, warnings,
            archive:zip.archive, archiveName:file.name || manifest.packageId+'.zip', size:file.size, importedAt:new Date().toISOString() };
    }

    async function migrateLegacyCrests(crests) {
        const key='graphics:legacy-crests';
        if (!Object.keys(crests).length) return true;
        await init();
        if (records.has(key)) return true;
        const manifest={schemaVersion:1,packageType:'graphics',packageId:'legacy-crests',
            name:'Bisherige Vereinswappen',version:'1.0.0',compatibleGameVersions:['2.1.x','2.2.x'],entryPoint:'graphicsmap.json'};
        const data={clubs:{}}, entries={'manifest.json':JSON.stringify(manifest)};
        for (const [id,uri] of Object.entries(crests)) {
            const match=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(uri);
            requireValue(validId(id) && match,'Altes Wappen konnte nicht sicher gelesen werden.');
            const file='graphics/clubs/'+Object.keys(data.clubs).length+'.'+match[1];
            data.clubs[id]=file;
            entries[file]=Uint8Array.from(atob(match[2]),char=>char.charCodeAt(0));
        }
        entries['graphicsmap.json']=JSON.stringify(data);
        const item=await inspect(PackageZip.createStored(entries),'graphics');
        item.key=key;
        await transaction(store=>store.put(item));
        records.set(key,item);
        return true;
    }

    function clearUrls(key) {
        for (const [id,url] of urls) if (id.startsWith(key+'|')) { URL.revokeObjectURL(url); urls.delete(id); }
    }

    async function keepMissingCrests(item, previous) {
        const prior = previous?.data.clubs || {};
        const missing = Object.entries(prior).filter(([id]) => !Object.hasOwn(item.data.clubs || {},id));
        if (!missing.length) return item;
        const data = {...item.data, clubs:{...item.data.clubs}};
        const entries = {'manifest.json':JSON.stringify(item.manifest)};
        for (const [path, media] of Object.entries(item.files)) entries[path] = media.bytes;
        const relocated = new Map();
        for (const [id, original] of missing) {
            if (!relocated.has(original)) {
                let index = relocated.size;
                const ext = original.split('.').pop().toLowerCase();
                let path;
                do {
                    path = 'graphics/clubs/retained-'+index+'.'+ext;
                    index++;
                } while (Object.hasOwn(entries,path));
                entries[path] = previous.files[original].bytes;
                relocated.set(original,path);
                if (previous.data.sources?.[original]) data.sources = {...data.sources,[path]:previous.data.sources[original]};
            }
            data.clubs[id] = relocated.get(original);
        }
        entries['graphicsmap.json'] = JSON.stringify(data);
        const merged = await inspect(PackageZip.createStored(entries),'graphics');
        merged.archiveName = item.archiveName;
        return merged;
    }

    async function install(file, expected) {
        requireValue(!busy, 'Ein Paket wird bereits verarbeitet.');
        busy = true;
        try {
            requireValue(await init(), 'Lokaler Paketspeicher ist nicht verfügbar.');
            let item = await inspect(file, expected);
            if (item.key === 'graphics') item = await keepMissingCrests(item, records.get('graphics'));
            const storage = await navigator.storage?.estimate?.().catch(()=>null);
            const required = item.size + Object.values(item.files).reduce((sum,media)=>sum+media.bytes.byteLength,0);
            requireValue(!storage?.quota || storage.quota-storage.usage>=required, 'Zu wenig Browserspeicher für dieses Paket.');
            await transaction(store=>store.put(item));
            clearUrls(item.key);
            records.set(item.key,item);
            if (item.key==='sound' && typeof PackageAudio !== 'undefined') PackageAudio.resetPackage();
            return item;
        } catch (e) {
            throw Error(e.name==='QuotaExceededError' ? 'Zu wenig Browserspeicher. Das bisherige Paket bleibt erhalten.' : e.message);
        } finally { busy = false; }
    }

    async function remove(key) {
        requireValue(!busy, 'Ein Paket wird bereits verarbeitet.');
        busy = true;
        try {
            await transaction(store=>store.delete(key));
            records.delete(key);
            clearUrls(key);
            if (key==='sound' && typeof PackageAudio !== 'undefined') PackageAudio.resetPackage();
        } finally { busy = false; }
    }

    function url(key,path) {
        const blob=records.get(key)?.files[path];
        if (!blob) return '';
        const id=key+'|'+path;
        if (!urls.has(id)) urls.set(id,URL.createObjectURL(new Blob([blob.bytes],{type:blob.type})));
        return urls.get(id);
    }
    function image(group,id) {
        for (const key of ['graphics','graphics:legacy-crests']) {
            const map=records.get(key)?.data[group];
            if (map && Object.hasOwn(map,id)) return url(key,map[id]);
        }
        return '';
    }
    function download(blob,name) {
        const href=URL.createObjectURL(blob);
        const a=document.createElement('a');
        a.href=href;
        a.download=name;
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(()=>URL.revokeObjectURL(href),30000);
    }
    return { init, install, remove, inspect, image, url, download, types, migrateLegacyCrests,
        clubColors:id=>records.get('graphics')?.data.clubColors?.[id] || null,
        all:()=>[...records.values()], get:key=>records.get(key) };
})();

// fictional.js
const FICTIONAL_LEAGUES = [["at1","AT",1,12],["at2","AT",2,16],["be1","BE",1,18],["br1","BR",1,20],["br2","BR",2,20],["ch1","CH",1,12],["cz1","CZ",1,16],["bl1","DE",1,18],["bl2","DE",2,18],["de3","DE",3,20],["en1","EN",1,20],["en2","EN",2,24],["en3","EN",3,24],["es1","ES",1,20],["es2","ES",2,22],["es3a","ES",3,20],["es3b","ES",3,20],["fr1","FR",1,18],["fr2","FR",2,18],["gr1","GR",1,14],["it1","IT",1,20],["it2","IT",2,20],["it3a","IT",3,20],["it3b","IT",3,20],["it3c","IT",3,20],["nl1","NL",1,18],["nl2","NL",2,20],["no1","NO",1,16],["pt1","PT",1,18],["pt2","PT",2,18],["ru1","RU",1,16],["sa1","SA",1,18],["sk1","SK",1,12],["tr1","TR",1,18],["ua1","UA",1,16],["us1e","US",1,15],["us1w","US",1,15]];
const FICTIONAL_DB_ID = 'fcm-fictional-2026-27';
function buildFictionalDatabase() {
    const leagues={},clubs={},players=[];
    const starts=['Aver','Belor','Cevan','Daren','Elvar','Firun','Garen','Hovar','Ivel','Joran','Kael','Luvan','Meran','Nivar','Orlan','Pavel','Quiran','Ravel','Sorun','Tivar','Uvar','Valen','Wiran','Xeran','Yorin','Zavel'];
    const ends=['fels','hain','tal','ried','mark','heim','grund','furt','brück','au','stedt','moor','berg','wald','burg','quell','bach','steg','wacht','bühl'];
    const positions=['TW','TW','TW','LV','LV','RV','RV','IV','IV','IV','IV','DM','DM','ZM','ZM','OM','LM','RM','LA','RA','ST','ST','ST'];
    for (const [lid,country,tier,count] of FICTIONAL_LEAGUES) {
        leagues[lid]={id:lid,name:`${tier}. Liga ${COUNTRY_LABELS[country] || country}`,country,tier};
        for (let i=0;i<count;i++) {
            const id=`fiction-${lid}-${i+1}`;
            const town=starts[(i+tier*3)%starts.length]+ends[(i*3+tier)%ends.length];
            const name=`SV ${town} ${country}`;
            const strength=8.1-(tier-1)*.65-i*.068;
            const capacity=9500+Math.round(Math.max(0,strength-5)*10000);
            clubs[id]={id,name,leagueId:lid,budget:Math.round((strength-4)*4800000),stadium:{name:`Arena ${town}`,capacity}};
            positions.forEach((pos,j)=>{
                const index=players.length;
                const first=starts[(index*7+j)%starts.length]+['io','en','as','in'][index%4];
                const last=starts[(i+j*3)%starts.length]+ends[(index*7)%ends.length];
                const rating=Math.round((strength-(j%5)*.24)*10)/10;
                players.push({id:`${id}-${j+1}`,clubId:id,name:`${first} ${last}`,pos,nat:country,
                    age:18+(index*7)%17,rating,potential:Math.min(10,rating+.4+(j%4)*.2),
                    salary:Math.round((rating-3)*134000),contractUntil:2027+(j%4)});
            });
        }
    }
    return {leagues,clubs,players,updates:[],referenceData:{}};
}

// visual.js
function squadShirtNumbers(players) {
    const numbers = new Map(), used = new Set();
    for (const player of players) {
        const number = Number(player.shirtNumber ?? player.jerseyNumber ?? player.squadNumber);
        if (!Number.isInteger(number) || number < 1 || number > 99 || used.has(number)) continue;
        numbers.set(player.id, number);
        used.add(number);
    }
    let next = 1;
    for (const player of players) {
        if (numbers.has(player.id)) continue;
        while (used.has(next)) next++;
        if (next > 99) break;
        numbers.set(player.id, next++);
    }
    return numbers;
}
function kitPalette(club, { goalkeeper = false, away = false, rival = null } = {}) {
    const color = (value, fallback) => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value) ? value : fallback;
    const values = team => PackageStore.clubColors(team?.id) || team?.colors || {};
    const kit = values(club);
    const home = color(kit.primary ?? club?.primaryColor, '#2467AD');
    const trim = color(kit.secondary ?? club?.secondaryColor, '#E7EDF5');
    const luminance = hex => [1,3,5].map(i => {
        const channel = parseInt(hex.slice(i,i+2),16) / 255;
        return channel <= .04045 ? channel / 12.92 : ((channel+.055)/1.055)**2.4;
    }).reduce((sum, channel, i) => sum + channel * [.2126,.7152,.0722][i], 0);
    const contrast = (a,b) => (Math.max(a,b)+.05) / (Math.min(a,b)+.05);
    const opponent = luminance(color(values(rival).primary ?? rival?.primaryColor, '#2467AD'));
    const first = goalkeeper ? color(kit.goalkeeper,'#F9CA48') : (away ? color(kit.away,trim) : home);
    const primary = rival && contrast(luminance(first),opponent) < 1.65
        ? (opponent > .23 ? '#182336' : '#F4F6F8') : first;
    const light = luminance(primary);
    const number = contrast(light,1) >= contrast(light,0) ? '#FFFFFF' : '#000000';
    return {primary, trim:primary === trim || contrast(light,luminance(trim)) < 1.4 ? number : trim, number};
}

// engine.js
function flushPendingSaveOnHide() {
    if (document.visibilityState === 'hidden') PackageAudio.stopAll();
    if (hasPendingSave() && (!saveInFlight || saveInFlight.revision !== saveRevision)) saveGameNow();
}
function initGameWorld() {
    if (GameState.natCtx) natCtxExit();      // Sicherheitsnetz (alte Spielstände)
    // Bestehender Spielstand (schon Nachrichten/Spieltage): gilt als bereits begrüßt
    if (GameState.meta.welcomedClubId === undefined && ((GameState.inbox || []).length > 0 || (GameState.meta.tick || 0) > 0)) {
        GameState.meta.welcomedClubId = GameState.activeClubId;
    }
    ensurePlayerStatsInitialized();
    ensureFreeAgentsInitialized();
    ensureSalaryCalibration();
    ensureWorldInitialized();
    ensureYouthPool();
    advanceYouthLeague(GameState.meta.currentDate);
    getStatisticsSeason();
    ensureInternationalLeagues();
    ensureSponsorOffersInitialized();
    ensureClubStadiumInitialized();
    ensureValidSquadAssignment();
    ensureAllSchedulesInitialized();
    ensurePreseasonInitialized();
    ensureStaffOffersInitialized();
    ensureCompetitionsInitialized();
    ensureLifeInitialized();
    ensureTransferState();
    ensureAiListingsSeeded();
    ensureInterviewInitialized();
    ensureCoachInitialized();
    ensureTrainingInitialized();
    ensureCareerInitialized();
    ensureCareerSeasonExpectation();
    ensureIntlInitialized();
    ensureCaptain();
    ensureScouting(); ensureNlz(); ensureCredit(); setBoardBudgetForSeason(false);   // v1.35
    syncGameClock();
    // Willkommensnachricht nur beim ersten Start bei einem Verein (nicht bei jedem Neuladen der Seite)
    if (GameState.meta.welcomedClubId !== GameState.activeClubId) {
        GameState.meta.welcomedClubId = GameState.activeClubId;
        const club = GameState.clubs[GameState.activeClubId];
        addInbox('🤝', 'Willkommen beim Verein!', `Hallo ${GameState.meta.managerName}, der Vorstand von ${club ? club.name : 'deinem neuen Verein'} heißt dich herzlich willkommen! In der Saisonvorbereitung kannst du Testspiele (live im Ticker), mehrtägige Trainingslager und Events buchen, Sponsoren verhandeln (auch später in der Saison) und deinen Trainerstab (✍️ 🏠 MENÜ → VERTRÄGE → STAB) zusammenstellen. Viel Erfolg!`, 'board');
    }
    saveGame();
}
const PLAYER_DEFAULTS = {
    seasonApps: 0, seasonMinutes: 0, seasonGoals: 0, seasonCleanSheets: 0, cupGoals: 0,
    seasonYellows: 0, clubApps: 0, clubGoals: 0, motivation: 78, campDevBonus: 0,
    suspendedMatches: 0, suspensionReason: "", injuredMatches: 0, injuryReason: "",
    transferListed: false, askingMult: 1, freeSeasons: 0, lastMoveSeason: undefined,
    form: 0, gradeSum: 0, gradeCount: 0, pendingMove: false, aiListed: false,
    unhappyWeeks: 0, wantsOut: false
};
function compactPlayerTuple(player) {
    // Kompakte Pflichtfelder und Extras direkt schreiben. Das Tupelformat bleibt gleich.
    const tuple = SAVE_PLAYER_KEYS.map(key => key === 'motivation' && player.motivation === PLAYER_DEFAULTS.motivation ? null : player[key] ?? null);
    let extra;
    for (const key in player) {
        if (SAVE_PLAYER_KEY_SET.has(key)) continue;
        const value = player[key];
        if (Object.hasOwn(PLAYER_DEFAULTS,key) && value === PLAYER_DEFAULTS[key]) continue;
        if (key === 'birthday' && value === generateBirthday(player.id)) continue;
        if (key === 'nat' && value === natClubCountry(player)) continue;
        (extra ??= {})[key] = value;
    }
    if (extra) tuple.push(extra);
    return tuple;
}
function natSaveView() {
    const c = GameState.natCtx;
    if (!c) return GameState;
    const clubs = {};
    Object.keys(GameState.clubs).forEach(k => { if (!k.startsWith('NAT_')) clubs[k] = GameState.clubs[k]; });
    return { ...GameState, activeClubId: c.realClubId, tactics: c.realTactics, natCtx: null, clubs, players: GameState.players.filter(p => !p.virtual) };
}
function serializeGameState() {
    return encodeSaveState(natSaveView(), compactPlayerTuple);
}
let saveWarnedFull = false;
let saveTimer = null;
let saveDirty = false;
let saveRevision = 0;
let saveInFlight = null;
const SAVE_DEBOUNCE_MS = 600;
function saveGame() {
    if (activating) return;
    saveDirty = true;
    saveRevision++;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(saveGameNow, SAVE_DEBOUNCE_MS);
}
function hasPendingSave() {
    return Boolean(saveTimer) || saveDirty;
}
function saveGameNow() {
    if (saveTimer) {
        clearTimeout(saveTimer);
        saveTimer = null;
    }
    const id = sessionSlot;
    if (!id) return Promise.resolve(false);
    const revision = saveRevision;
    saveDirty = false;
    let p;
    try {
        p = saveSlotAtomic(id, serializeGameState(), natSaveView());
    } catch (e) {
        p = Promise.resolve(false);
    }
    const promise = p.then(ok => {
        if (!ok) {
            if (revision === saveRevision) saveDirty = true;
            setStatus("⚠️ Speichern fehlgeschlagen – bitte Datei-Backup erstellen!");
            if (!saveWarnedFull) {
                saveWarnedFull = true;
                alert("⚠️ Der Spielstand konnte nicht gespeichert werden (Speicher voll oder privater Modus)!\n\nTipp: Sofort ein Datei-Backup erstellen. Unter ⚙️ ADMIN kann die Datenbank zurückgesetzt und mit weniger Länderpaketen neu geladen werden.");
            }
        } else {
            saveWarnedFull = false;
        }
        return ok;
    });
    const flight = { revision, promise };
    saveInFlight = flight;
    promise.then(() => { if (saveInFlight === flight) saveInFlight = null; });
    return promise;
}
const BACKUP_REMINDER_EVERY = 5;
function needsBackupReminder() {
    return (GameState.meta.roundsSinceBackup || 0) >= BACKUP_REMINDER_EVERY;
}
function loadGame(saved) {
    PackageAudio.stopAll();
    if (!saved) {
        alert('Der ausgewählte Spielstand fehlt. Bitte wähle auf dem Startbildschirm einen anderen Spielstand oder importiere ein Backup.');
        return false;
    }
    try {
        const parsed = readSavedState(saved);
        GameState = { ...GameState, ...parsed };
        GameState.meta = { ...GameState.meta, ...(parsed.meta || {}) };
        GameState.meta.coreVersion = GAME_VERSION;
        GameState.meta.databaseId ||= 'legacy-2026-27';
        if (GameState.meta.managerName) GameState.meta.managerName = String(GameState.meta.managerName).replace(/[<>"'`&]/g, '');
        if (!GameState.meta.phase) {
            GameState.meta.phase = (GameState.meta.matchday && GameState.meta.matchday > 1) ? 'season' : 'preseason';
        }
        if (!GameState.meta.preseasonWeek) GameState.meta.preseasonWeek = 1;
        GameState.schedule = parsed.schedule || {};
        GameState.preseason = parsed.preseason || null;
        GameState.lastMatchReport = parsed.lastMatchReport || null;
        GameState.lastSeasonDevelopmentReport = parsed.lastSeasonDevelopmentReport || null;
        GameState.tactics = { formation: "4-4-2", mentality: "normal", aggression: "normal", lineup: [], bench: [], ...(parsed.tactics || {}) };
        GameState.youthAcademy = { clubId: null, players: [], ...(parsed.youthAcademy || {}) };
        GameState.sponsors = { clubId: null, main: null, boards: null, kit: null, offersMain: [], offersBoards: [], offersKit: [], ...(parsed.sponsors || {}) };
        GameState.stadiumProject = parsed.stadiumProject || null;
        GameState.inbox = Array.isArray(parsed.inbox) ? parsed.inbox : [];
        GameState.catchUps = Array.isArray(parsed.catchUps) ? parsed.catchUps : [];
        GameState.staff = parsed.staff || {};
        GameState.staffOffers = Array.isArray(parsed.staffOffers) ? parsed.staffOffers : [];
        GameState.negoBlocks = parsed.negoBlocks || {};
        GameState.winterBreak = parsed.winterBreak || null;
        GameState.lastBreakReport = parsed.lastBreakReport || null;
        GameState.cups = parsed.cups || null;
        GameState.prevStandings = parsed.prevStandings || {};
        GameState.cupHistory = parsed.cupHistory || {};
        GameState.finance = parsed.finance || null;
        GameState.matchReports = Array.isArray(parsed.matchReports) ? parsed.matchReports : [];
        GameState.transferOffers = Array.isArray(parsed.transferOffers) ? parsed.transferOffers : [];
        GameState.transferNews = Array.isArray(parsed.transferNews) ? parsed.transferNews : [];
        GameState.pendingTransfers = Array.isArray(parsed.pendingTransfers) ? parsed.pendingTransfers : [];
        GameState.board = parsed.board || null;
        GameState.press = parsed.press || null;
        GameState.interviews = parsed.interviews || null;
        GameState.coach = parsed.coach || null;
        setStatus("Spielstand geladen.");
    } catch (e) {
        console.error("Fehler beim Laden:", e);
        alert('⚠️ Spielstand konnte nicht geladen werden. Die gespeicherten Daten bleiben erhalten.');
        return false;
    }
}
function computeDefaultTalent(player) {
    const age = player.age || 25;
    const r = player.rating || 6.5;
    if (player.isYouthProduct) return 5;
    if (age <= 20) return r >= 7.2 ? 5 : 4;
    if (age <= 23) return r >= 7.5 ? 5 : (r >= 6.4 ? 4 : 3);
    if (age <= 27) return r >= 8.0 ? 4 : 3;
    if (age <= 31) return 2;
    return 1;
}
function ensurePlayerStatsInitialized() {
    GameState.players.forEach(p => {
        if (typeof p.seasonApps !== 'number') p.seasonApps = 0;
        if (typeof p.seasonMinutes !== 'number') p.seasonMinutes = 0;
        if (typeof p.seasonGoals !== 'number') p.seasonGoals = 0;
        if (typeof p.seasonCleanSheets !== 'number') p.seasonCleanSheets = 0;
        if (typeof p.cupGoals !== 'number') p.cupGoals = 0;
        if (typeof p.motivation !== 'number') p.motivation = 78;
        if (typeof p.talent !== 'number') p.talent = computeDefaultTalent(p);
        if (typeof p.campDevBonus !== 'number') p.campDevBonus = 0;
        if (typeof p.suspendedMatches !== 'number') p.suspendedMatches = 0;
        if (typeof p.suspensionReason !== 'string') p.suspensionReason = "";
        if (typeof p.injuredMatches !== 'number') p.injuredMatches = 0;
        if (typeof p.injuryReason !== 'string') p.injuryReason = "";
        if (typeof p.seasonYellows !== 'number') p.seasonYellows = 0;
        if (typeof p.clubApps !== 'number') p.clubApps = 0;
        if (typeof p.clubGoals !== 'number') p.clubGoals = 0;
        if (typeof p.transferListed !== 'boolean') p.transferListed = false;
        if (typeof p.askingMult !== 'number') p.askingMult = 1;
    });
}
function adjustPlayerMotivation(player, delta) {
    if (!player) return;
    const base = (typeof player.motF === 'number' && Math.round(player.motF) === player.motivation)
        ? player.motF
        : (typeof player.motivation === 'number' ? player.motivation : 78);
    const next = Math.max(25, Math.min(100, base + delta));
    player.motF = parseFloat(next.toFixed(2));
    player.motivation = Math.round(next);
}

// world.js
const WEEKDAYS_DE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
function pad2(n) { return String(n).padStart(2, '0'); }
function toISODate(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
function fromISODate(s) {
    if (!s || typeof s !== 'string') return new Date(2026, 6, 6);
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
}
function addDaysDate(d, n) { const r = new Date(d.getTime()); r.setDate(r.getDate() + n); return r; }
function formatGameDate(iso, long = false) {
    const d = fromISODate(iso);
    const wd = WEEKDAYS_DE[d.getDay()];
    if (long) return `${wd}, ${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}`;
    return `${wd} ${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${String(d.getFullYear()).slice(-2)}`;
}
function getIsoWeek(d) {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return Math.ceil(((t - y0) / 86400000 + 1) / 7);
}
function getSeasonStartYear() {
    return parseInt(String(GameState.meta.season || "2026/27").split('/')[0], 10) || 2026;
}
function getPreseasonStartDate() {
    let d = new Date(getSeasonStartYear(), 6, 6);
    while (d.getDay() !== 1) d = addDaysDate(d, 1);
    return d;
}
function getPreseasonWeekDate(week) {
    return toISODate(addDaysDate(getPreseasonStartDate(), 7 * ((week || 1) - 1)));
}
function getLeagueCountry(leagueId) {
    return (GameState.leagues[leagueId] && GameState.leagues[leagueId].country) || "DE";
}
function getWinterBreakWeeks(leagueId) {
    const c = getLeagueCountry(leagueId);
    return Object.prototype.hasOwnProperty.call(WINTER_BREAK_WEEKS, c) ? WINTER_BREAK_WEEKS[c] : 2;
}
function getFirstHalfLastMatchday(leagueId) {
    return Math.ceil(getLeagueTotalMatchdays(leagueId) / 2);
}
function getUserLeagueId() {
    const club = GameState.clubs[GameState.activeClubId];
    return club ? club.leagueId : Object.keys(GameState.leagues)[0];
}
function ensureScheduleDates(leagueId) {
    const sched = GameState.schedule[leagueId];
    if (!sched || !Array.isArray(sched.matchdays) || sched.matchdays.length === 0) return;
    if (sched.matchdays.every(m => m.date) && sched.seasonLabel === GameState.meta.season) return;
    const total = sched.matchdays.length;
    const half = Math.ceil(total / 2);
    const wb = getWinterBreakWeeks(leagueId);
    const intlBreaks = total <= 34 ? [3, 7, 11] : [4, 8, 12];   // 3 Länderspielpausen im Herbst
    let d = addDaysDate(getPreseasonStartDate(), 33);
    while (d.getDay() !== 6) d = addDaysDate(d, 1);
    sched.matchdays.forEach((md, i) => {
        md.date = toISODate(d);
        d = addDaysDate(d, 7);
        if (i + 1 === half && wb > 0) d = addDaysDate(d, 7 * wb);
        if (intlBreaks.includes(i + 1)) d = addDaysDate(d, 7);
    });
    sched.seasonLabel = GameState.meta.season;
}
function getMatchdayDate(leagueId, md) {
    ensureLeagueSchedule(leagueId, false);
    ensureScheduleDates(leagueId);
    const sched = GameState.schedule[leagueId];
    if (!sched || !sched.matchdays.length) return getPreseasonWeekDate(4);
    const obj = sched.matchdays.find(m => m.matchday === md);
    if (obj && obj.date) return obj.date;
    const last = sched.matchdays[sched.matchdays.length - 1];
    return toISODate(addDaysDate(fromISODate(last.date), 7 * (md - last.matchday)));
}
function getSlotDate(slot, weekdayOffset = -3) {
    const lid = getUserLeagueId();
    const total = getLeagueTotalMatchdays(lid);
    if (slot <= total) return toISODate(addDaysDate(fromISODate(getMatchdayDate(lid, slot)), weekdayOffset));
    const last = fromISODate(getMatchdayDate(lid, total));
    return toISODate(addDaysDate(last, 7 * (slot - total) + weekdayOffset));
}
function isBlockedSlot(slot) {
    const lid = getUserLeagueId();
    const half = getFirstHalfLastMatchday(lid);
    return slot <= 1 || (getWinterBreakWeeks(lid) > 0 && slot === half + 1);
}
function getWinterWeekDate(week) {
    const wb = GameState.winterBreak;
    if (!wb) return getPreseasonWeekDate(1);
    return toISODate(addDaysDate(fromISODate(wb.startISO), 7 * ((week || 1) - 1)));
}
function getCurrentGameDate() {
    const club = GameState.clubs[GameState.activeClubId];
    const ph = GameState.meta.phase;
    if (ph === 'preseason') return getPreseasonWeekDate(GameState.meta.preseasonWeek || 1);
    if (ph === 'winter' && GameState.winterBreak) return getWinterWeekDate(GameState.winterBreak.currentWeek || 1);
    if (!club) return getPreseasonWeekDate(1);
    const ev = getNextUserEvent();
    if (ev && ev.type !== 'league') return ev.date;
    const lid = club.leagueId;
    const total = getLeagueTotalMatchdays(lid);
    const md = GameState.meta.matchday;
    if (md <= total) return getMatchdayDate(lid, md);
    const pending = getPendingEvents();
    if (pending.length > 0) return pending[0].date;
    return toISODate(addDaysDate(fromISODate(getMatchdayDate(lid, total)), 2));
}
function syncGameClock() {
    const newISO = getCurrentGameDate();
    const oldISO = GameState.meta.currentDate;
    if (oldISO && newISO > oldISO) processBirthdays(oldISO, newISO);
    if (oldISO && newISO > oldISO) intlPrepare(newISO);      // Kader für Länderspiele berufen
    if (oldISO && newISO > oldISO) processTrainingDays(oldISO, newISO);
    if (oldISO && newISO > oldISO) finalizeDueCamps(newISO);
    if (oldISO && newISO > oldISO) recoverAiFitness(oldISO, newISO);     // v1.31: Erholung der KI-Spieler
    if (oldISO && newISO > oldISO) processFinanceHealth(newISO);          // v1.31: Finanzlage prüfen (Transfersperre)          // v1.30: beendete Trainingslager auswerten
    if (oldISO && newISO > oldISO) processStaffApplicants(oldISO, newISO);   // v1.30: neue Bewerber für freie Stellen
    if (oldISO && newISO > oldISO) processSponsorMarket(oldISO, newISO);     // v1.30: Sponsorenangebote laufen ab / neue kommen
    if (oldISO && newISO > oldISO) processAcademyDaily(oldISO, newISO);      // v1.35: Scouting, NLZ, Kredit, Budgetvorgabe
    if (!oldISO || newISO > oldISO) {
        GameState.meta.currentDate = newISO;
        onTransferClockAdvance(oldISO, newISO);
        processStadiumProject();
    }
    if (oldISO && newISO > oldISO) intlProcess(newISO);      // Länderspiele austragen
    // v1.22: taggenaue Termine ausführen und den Wochenablauf für die Tagesansicht vorbereiten
    if (oldISO && newISO > oldISO) {
        processAgenda(oldISO, newISO);
        try { pendingDayRun = buildDayRun(oldISO, newISO); } catch (e) { pendingDayRun = null; }
    }
}
function generateBirthday(id) {
    let h = 0;
    for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return `${pad2(1 + (h % 12))}-${pad2(1 + ((h >>> 5) % 28))}`;
}
function processBirthdays(oldISO, newISO) {
    const o = fromISODate(oldISO);
    const n = fromISODate(newISO);
    GameState.players.forEach(p => {
        if (!p.birthday) p.birthday = generateBirthday(p.id);
        const [mm, dd] = p.birthday.split('-').map(Number);
        for (let y = o.getFullYear(); y <= n.getFullYear(); y++) {
            const bd = new Date(y, mm - 1, dd);
            if (bd > o && bd <= n) {
                p.age = (p.age || 25) + 1;
                if (p.clubId === GameState.activeClubId) {
                    adjustPlayerMotivation(p, 3);
                    addInbox('🎂', `Geburtstag: ${p.name} wird ${p.age}`,
                        buildBirthdayText(p, formatGameDate(toISODate(bd), true)),
                        'birthday', toISODate(bd));
                }
            }
        }
    });
}
const INBOX_LIMIT = 150;
function isInboxImportant(m) {
    if (m.action && m.action.type !== 'newspaper') return true;
    return /^(Angebot für|Anfrage für|Wechselwunsch|Ultimatum|Entlassung|Krisengespräch)/i.test(m.title || '') || (m.cat === 'coach');
}
const INBOX_DIGESTS = [
    { key: 'tr', icon: '📰', cat: 'transfer', title: 'Transfer-Ticker der Woche', test: (icon, title, cat) => cat === 'transfer' && (icon === '📰' || /^Transferliste: /.test(title || '')), setting: 'transferNews' },
    { key: 'wd', icon: '⌛', cat: 'transfer', title: 'Zurückgezogene Angebote', test: (icon, title, cat) => cat === 'transfer' && /^Angebot zurückgezogen/.test(title || '') },
    { key: 'bd', icon: '🎂', cat: 'birthday', title: 'Geburtstage der Woche', test: (icon, title, cat) => cat === 'birthday' }
];
function appendInbox(icon, title, text, cat = 'info', dateISO = null, action = null) {
    if (!Array.isArray(GameState.inbox)) GameState.inbox = [];
    const date = dateISO || GameState.meta.currentDate || getCurrentGameDate();
    const dg = !action && INBOX_DIGESTS.find(d => d.test(icon, title, cat));
    if (dg) {
        if (dg.setting && typeof getSetting === 'function' && getSetting(dg.setting) === false) return;
        const wk = `${dg.key}:${fromISODate(date).getFullYear()}-${getIsoWeek(fromISODate(date))}`;
        const digest = GameState.inbox.find(m => m.digest === wk);
        const block = `▸ ${title}\n${String(text || '').trim()}`;
        if (digest) {
            digest.text = `${digest.text}\n\n${block}`;
            digest.count = (digest.count || 1) + 1;
            digest.title = `${dg.title} (${digest.count} Meldungen)`;
            if (digest.read) { digest.read = false; GameState.inbox = [digest, ...GameState.inbox.filter(m => m !== digest)]; }
            return;
        }
        GameState.inbox.unshift({ id: `msg_${Date.now()}_${Math.floor(Math.random() * 1e6)}`, date, icon: dg.icon, title: dg.key === 'bd' ? title : `${dg.title} (1 Meldung)`, text: block, cat: dg.cat, digest: wk, count: 1, action: null, read: false });
        pruneInbox();
        return;
    }
    GameState.inbox.unshift({
        id: `msg_${Date.now()}_${Math.floor(Math.random() * 1e6)}`,
        date,
        icon, title, text, cat,
        action,
        read: false
    });
    pruneInbox();
}
function addInbox(...args){const result=appendInbox(...args); if(!activating)queueMicrotask(()=>window.dispatchEvent(new Event("fcm-inbox"))); return result;}
function pruneInbox() {
    const inbox = GameState.inbox;
    if (inbox.length <= INBOX_LIMIT) return;
    const drop = (pred) => {
        for (let i = inbox.length - 1; i >= 0 && inbox.length > INBOX_LIMIT; i--) if (pred(inbox[i])) inbox.splice(i, 1);
    };
    drop(m => m.read && !isInboxImportant(m));
    drop(m => m.read);
    drop(m => !isInboxImportant(m) && ['birthday', 'training', 'private', 'newspaper'].includes(m.cat));
    drop(m => !isInboxImportant(m));
    if (inbox.length > INBOX_LIMIT + 30) inbox.length = INBOX_LIMIT + 30;
}
function getUnreadInboxCount() {
    return (GameState.inbox || []).filter(m => !m.read).length;
}
function ensureWorldInitialized() {
    if (!Array.isArray(GameState.inbox)) GameState.inbox = [];
    if (!Array.isArray(GameState.catchUps)) GameState.catchUps = [];
    if (!GameState.staff || typeof GameState.staff !== 'object') GameState.staff = {};
    if (!Array.isArray(GameState.staffOffers)) GameState.staffOffers = [];
    if (!GameState.negoBlocks || typeof GameState.negoBlocks !== 'object') GameState.negoBlocks = {};
    if (!GameState.prevStandings) GameState.prevStandings = {};
    if (!GameState.cupHistory) GameState.cupHistory = {};
    if (!Array.isArray(GameState.matchReports)) GameState.matchReports = [];
    if (!Array.isArray(GameState.transferOffers)) GameState.transferOffers = [];
    if (typeof GameState.meta.tick !== 'number') GameState.meta.tick = 0;
    if (GameState.meta.weatherSeason !== GameState.meta.season) {
        GameState.meta.harshWinter = Math.random() < 0.2;
        GameState.meta.weatherSeason = GameState.meta.season;
    }
    GameState.players.forEach(p => {
        if (!p.birthday) p.birthday = generateBirthday(p.id);
        if (typeof p.injuredMatches !== 'number') p.injuredMatches = 0;
    });
    // Alte Nachholspiele (v1.3) auf Slot-Logik umstellen
    GameState.catchUps.forEach(cu => {
        if (typeof cu.slot !== 'number') cu.slot = cu.dueMd || 1;
    });
    ensureFinanceLedger();
    ensureSquadsPlayable();
}
function ensureSquadsPlayable() {
    return withClubIndex(fillPlayableSquads);
}
function fillPlayableSquads() {
    const seasonEnd = getCurrentSeasonEndYear();
    let userFilled = 0;
    Object.values(GameState.clubs).forEach(club => {
        let sq = getClubPlayers(club.id);
        const isUser = club.id === GameState.activeClubId;
        if (isUser && sq.length >= 11) return;
        if (!isUser && !sq.some(p => p.pos === 'TW')) {
            const avg = getClubAverageRating(club.id);
            if (sq.length >= MAX_SQUAD_SIZE) {
                const surplus = [...sq].filter(p => !p.loanFrom && !p.pendingMove).sort((a,b) => a.rating - b.rating)[0];
                if (surplus) movePlayerToClub(surplus, 'free');
            }
            // Wenn kein sicherer Abgang möglich ist, hat Spielbarkeit Vorrang.
            appendIndexedPlayer(createGeneratedPlayer(club.id, 'TW', avg, seasonEnd));
            sq = getClubPlayers(club.id);
        }
        if (!isUser && sq.length >= 16) return;
        const avg = getClubAverageRating(club.id);
        computeSquadNeeds(sq).forEach(pos => {
            appendIndexedPlayer(createGeneratedPlayer(club.id, pos, avg, seasonEnd));
            if (isUser) userFilled++;
        });
    });
    if (userFilled > 0) {
        addInbox('📋', 'Kader aufgefüllt', `Dein Kader war zu klein für den Spielbetrieb. ${userFilled} Spieler aus der zweiten Mannschaft wurden in den Profikader übernommen.`, 'squad');
    }
}
function getClubAverageRating(clubId) {
    const sq = [...getClubPlayers(clubId)].sort((a, b) => b.rating - a.rating).slice(0, 15);
    if (sq.length === 0) {
        const lg = GameState.leagues[GameState.clubs[clubId]?.leagueId];
        return lg && (lg.tier || 1) > 1 ? 6.0 : 6.8;
    }
    return sq.reduce((s, p) => s + p.rating, 0) / sq.length;
}
function isUserCatchUp(cu) {
    return cu.homeId === GameState.activeClubId || cu.awayId === GameState.activeClubId;
}
function removePlayerFromMatchSquad(playerId) {
    let wasInLineup = false;
    GameState.tactics.lineup = GameState.tactics.lineup.map(id => {
        if (id === playerId) { wasInLineup = true; return null; }
        return id;
    });
    GameState.tactics.bench = GameState.tactics.bench.map(id => (id === playerId ? null : id));
    return wasInLineup;
}
let generatedPlayerCounter = 0;
function createGeneratedPlayer(clubId, pos, avgRating, seasonEnd, isYouth = false) {
    const country = clubId && GameState.clubs[clubId] ? getLeagueCountry(GameState.clubs[clubId].leagueId) : 'DE';
    const age = isYouth ? 17 + Math.floor(Math.random() * 3) : 18 + Math.floor(Math.random() * 13);
    const aiClub = Boolean(GameState.clubs[clubId]) && clubId !== GameState.activeClubId;
    const youthPenalty = isYouth ? (aiClub ? 0.92 : 1.1) : (age <= 21 ? 0.4 : 0);
    const rating = parseFloat(Math.max(3.5, Math.min(9.0, avgRating - (aiClub ? 0.58 : 0.7) + Math.random() * 1.0 - youthPenalty)).toFixed(1));
    const id = `gen_${Date.now().toString(36)}_${(generatedPlayerCounter++).toString(36)}_${Math.floor(Math.random() * 1e4)}`;
    const p = {
        id, clubId, pos,
        name: randomPlayerName(country),
        nat: country,
        age, rating,
        salary: 0,
        contractUntil: seasonEnd + 1 + Math.floor(Math.random() * 3),
        seasonApps: 0, seasonMinutes: 0, seasonGoals: 0, seasonCleanSheets: 0,
        motivation: 78, campDevBonus: 0, suspendedMatches: 0, suspensionReason: "",
        injuredMatches: 0, injuryReason: ""
    };
    p.salary = calculateExpectedSalary(p);
    p.talent = isYouth ? 4 + (Math.random() < 0.35 ? 1 : 0) : computeDefaultTalent(p);
    if (isYouth) {
        p.isRegen = true;
        p.clubSince = GameState.meta.season;
    }
    p.birthday = generateBirthday(id);
    return p;
}
function computeSquadNeeds(sq) {
    const groups = { TW: ['TW'], DEF: ['LV', 'IV', 'RV'], MID: ['DM', 'ZM', 'LM', 'RM', 'OM'], FWD: ['LA', 'RA', 'ST'] };
    const targets = { TW: 2, DEF: 7, MID: 7, FWD: 4 };
    const fillPos = { TW: ['TW'], DEF: ['IV', 'LV', 'RV', 'IV'], MID: ['ZM', 'DM', 'LM', 'RM', 'OM'], FWD: ['ST', 'LA', 'RA'] };
    const needs = [];
    let total = sq.length;
    Object.keys(targets).forEach(g => {
        let have = sq.filter(p => groups[g].includes(p.pos)).length;
        let i = 0;
        while (have < targets[g] && total < MAX_SQUAD_SIZE) {
            needs.push(fillPos[g][i % fillPos[g].length]);
            have++;
            total++;
            i++;
        }
    });
    return needs;
}
function aiCareerClubList(){
    return Object.values(GameState.clubs).filter(c=>!c.reserve&&GameState.leagues[c.leagueId]&&!String(c.id).startsWith('NAT_')).sort((a,b)=>String(a.id).localeCompare(String(b.id)));
}
function aiCareerClamp(v,min,max){return Math.max(min,Math.min(max,v));}
function aiCareerNewCoach(w,club,season){
    const id='ai-coach-'+(++w.serial);
    const seed=hashSeed32(id+':'+club.id+':'+season);
    const first=['Alex','Daniel','Marco','Robin','Sam','Chris','Nico','Martin','Luca','Thomas','Jan','André'];
    const last=['Berger','Keller','Winter','Meyer','Brandt','Voss','Weber','Stein','Fischer','Beck','König','Hofmann'];
    const keys=Object.keys(AI_COACH_STYLES);
    const coach={id,name:first[seed%first.length]+' '+last[Math.floor(seed/first.length)%last.length]+' ('+w.serial+')',
        country:getLeagueCountry(club.leagueId),style:keys[seed%keys.length],rep:45+seed%16,
        clubId:club.id,since:season,lastClub:null,history:[]};
    w.coaches[id]=coach;w.jobs[club.id]=id;
    return coach;
}
function ensureAiCoachWorld(){
    if(GameState.natCtx||!GameState.activeClubId)return null;
    const w=GameState.aiWorld||(GameState.aiWorld={serial:0,jobs:{},coaches:{},expect:{},season:null,news:[],lastReview:null});
    const clubs=aiCareerClubList(),ids=new Set(clubs.map(c=>c.id)),uid=GameState.activeClubId,season=GameState.meta.season;
    if(!w.reputation||typeof w.reputation!=='object')w.reputation={};
    const missingRep=clubs.filter(c=>!Number.isFinite(w.reputation[c.id]?.value));
    if(missingRep.length)withClubIndex(()=>{for(const c of missingRep)w.reputation[c.id]={value:clubReputationInitial(GameState.leagues[c.leagueId]?.tier||1,getClubTop11Strength(c.id)),history:[]};});
    for(const [cid,id] of Object.entries(w.jobs)){
        if(cid!==uid&&ids.has(cid)&&w.coaches[id]?.clubId===cid)continue;
        if(w.coaches[id]?.clubId===cid){w.coaches[id].clubId=null;w.coaches[id].lastClub=cid;}
        delete w.jobs[cid];
    }
    for(const club of clubs){
        if(club.id===uid||w.jobs[club.id])continue;
        aiCareerNewCoach(w,club,season);
    }
    if(w.season!==season||clubs.some(c=>!w.expect[c.id])){
        const groups={};
        for(const c of Object.values(GameState.clubs).filter(c=>GameState.leagues[c.leagueId]))(groups[c.leagueId]||(groups[c.leagueId]=[])).push(c);
        const snapshot=withClubIndex(()=>Object.fromEntries(Object.values(groups).flatMap(cs=>{
            const ordered=cs.map(c=>({id:c.id,rating:getClubTop11Strength(c.id)})).sort((a,b)=>b.rating-a.rating||String(a.id).localeCompare(String(b.id)));
            return ordered.map((c,i)=>[c.id,{rank:i+1,size:ordered.length}]);
        })));
        if(w.season!==season)w.expect=snapshot;
        else for(const [cid,x] of Object.entries(snapshot))if(!w.expect[cid])w.expect[cid]=x;
        w.season=season;
    }
    return w;
}
function getAiCareerCoach(cid){
    const w=GameState.aiWorld;
    const p=w?.coaches?.[w.jobs?.[cid]];
    return cid!==GameState.activeClubId&&p?.clubId===cid?p:null;
}
function clubReputationInitial(tier,rating){
    return Math.round(aiCareerClamp(50+(Number(rating)-6.5)*15-(Math.max(1,tier)-1)*8,20,85));
}
function getClubReputation(cid){
    const value=GameState.aiWorld?.reputation?.[cid]?.value;
    return Number.isFinite(value)?aiCareerClamp(value,15,95):50;
}

// cups.js
const NATIONAL_CUP_NAMES = {
    DE: "DFB-Pokal", EN: "FA Cup", ES: "Copa del Rey", IT: "Coppa Italia", FR: "Coupe de France",
    AT: "ÖFB-Cup", CH: "Schweizer Cup", NL: "KNVB-Beker", PT: "Taça de Portugal", BE: "Croky Cup",
    TR: "Türkiye Kupası", GR: "Griechischer Pokal", NO: "NM Cup", CZ: "MOL Cup", SK: "Slovnaft Cup", UA: "Ukrainischer Pokal", RU: "Russischer Pokal",
    BR: "Copa do Brasil", SA: "King's Cup", US: "U.S. Open Cup"
};
const COMP_META = {
    national: { short: "POKAL", icon: "🏆", weekday: -3 },
    cl:  { name: "Champions League", short: "CL", icon: "⭐", weekday: -4, lpRounds: 8 },
    el:  { name: "Europa League", short: "EL", icon: "🟠", weekday: -2, lpRounds: 8 },
    ecl: { name: "Conference League", short: "ECL", icon: "🟢", weekday: -2, lpRounds: 6 }
};
const EURO_ALLOCATION = {
    cl:  { EN: 4, ES: 4, IT: 4, DE: 4, FR: 3, NL: 2, PT: 2, BE: 1, AT: 1, CH: 1, TR: 1, SC: 1, _: 1 },
    el:  { EN: 1, ES: 1, IT: 1, DE: 1, FR: 1, NL: 1, PT: 1, BE: 1, AT: 1, CH: 1, TR: 1, SC: 1, _: 1 },
    ecl: { EN: 1, ES: 1, IT: 1, DE: 1, FR: 1, NL: 1, PT: 1, BE: 1, AT: 1, CH: 1, TR: 1, SC: 1, _: 1 }
};
const EURO_PRIZES = {
    cl:  { start: 18600000, win: 2100000, draw: 700000, po: 1000000, r16: 11000000, qf: 12500000, sf: 15000000, final: 18500000, winner: 6500000 },
    el:  { start: 4300000,  win: 450000,  draw: 150000, po: 300000,  r16: 1750000,  qf: 2500000,  sf: 2800000,  final: 4000000,  winner: 6000000 },
    ecl: { start: 3170000,  win: 400000,  draw: 133000, po: 200000,  r16: 800000,   qf: 1300000,  sf: 2500000,  final: 3500000,  winner: 3000000 }
};
const NATIONAL_CUP_PRIZES = [210000, 420000, 840000, 1680000, 3360000, 4320000];
const NATIONAL_CUP_WINNER_BONUS = 2000000;
const NATIONAL_ROUND_NAMES = ["1. Runde", "2. Runde", "Achtelfinale", "Viertelfinale", "Halbfinale", "Finale"];
const EURO_SLOT_FRACTIONS = [0.10, 0.17, 0.24, 0.31, 0.38, 0.44, 0.55, 0.59, 0.64, 0.68, 0.72, 0.76, 0.81, 0.85, 0.89, 0.93, 1.12];
const NATIONAL_SLOT_FRACTIONS = [0.03, 0.27, 0.46, 0.62, 0.83, 1.06];
const AMATEUR_TOWNS = {
    DE: [["SV", "FC", "TSV", "SpVgg", "VfB"], ["Ahlen", "Bocholt", "Lippstadt", "Straelen", "Pfullendorf", "Memmingen", "Schwaz", "Eichstätt", "Kaan-Marienborn", "Hennef", "Bremerhaven", "Zwickau", "Plauen", "Neugersdorf", "Freiberg", "Biberach"]],
    AT: [["SV", "FC", "ASK", "SC", "USV"], ["Wels", "Bregenz", "Leoben", "Kufstein", "Wörgl", "Gleisdorf", "Amstetten", "Kapfenberg", "Dornbirn", "Spittal", "Treibach", "Bruck", "Mattersburg", "Hohenems", "Kitzbühel", "Wolfurt", "Leobendorf", "Allerheiligen", "Gurten", "Saalfelden", "Seekirchen", "Lustenau", "Wals-Grünau", "Kalsdorf", "Deutschlandsberg", "Pinkafeld"]],
    CH: [["FC", "SC", "FC", "AC", "FC"], ["Biel", "Chiasso", "Bellinzona", "Wohlen", "Baden", "Kriens", "Solothurn", "Yverdon", "Nyon", "Echallens", "Münsingen", "Tuggen", "Uzwil", "Freienbach", "Muri", "Sursee", "Langenthal", "Buochs", "Delémont", "Meyrin", "Monthey", "La Chaux-de-Fonds", "Brühl", "Eschen/Mauren", "Rapperswil", "Wettswil"]],
    ES: [["CD", "UD", "CF", "Atlético", "SD"], ["Talavera", "Guadalajara", "Linares", "Lorca", "Ibiza", "Melilla", "Badajoz", "Ponferrada", "Lugo", "Arenteiro", "Sestao", "Barakaldo", "Tarazona", "Alcorcón", "Fuenlabrada", "Écija", "Algeciras", "Antequera", "Mérida", "Cartagena", "Ourense", "Ávila", "Zamora", "Ferrol", "Gimnàstic"]],
    IT: [["US", "AC", "SS", "ASD", "FC"], ["Trapani", "Siracusa", "Crotone", "Benevento", "Potenza", "Foggia", "Latina", "Rimini", "Ravenna", "Lucchese", "Alessandria", "Novara", "Pro Vercelli", "Lumezzane", "Trento", "Arzignano", "Triestina", "Pergolettese", "Giana Erminio", "Gubbio", "Pineto", "Sorrento", "Cavese", "Monopoli", "Picerno"]],
    EN: [["", "", "", "", ""], ["Stockport County", "Barnsley", "Bolton Wanderers", "Huddersfield Town", "Wigan Athletic", "Peterborough United", "Reading", "Lincoln City", "Exeter City", "Mansfield Town", "Northampton Town", "Rotherham United", "Burton Albion", "Cambridge United", "Bradford City", "Doncaster Rovers", "Port Vale", "Gillingham", "Crewe Alexandra", "Salford City", "Tranmere Rovers", "Walsall", "Swindon Town", "Grimsby Town", "AFC Wimbledon"]],
    FR: [["US", "FC", "AS", "SO", "Stade"], ["Orléans", "Valenciennes", "Concarneau", "Bourg-Péronnas", "Quevilly", "Villefranche", "Cholet", "Sochaux", "Nîmes", "Châteauroux", "Versailles", "Aubagne", "Avranches", "Caen", "Dijon", "Créteil", "Fleury", "Chambly", "Bourges", "Épinal", "Sedan", "Toulon", "Rouen", "Martigues", "Saint-Brieuc"]],
    PT: [["SC", "GD", "CD", "UD", "FC"], ["Covilhã", "Mafra", "Trofense", "Varzim", "Vilaverdense", "Sanjoanense", "Amarante", "Fafe", "Braga B", "Belenenses", "Caldas", "Anadia", "Alverca B", "Beira-Mar", "Oriental", "Lusitano", "Olhanense", "Real SC", "Pêro Pinheiro", "Câmara de Lobos", "Mirandela", "Montalegre", "Vianense", "Gondomar", "Lourosa B"]],
    NL: [["", "", "", "", ""], ["Den Bosch", "De Graafschap", "Roda JC", "VVV-Venlo", "Cambuur", "Willem II", "Dordrecht", "MVV Maastricht", "TOP Oss", "Helmond Sport", "Jong Ajax", "Jong PSV", "Vitesse", "ADO Den Haag", "Emmen", "Kozakken Boys", "Katwijk", "GVVV", "IJsselmeervogels", "De Treffers", "Hoek", "AFC Amsterdam", "Scheveningen", "Excelsior '31", "HHC Hardenberg"]],
    BE: [["", "", "", "", ""], ["Beerschot", "Lommel SK", "RWDM Brussels", "KAS Eupen", "Patro Eisden", "Lierse SK", "Francs Borains", "KMSK Deinze", "RFC Liège", "Seraing", "Virton", "Olympic Charleroi", "Knokke", "Tienen", "Lokeren-Temse", "Dessel Sport", "Hasselt", "Thes Sport", "Ninove", "Mandel United", "Hoogstraten", "Visé", "Rupel Boom", "Zelzate", "Tubize"]],
    TR: [["", "", "", "", ""], ["Bodrum FK", "Sakaryaspor", "Bandırmaspor", "Erzurumspor", "Ankaragücü", "Adana Demirspor", "Hatayspor", "Sivasspor", "Pendikspor", "Manisa FK", "Iğdır FK", "Ümraniyespor", "Esenler Erokspor", "Amedspor", "Boluspor", "Çorum FK", "Keçiörengücü", "Şanlıurfaspor", "Bursaspor", "Altay", "Sarıyer", "Karşıyaka", "Denizlispor", "Tuzlaspor", "Eskişehirspor"]],
    GR: [["", "", "", "", ""], ["Iraklis", "Kalamata", "Ionikos", "Niki Volos", "Chania", "Kavala", "Panachaiki", "Egaleo", "Marko", "Ilioupoli", "Athens Kallithea", "Apollon Smyrnis", "PAS Giannina", "Lamia", "Makedonikos", "Kampaniakos", "Anagennisi Karditsa", "Proodeftiki", "Diagoras", "Asteras Tripolis B", "Olympiacos B", "PAOK B", "Rodos", "Trikala", "Veria"]],
    NO: [["", "", "", "", ""], ["Lillestrøm", "Odd", "Aalesund", "Start", "Stabæk", "Mjøndalen", "Sogndal", "Ranheim", "Raufoss", "Kongsvinger", "Egersund", "Moss", "Åsane", "Lyn", "Hødd", "Skeid", "Jerv", "Levanger", "Arendal", "Strømmen", "Brattvåg", "Tromsdalen", "Fløy", "Grorud", "Notodden"]],
    CZ: [["", "", "", "", ""], ["Zbrojovka Brno", "Vlašim", "Táborsko", "Příbram", "Líšeň", "Chrudim", "Prostějov", "Jihlava", "Sparta Prag B", "Viktoria Žižkov", "Varnsdorf", "Opava", "Kroměříž", "Ústí nad Labem", "Dukla Prag B", "Hlučín", "Třinec", "Velké Meziříčí", "Domažlice", "Slavia Prag B", "Sokolov", "Písek", "Zápy", "Přepeře", "Hodonín"]],
    SK: [["", "", "", "", ""], ["Dubnica", "Banská Bystrica", "Petržalka", "Pohronie", "Nitra", "Púchov", "Šamorín", "Senica", "Zlaté Moravce", "Liptovský Mikuláš", "Považská Bystrica", "Spišská Nová Ves", "Humenné", "Lamač", "Rimavská Sobota", "Trebišov", "Bardejov", "Stará Ľubovňa", "Námestovo", "Žiar nad Hronom", "Malženice", "Slovan Bratislava B", "Žilina B", "Prešov B", "Vranov"]],
    UA: [["", "", "", "", ""], ["Chornomorets Odesa", "Inhulets", "Metalurh Zaporizhzhia", "Prykarpattia", "Bukovyna", "Livyi Bereh", "Podillia", "Viktoriya Sumy", "Nyva Ternopil", "Mynai", "Kremin", "Ahrobiznes", "Dinaz Vyshhorod", "Feniks-Mariupol", "Chernihiv", "Lisne", "Probiy", "Uzhhorod", "Hirnyk-Sport", "Dnipro", "Skala Stryi", "Volyn Lutsk", "Kulykiv", "Nyva Vinnytsia", "Vorskla Poltava"]],
    RU: [["", "", "", "", ""], ["Torpedo Moskau", "Rotor Wolgograd", "Fakel Woronesch", "Ural Jekaterinburg", "Tschernomorez Noworossijsk", "KAMAZ", "Arsenal Tula", "Sokol Saratow", "Schinnik Jaroslawl", "SKA-Chabarowsk", "Jenissei Krasnojarsk", "Tjumen", "Neftechimik", "Alanija", "Rodina Moskau", "Kuban", "Tekstilschtschik", "Wolga Uljanowsk", "Leningradez", "Weles", "Saljut Belgorod", "Spartak Kostroma", "Metallurg Lipezk", "Dynamo Barnaul", "Irtysch Omsk"]]
};
function generateAmateurNames(country, count, exclude) {
    const def = AMATEUR_TOWNS[country];
    const out = [];
    if (!def) return out;
    const [prefixes, towns] = def;
    shuffleArr(towns).forEach((t, i) => {
        if (out.length >= count) return;
        const p = prefixes[i % prefixes.length];
        const name = p ? `${p} ${t}` : t;
        if (!exclude.has(name.toLowerCase())) out.push(name);
    });
    return out;
}
const FOREIGN_SURNAMES = ["García", "Rossi", "Silva", "Dubois", "Novak", "Jansen", "Nielsen", "Kovač", "Popescu", "Yılmaz", "Smith", "O'Brien", "Fernandes",
    "Moreau", "Ricci", "Kowalski", "Horvat", "Petrović", "Andersson", "Martínez", "Bianchi", "Lefebvre", "De Jong", "Costa", "Hansen", "Papadopoulos", "Ivanov", "Murray"];
function getExtClub(id) {
    return (GameState.cups && GameState.cups.extClubs && GameState.cups.extClubs[id])
        || (GameState.friendlyExt && GameState.friendlyExt[id])          // v1.30: Testspiel-Gegner außerhalb der Datenbank
        || null;
}
function isExtClub(id) {
    return Boolean(getExtClub(id));
}
function getAnyClubName(id) {
    return GameState.clubs[id]?.name || getExtClub(id)?.name || id;
}
function getClubCountry(id) {
    const ext = getExtClub(id);
    if (ext) return ext.country;
    return getLeagueCountry(GameState.clubs[id]?.leagueId);
}
function getClubTier(id) {
    const ext = getExtClub(id);
    if (ext) return ext.tier || 5;
    return GameState.leagues[GameState.clubs[id]?.leagueId]?.tier || 1;
}
function getClubTop11Strength(id) {
    const ext = getExtClub(id);
    if (ext) return ext.strength;
    const sq = [...getClubPlayers(id)].sort((a, b) => b.rating - a.rating).slice(0, 11);
    return sq.length ? sq.reduce((s, p) => s + p.rating, 0) / sq.length : 6.0;
}
function slugify(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').slice(0, 30);
}
function shuffleArr(a) {
    const r = [...a];
    for (let i = r.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
}
function randomForeignScorerName() {
    return FOREIGN_SURNAMES[Math.floor(Math.random() * FOREIGN_SURNAMES.length)];
}
function ensureCompetitionsInitialized() {
    if (GameState.cups && GameState.cups.season === GameState.meta.season) {
        rebalanceEuroVenues();
        return;
    }
    setupSeasonCompetitions();
    // Spielstand aus älterer Version mitten in der Saison: bereits vergangene Runden still nachsimulieren
    if (GameState.meta.phase !== 'preseason' && GameState.cups) {
        let guard = 0;
        let simulated = 0;
        while (guard++ < 200) {
            const ev = getPendingEvents().find(x => x.type === 'cup' && x.slot < GameState.meta.matchday);
            if (!ev) break;
            const comp = GameState.cups.comps[ev.compId];
            comp.rounds[ev.roundIdx].matches.forEach(m => { if (!m.played) simulateCupMatchSilently(comp, ev.roundIdx, m); });
            completeCupRoundIfDone(comp, ev.roundIdx);
            simulated++;
        }
        if (simulated > 0) {
            addInbox('🏆', 'Pokal & Europapokal eingeführt', `Mit dem Update gibt es jetzt den nationalen Pokal und den Europapokal. Die bereits vergangenen ${simulated} Runden dieser Saison wurden automatisch ausgetragen – den aktuellen Stand findest du unter 🏆 POKAL.`, 'cup');
        }
    }
}
function getLeagueRanking(leagueId) {
    const prev = GameState.prevStandings && GameState.prevStandings[leagueId];
    const current = Object.values(GameState.clubs).filter(c => c.leagueId === leagueId).map(c => c.id);
    if (Array.isArray(prev) && prev.length > 0) {
        const ranked = prev.filter(id => current.includes(id));
        const rest = current.filter(id => !ranked.includes(id)).sort((a, b) => getClubTop11Strength(b) - getClubTop11Strength(a));
        return [...ranked, ...rest];
    }
    return current.sort((a, b) => getClubTop11Strength(b) - getClubTop11Strength(a));
}
function allocateCupSlots() {
    const lid = getUserLeagueId();
    const T = getLeagueTotalMatchdays(lid);
    const used = new Set();
    const toSlot = (f) => Math.max(2, Math.round(2 + f * (T - 2)));
    const alloc = (f, minSlot) => {
        let s = Math.max(minSlot, toSlot(f));
        while (used.has(s) || isBlockedSlot(s)) s++;
        used.add(s);
        return s;
    };
    const euro = [];
    let prev = 1;
    EURO_SLOT_FRACTIONS.forEach(f => { prev = alloc(f, prev + 1); euro.push(prev); });
    const nat = [];
    prev = 1;
    NATIONAL_SLOT_FRACTIONS.forEach(f => { prev = alloc(f, prev + 1); nat.push(prev); });
    return { euro, nat };
}
function createExtClub(name, country, strength, tier) {
    let id = 'x_' + slugify(name);
    while (GameState.cups.extClubs[id] || GameState.clubs[id]) id += '_';
    GameState.cups.extClubs[id] = { id, name, country, strength: parseFloat(strength.toFixed(1)), tier, ext: true };
    return id;
}
function setupDomesticCup(userCountry, slots, dbNames) {
    // ---------- 1. Nationaler Pokal (Land des eigenen Vereins) ----------
    // v1.26: Zweite Mannschaften (club.reserve) dürfen nicht im Landespokal antreten
    const natClubs = Object.values(GameState.clubs)
        .filter(c => getLeagueCountry(c.leagueId) === userCountry && !c.reserve)
        .sort((a, b) => getClubTier(a.id) - getClubTier(b.id) || getClubTop11Strength(b.id) - getClubTop11Strength(a.id))
        .slice(0, 64)
        .map(c => c.id);
    const amateurNames = shuffleArr((GameState.referenceData?.AMATEUR_CLUBS?.[userCountry] || []).filter(n => !dbNames.has(n.toLowerCase())));
    const missing = Math.max(0, 64 - natClubs.length - amateurNames.length);
    const usedNames = new Set([...dbNames, ...amateurNames.map(n => n.toLowerCase())]);
    amateurNames.push(...generateAmateurNames(userCountry, missing, usedNames));
    let amIdx = 0;
    while (natClubs.length < 64) {
        const name = amIdx < amateurNames.length ? amateurNames[amIdx] : `Amateurauswahl ${amIdx + 1}`;
        amIdx++;
        natClubs.push(createExtClub(name, userCountry, 4.8 + Math.random() * 1.0, 5));
    }
    const nat = {
        id: 'national',
        type: 'national',
        name: NATIONAL_CUP_NAMES[userCountry] || `Landespokal ${COUNTRY_LABELS[userCountry] || userCountry}`,
        short: userCountry === 'DE' ? 'DFB' : 'POKAL',
        icon: '🏆',
        weekday: COMP_META.national.weekday,
        teams: natClubs,
        alive: Object.fromEntries(natClubs.map(id => [id, true])),
        rounds: NATIONAL_ROUND_NAMES.map((name, i) => ({
            name,
            ko: ['r1', 'r2', 'r16', 'qf', 'sf', 'final'][i],
            stage: i === 5 ? 'final' : 'single',
            slot: slots.nat[i],
            date: getSlotDate(slots.nat[i], i === 5 ? 0 : COMP_META.national.weekday),
            matches: [],
            drawn: false,
            played: false
        })),
        winner: null
    };
    GameState.cups.comps.national = nat;
    drawNationalRound(nat, 0);
    return nat;
}
function setupSeasonCompetitions() {
    const userClub = GameState.clubs[GameState.activeClubId];
    if (!userClub) return;
    GameState.cups = { season: GameState.meta.season, extClubs: {}, comps: {} };
    const slots = allocateCupSlots();
    const dbNames = new Set(Object.values(GameState.clubs).map(c => c.name.toLowerCase()));
    const userCountry = getLeagueCountry(userClub.leagueId);

    const nat = setupDomesticCup(userCountry, slots, dbNames);

    // ---------- 2. Europapokal ----------
    const tier1Leagues = Object.values(GameState.leagues).filter(l => (l.tier || 1) === 1 && !UEFA_EXCLUDED.includes(l.country || 'DE'));
    const dbCountries = new Set(tier1Leagues.map(l => l.country || 'DE'));
    const qualified = { cl: [], el: [], ecl: [] };
    const taken = new Set();
    tier1Leagues.forEach(l => {
        const c = l.country || 'DE';
        const ranking = getLeagueRanking(l.id);
        let pos = 0;
        const take = (compKey, n) => {
            for (let i = 0; i < n && pos < ranking.length; i++) {
                while (pos < ranking.length && taken.has(ranking[pos])) pos++;
                if (pos >= ranking.length) break;
                qualified[compKey].push(ranking[pos]);
                taken.add(ranking[pos]);
                pos++;
            }
        };
        take('cl', EURO_ALLOCATION.cl[c] ?? EURO_ALLOCATION.cl._);
        // EL: Ligaplätze + Pokalsieger-Platz (geht an den Nächstplatzierten, falls der Sieger schon qualifiziert ist)
        const elSlots = (EURO_ALLOCATION.el[c] ?? EURO_ALLOCATION.el._) + 1;
        const cupWinner = GameState.cupHistory && GameState.cupHistory.nationalWinner;
        if (c === userCountry && cupWinner && GameState.clubs[cupWinner] && !taken.has(cupWinner)) {
            qualified.el.push(cupWinner);
            taken.add(cupWinner);
            take('el', elSlots - 1);
        } else {
            take('el', elSlots);
        }
        take('ecl', EURO_ALLOCATION.ecl[c] ?? EURO_ALLOCATION.ecl._);
    });

    const dbAllCountries = new Set(Object.values(GameState.leagues).map(l => l.country || 'DE'));
    const pool = shuffleArr((GameState.referenceData?.EURO_CLUB_POOL || []).filter(([name, country]) => !dbAllCountries.has(country) && !dbCountries.has(country) && !dbNames.has(name.toLowerCase())))
        .sort((a, b) => b[2] - a[2]);
    let poolIdx = 0;
    let genIdx = 1;
    const fillExt = (list, strMin) => {
        while (list.length < 36) {
            let entry = null;
            while (poolIdx < pool.length) {
                const cand = pool[poolIdx++];
                if (cand[2] >= strMin || poolIdx >= pool.length - 2) { entry = cand; break; }
            }
            if (!entry) entry = [`FK Europa ${genIdx++}`, 'EU', 6.0 + Math.random() * 0.6];
            list.push(createExtClub(entry[0], entry[1], entry[2] + (Math.random() * 0.2 - 0.1), 1));
        }
    };
    fillExt(qualified.cl, 7.0);
    fillExt(qualified.el, 6.6);
    fillExt(qualified.ecl, 0);

    ['cl', 'el', 'ecl'].forEach(key => {
        const meta = COMP_META[key];
        const teams = qualified[key].slice(0, 36);
        const lpCount = meta.lpRounds;
        const rounds = [];
        for (let i = 0; i < lpCount; i++) {
            rounds.push({ name: `Ligaphase ${i + 1}`, ko: 'lp', stage: 'league', slot: slots.euro[i], date: getSlotDate(slots.euro[i], meta.weekday), matches: [], drawn: false, played: false });
        }
        const koDefs = [
            ['Play-offs (Hinspiel)', 'po', 'leg1'], ['Play-offs (Rückspiel)', 'po', 'leg2'],
            ['Achtelfinale (Hinspiel)', 'r16', 'leg1'], ['Achtelfinale (Rückspiel)', 'r16', 'leg2'],
            ['Viertelfinale (Hinspiel)', 'qf', 'leg1'], ['Viertelfinale (Rückspiel)', 'qf', 'leg2'],
            ['Halbfinale (Hinspiel)', 'sf', 'leg1'], ['Halbfinale (Rückspiel)', 'sf', 'leg2'],
            ['Finale', 'final', 'final']
        ];
        koDefs.forEach((d, i) => {
            const slot = slots.euro[8 + i];
            const wd = d[2] === 'final' ? (key === 'cl' ? 0 : (key === 'el' ? -3 : -4)) : meta.weekday;
            rounds.push({ name: d[0], ko: d[1], stage: d[2], slot, date: getSlotDate(slot, wd), matches: [], drawn: false, played: false });
        });
        const comp = {
            id: key,
            type: 'euro',
            name: meta.name,
            short: meta.short,
            icon: meta.icon,
            weekday: meta.weekday,
            lpRounds: lpCount,
            teams,
            alive: Object.fromEntries(teams.map(id => [id, true])),
            rounds,
            winner: null
        };
        generateLeaguePhase(comp);
        GameState.cups.comps[key] = comp;
    });

    // Eigene Teilnahme melden & Startprämie
    const uid = GameState.activeClubId;
    ['cl', 'el', 'ecl'].forEach(key => {
        const comp = GameState.cups.comps[key];
        if (comp.teams.includes(uid)) {
            bookMoney('prizes', EURO_PRIZES[key].start);
            const first = comp.rounds[0].matches.find(m => m.homeId === uid || m.awayId === uid);
            const opp = first ? getAnyClubName(first.homeId === uid ? first.awayId : first.homeId) : '?';
            addInbox(comp.icon, `Qualifiziert: ${comp.name}`, `Glückwunsch! Wir spielen in der ${comp.name} ${GameState.meta.season}. Startprämie: +${formatMoneyShort(EURO_PRIZES[key].start)}.\nLigaphase: ${comp.lpRounds} Spiele gegen ${comp.lpRounds} verschiedene Gegner. Platz 1–8 erreicht direkt das Achtelfinale, Platz 9–24 die Play-offs.\nErster Gegner: ${opp} (${formatGameDate(comp.rounds[0].date, true)}).`, 'cup');
        }
    });
    const myNat = nat.rounds[0].matches.find(m => m.homeId === uid || m.awayId === uid);
    if (myNat) {
        bookMoney('prizes', NATIONAL_CUP_PRIZES[0]);
        const opp = getAnyClubName(myNat.homeId === uid ? myNat.awayId : myNat.homeId);
        addInbox('🏆', `${nat.name}: Auslosung 1. Runde`, `Wir treffen in der 1. Runde ${myNat.homeId === uid ? 'zu Hause' : 'auswärts'} auf ${opp}. Termin: ${formatGameDate(nat.rounds[0].date, true)}.`, 'cup');
    }
}
function orientVenues(teams, edges, targets, rng = Math.random) {
    // Anzahl bereits festgelegter Heimspiele je Team
    const fixedHome = {};
    teams.forEach(id => { fixedHome[id] = 0; });
    edges.forEach(e => { if (e.home) fixedHome[e.home === 'a' ? e.a : e.b]++; });
    // offene Spiele zufällig vorbelegen
    const open = edges.filter(e => !e.home);
    open.forEach(e => { e.home = rng() < 0.5 ? 'a' : 'b'; e._open = true; });
    const out = {};
    teams.forEach(id => { out[id] = fixedHome[id]; });
    open.forEach(e => { out[e.home === 'a' ? e.a : e.b]++; });
    // Erreichbare Soll-Werte: Wer schon mehr Heimspiele hat als vorgesehen (oder zu wenige Spiele übrig),
    // bekommt ein angepasstes Soll; die Summe muss zur Zahl offener Spiele passen.
    const openDeg = {};
    teams.forEach(id => { openDeg[id] = 0; });
    open.forEach(e => { openDeg[e.a]++; openDeg[e.b]++; });
    const tgt = {};
    teams.forEach(id => {
        const need = Math.max(0, Math.min(openDeg[id], (targets[id] ?? 0) - fixedHome[id]));
        tgt[id] = fixedHome[id] + need;
    });
    let sumNeed = teams.reduce((s, id) => s + (tgt[id] - fixedHome[id]), 0);
    let adj = 0;
    while (sumNeed !== open.length && adj++ < 500) {
        if (sumNeed > open.length) {
            const cand = teams.filter(id => tgt[id] > fixedHome[id]).sort((x, y) => tgt[y] - tgt[x]);
            if (!cand.length) break;
            tgt[cand[0]]--; sumNeed--;
        } else {
            const cand = teams.filter(id => tgt[id] - fixedHome[id] < openDeg[id]).sort((x, y) => tgt[x] - tgt[y]);
            if (!cand.length) break;
            tgt[cand[0]]++; sumNeed++;
        }
    }
    // Überschuss-Teams (zu viele Heimspiele) -> Defizit-Teams: Weg aus offenen Kanten umdrehen
    // Adjazenz der offenen Spiele (für schnelle Suche)
    const outOf = {};
    teams.forEach(id => { outOf[id] = []; });
    const rebuildOut = () => {
        teams.forEach(id => { outOf[id].length = 0; });
        open.forEach(e => { outOf[e.home === 'a' ? e.a : e.b].push(e); });
    };
    rebuildOut();
    let guard = 0;
    while (guard++ < 4000) {
        const over = teams.filter(id => out[id] > tgt[id]).sort(() => rng() - 0.5);
        if (over.length === 0) break;
        let fixedOne = false;
        for (const src of over) {
            // BFS: von src über Kanten, bei denen der aktuelle Knoten Heimteam ist (offene Spiele)
            const prev = new Map([[src, null]]);
            const queue = [src];
            let dst = null;
            while (queue.length && !dst) {
                const u = queue.shift();
                for (const e of outOf[u]) {
                    const v = e.home === 'a' ? e.b : e.a;
                    if (prev.has(v)) continue;
                    prev.set(v, e);
                    if (out[v] < tgt[v]) { dst = v; break; }
                    queue.push(v);
                }
            }
            if (!dst) continue;                            // von diesem Team aus kein Weg – nächstes Überschuss-Team versuchen
            let cur = dst;
            while (prev.get(cur)) {
                const e = prev.get(cur);
                e.home = e.home === 'a' ? 'b' : 'a';
                cur = e.home === 'a' ? e.b : e.a;          // der Knoten davor
            }
            out[src]--;
            out[dst]++;
            rebuildOut();
            fixedOne = true;
            break;
        }
        if (!fixedOne) break;                              // rechnerisch nicht lösbar
    }
    return edges;
}
function venueStreakPenalty(teams, edges, rounds) {
    const seq = {};
    teams.forEach(id => { seq[id] = new Array(rounds).fill(null); });
    edges.forEach(e => {
        seq[e.a][e.r] = e.home === 'a';
        seq[e.b][e.r] = e.home === 'b';
    });
    let pen = 0;
    teams.forEach(id => {
        let run = 0, last = null;
        seq[id].forEach(v => {
            if (v === null) { run = 0; last = null; return; }
            if (v === last) run++; else { run = 1; last = v; }
            if (run >= 3) pen += run - 2;
        });
    });
    return pen;
}
function improveVenueSeries(teams, edges, R, iterations = 2500, canFlip = () => true) {
    let pen = venueStreakPenalty(teams, edges, R);
    const flippable = edges.filter(canFlip);
    if (flippable.length === 0) return pen;
    const outEdges = {};
    teams.forEach(id => { outEdges[id] = []; });
    const rebuild = () => {
        teams.forEach(id => { outEdges[id].length = 0; });
        flippable.forEach(e => { outEdges[e.home === 'a' ? e.a : e.b].push(e); });
    };
    rebuild();
    for (let it = 0; it < iterations && pen > 0; it++) {
        let start = teams[Math.floor(Math.random() * teams.length)];
        const path = [];
        const posOf = new Map([[start, 0]]);
        let cur = start;
        let cycle = null;
        for (let step = 0; step < 12; step++) {
            const outs = outEdges[cur];
            if (!outs.length) break;
            const e = outs[Math.floor(Math.random() * outs.length)];
            path.push(e);
            const nxt = e.home === 'a' ? e.b : e.a;
            if (posOf.has(nxt)) { cycle = path.slice(posOf.get(nxt)); break; }
            posOf.set(nxt, path.length);
            cur = nxt;
        }
        if (!cycle) continue;
        cycle.forEach(e => { e.home = e.home === 'a' ? 'b' : 'a'; });
        const np = venueStreakPenalty(teams, edges, R);
        if (np <= pen) { pen = np; rebuild(); }
        else cycle.forEach(e => { e.home = e.home === 'a' ? 'b' : 'a'; });
    }
    return pen;
}
function generateLeaguePhase(comp) {
    const teams = comp.teams;
    const n = teams.length;
    const R = comp.lpRounds;
    const str = {};
    let field = 0;
    teams.forEach(id => { str[id] = getClubTop11Strength(id); field += str[id]; });
    field /= Math.max(1, n);
    // 1) Paarungen: Kreismethode mit zufälliger Reihenfolge; beste von vielen Auslosungen nehmen
    //    (wenig Duelle gleicher Länder, Gegnerstärke je Team möglichst nahe am Feld-Durchschnitt)
    let best = null;
    for (let attempt = 0; attempt < 300; attempt++) {
        let arr = shuffleArr(teams);
        const pairsByRound = [];
        let conflicts = 0;
        const oppSum = {};
        teams.forEach(id => { oppSum[id] = 0; });
        for (let r = 0; r < R; r++) {
            const ps = [];
            for (let i = 0; i < Math.floor(n / 2); i++) {
                const a = arr[i], b = arr[n - 1 - i];
                ps.push([a, b]);
                if (getClubCountry(a) === getClubCountry(b)) conflicts++;
                oppSum[a] += str[b];
                oppSum[b] += str[a];
            }
            pairsByRound.push(ps);
            arr = [arr[0], arr[n - 1], ...arr.slice(1, n - 1)];
        }
        let varSum = 0;
        teams.forEach(id => { const d = oppSum[id] / R - field; varSum += d * d; });
        const score = conflicts * 5 + varSum * 25;
        if (!best || score < best.score) best = { pairsByRound, score };
        if (score < 2.5 && attempt > 40) break;
    }
    // 2) Heimrecht: jedes Team genau R/2 Heimspiele, möglichst keine langen Serien
    const base = [];
    best.pairsByRound.forEach((ps, r) => ps.forEach(([a, b]) => base.push({ a, b, r, home: null })));
    const targets = {};
    teams.forEach(id => { targets[id] = Math.floor(R / 2); });
    let bestEdges = null, bestPen = Infinity;
    for (let t = 0; t < 12; t++) {
        const edges = base.map(e => ({ ...e }));
        orientVenues(teams, edges, targets);
        const pen = improveVenueSeries(teams, edges, R, 1500);
        if (pen < bestPen) { bestPen = pen; bestEdges = edges; }
        if (pen <= 2) break;
    }
    // 3) In die Runden schreiben
    for (let r = 0; r < R; r++) comp.rounds[r].matches = [];
    bestEdges.forEach(e => {
        const homeA = e.home === 'a';
        comp.rounds[e.r].matches.push({ homeId: homeA ? e.a : e.b, awayId: homeA ? e.b : e.a, homeGoals: null, awayGoals: null, played: false, events: [] });
    });
    for (let r = 0; r < R; r++) comp.rounds[r].drawn = true;
    comp.venueFixed = true;
}
function rebalanceEuroVenues() {
    if (!GameState.cups || !GameState.cups.comps) return;
    const uid = GameState.activeClubId;
    Object.values(GameState.cups.comps).forEach(comp => {
        if (comp.type !== 'euro' || comp.venueFixed) return;
        comp.venueFixed = true;
        const R = comp.lpRounds;
        const lp = comp.rounds.slice(0, R);
        if (lp.every(r => r.played) || lp.some(r => !r.drawn)) return;
        const edges = [];
        lp.forEach((round, r) => round.matches.forEach(m => edges.push({ a: m.homeId, b: m.awayId, r, m, home: m.played ? 'a' : null })));
        const before = lp.map(r => r.matches.find(m => m.homeId === uid || m.awayId === uid)).map(m => m ? (m.homeId === uid ? 'H' : 'A') : '-').join('');
        const targets = {};
        comp.teams.forEach(id => { targets[id] = Math.floor(R / 2); });
        let bestEdges = null, bestPen = Infinity;
        for (let t = 0; t < 12; t++) {
            const es = edges.map(e => ({ ...e, home: e.m.played ? 'a' : null }));
            orientVenues(comp.teams, es, targets);
            const pen = improveVenueSeries(comp.teams, es, R, 1500, e => !e.m.played);
            if (pen < bestPen) { bestPen = pen; bestEdges = es; }
            if (pen <= 2) break;
        }
        bestEdges.forEach(e => {
            if (e.m.played) return;
            const homeId = e.home === 'a' ? e.a : e.b;
            const awayId = e.home === 'a' ? e.b : e.a;
            e.m.homeId = homeId;
            e.m.awayId = awayId;
        });
        const after = lp.map(r => r.matches.find(m => m.homeId === uid || m.awayId === uid)).map(m => m ? (m.homeId === uid ? 'H' : 'A') : '-').join('');
        if (comp.teams.includes(uid) && before !== after) {
            addInbox(comp.icon, `${comp.name}: Spielplan korrigiert`, `Die Heim-/Auswärtsverteilung der Ligaphase war ungleich verteilt (bisher: ${before.split('').map(c => c === 'H' ? 'Heim' : (c === 'A' ? 'Ausw.' : '–')).join(' / ')}). Die noch offenen Spiele wurden fair neu verteilt: jetzt ${after.split('').map(c => c === 'H' ? 'Heim' : (c === 'A' ? 'Ausw.' : '–')).join(' / ')}. Die Gegner bleiben dieselben.`, 'cup');
        }
    });
}
function drawNationalRound(comp, roundIdx) {
    const round = comp.rounds[roundIdx];
    const teams = shuffleArr(comp.teams.filter(id => comp.alive[id]));
    const ms = [];
    for (let i = 0; i + 1 < teams.length; i += 2) {
        let h = teams[i];
        let a = teams[i + 1];
        // Unterklassiger Verein hat Heimrecht (außer im Finale)
        if (round.stage !== 'final' && getClubTier(a) > getClubTier(h)) [h, a] = [a, h];
        ms.push({ homeId: h, awayId: a, homeGoals: null, awayGoals: null, played: false, events: [], neutral: round.stage === 'final' });
    }
    round.matches = ms;
    round.drawn = true;
    notifyUserDraw(comp, roundIdx);
}
function setKoPairs(comp, leg1Idx, pairs) {
    const leg1 = comp.rounds[leg1Idx];
    const leg2 = comp.rounds[leg1Idx + 1];
    leg1.matches = pairs.map(([a, b]) => ({ homeId: a, awayId: b, homeGoals: null, awayGoals: null, played: false, events: [] }));
    leg2.matches = pairs.map(([a, b], i) => ({ homeId: b, awayId: a, homeGoals: null, awayGoals: null, played: false, events: [], tie: i }));
    leg1.drawn = true;
    leg2.drawn = true;
    notifyUserDraw(comp, leg1Idx);
}
function notifyUserDraw(comp, roundIdx) {
    const uid = GameState.activeClubId;
    const round = comp.rounds[roundIdx];
    const m = round.matches.find(x => x.homeId === uid || x.awayId === uid);
    if (!m || roundIdx === 0) return;
    const opp = getAnyClubName(m.homeId === uid ? m.awayId : m.homeId);
    const leg = round.stage === 'leg1' ? ` (Hinspiel ${m.homeId === uid ? 'zu Hause' : 'auswärts'}, Rückspiel ${formatGameDate(comp.rounds[roundIdx + 1].date)})` : (m.neutral ? ' (neutraler Ort)' : (m.homeId === uid ? ' (Heimspiel)' : ' (Auswärtsspiel)'));
    addInbox(comp.icon, `${comp.name}: Auslosung ${round.name.replace(/ \(Hinspiel\)/, '')}`, `Unser Gegner: ${opp}${leg}. Termin: ${formatGameDate(round.date, true)}.`, 'cup');
}
function computeEuroTable(comp, liveMatches = null) {
    const rows = {};
    comp.teams.forEach(id => { rows[id] = newTableRow(id, getAnyClubName(id)); });
    comp.rounds.filter(r => r.stage === 'league').forEach(r => r.matches.forEach(m => {
        if (m.played) tableAddResult(rows, m.homeId, m.awayId, m.homeGoals, m.awayGoals);
    }));
    if (liveMatches) liveMatches.forEach(m => tableAddResult(rows, m.homeId, m.awayId, m.homeGoals, m.awayGoals));
    return finishTable(rows, (a, b) => b.won - a.won || a.name.localeCompare(b.name));
}
function isDecisiveRound(round) {
    return round.stage === 'single' || round.stage === 'final' || round.stage === 'leg2';
}
function getFirstLeg(comp, roundIdx, m) {
    const r = comp.rounds[roundIdx];
    if (r.stage !== 'leg2') return null;
    return comp.rounds[roundIdx - 1].matches[m.tie] || null;
}
function getAggregate(comp, roundIdx, m) {
    const leg1 = getFirstLeg(comp, roundIdx, m);
    const hg = (m.homeGoals || 0) + (leg1 ? (leg1.awayGoals || 0) : 0);
    const ag = (m.awayGoals || 0) + (leg1 ? (leg1.homeGoals || 0) : 0);
    return { hg, ag, leg1 };
}
function getMatchStrength(id, isHome, neutral) {
    let s = isExtClub(id) ? getExtClub(id).strength + (Math.random() * 0.4 - 0.2) : calculateClubMatchStrength(id, false);
    if (isHome && !neutral) s += 0.35;
    return s;
}
function simulatePenalties(homeStr, awayStr, hb = { shoot: 0, keep: 0 }, ab = { shoot: 0, keep: 0 }) {
    let h = 0, a = 0;
    // Elfmeterkönige erhöhen die eigene Trefferquote, ein Elfmetertöter senkt die des Gegners
    const ph = 0.76 + (homeStr - awayStr) * 0.01 + hb.shoot - ab.keep;
    const pa = 0.76 + (awayStr - homeStr) * 0.01 + ab.shoot - hb.keep;
    for (let i = 0; i < 5; i++) {
        if (Math.random() < ph) h++;
        if (Math.random() < pa) a++;
    }
    let guard = 0;
    while (h === a && guard++ < 20) {
        const sh = Math.random() < ph;
        const sa = Math.random() < pa;
        if (sh) h++;
        if (sa) a++;
    }
    if (h === a) h++;
    return { h, a };
}
function decideKoMatch(comp, roundIdx, m, scorerFn = null) {
    const round = comp.rounds[roundIdx];
    const lines = [];
    if (!isDecisiveRound(round)) return lines;
    let agg = getAggregate(comp, roundIdx, m);
    if (agg.hg === agg.ag) {
        m.et = true;
        lines.push({ min: "105'", text: "⏱️ VERLÄNGERUNG! Es geht in die Extrazeit." });
        const hs = getMatchStrength(m.homeId, true, m.neutral);
        const as = getMatchStrength(m.awayId, false, m.neutral);
          const rt = getTacticalGoalRates(hs - as, m.homeId, m.awayId);
          const gh = poissonSample(Math.max(0.1, rt.lh * 0.28));
          const ga = poissonSample(Math.max(0.1, rt.la * 0.28));
        const addGoal = (side) => {
            const id = side === 'home' ? m.homeId : m.awayId;
            const sc = scorerFn ? scorerFn(id) : null;
            const name = sc ? sc.name : (isExtClub(id) ? randomForeignScorerName() : (pickScorerForClub(id)?.name || 'Stürmer'));
            const minute = 91 + Math.floor(Math.random() * 29);
            if (side === 'home') m.homeGoals++; else m.awayGoals++;
            m.events.push({ minute, side, type: 'goal', playerName: name, scorerId: sc ? sc.id : null });
            lines.push({ min: `${minute}'`, side, text: `⚽ TOR IN DER VERLÄNGERUNG für ${getAnyClubName(id)}: ${name} – ${m.homeGoals}:${m.awayGoals}` });
        };
        for (let i = 0; i < gh; i++) addGoal('home');
        for (let i = 0; i < ga; i++) addGoal('away');
        agg = getAggregate(comp, roundIdx, m);
        if (agg.hg === agg.ag) {
            const pen = simulatePenalties(hs, as, getPenaltySkillBonus(m.homeId), getPenaltySkillBonus(m.awayId));
            m.pens = `${pen.h}:${pen.a}`;
            m.winnerId = pen.h > pen.a ? m.homeId : m.awayId;
            lines.push({ min: "120'", text: `🎯 ELFMETERSCHIESSEN: ${getAnyClubName(m.homeId)} ${pen.h}:${pen.a} ${getAnyClubName(m.awayId)} – ${getAnyClubName(m.winnerId)} gewinnt!` });
            return lines;
        }
    }
    m.winnerId = agg.hg > agg.ag ? m.homeId : m.awayId;
    return lines;
}
function simulateCupMatchSilently(comp, roundIdx, m) {
    const hs = getMatchStrength(m.homeId, true, m.neutral);
    const as = getMatchStrength(m.awayId, false, m.neutral);
    const rt = getTacticalGoalRates(hs - as + gaussRandom() * 0.38, m.homeId, m.awayId);
    m.homeGoals = poissonSample(rt.lh);
    m.awayGoals = poissonSample(rt.la);
    m.events = [];
    const addScorers = (id, n, side) => {
        for (let i = 0; i < n; i++) {
            const sc = isExtClub(id) ? null : pickScorerForClub(id);
            m.events.push({ minute: 1 + Math.floor(Math.random() * 90), side, type: 'goal', playerName: sc ? sc.name : randomForeignScorerName(), scorerId: sc ? sc.id : null });
        }
    };
    addScorers(m.homeId, m.homeGoals, 'home');
    addScorers(m.awayId, m.awayGoals, 'away');
    m.events.sort((a, b) => a.minute - b.minute);
    m.played = true;
    decideKoMatch(comp, roundIdx, m);
}
function koPrizeFor(comp, ko) {
    if (comp.type === 'national') return 0;
    return EURO_PRIZES[comp.id][ko] || 0;
}
function completeCupRoundIfDone(comp, roundIdx) {
    const round = comp.rounds[roundIdx];
    if (!round.drawn || round.played || round.matches.some(m => !m.played)) return;
    round.played = true;
    const uid = GameState.activeClubId;
    const userIn = comp.alive[uid];

    if (round.stage === 'league') {
        const isLast = roundIdx === comp.lpRounds - 1;
        if (!isLast) return;
        const table = computeEuroTable(comp);
        const top8 = table.slice(0, 8).map(r => r.clubId);
        const po = table.slice(8, 24).map(r => r.clubId);
        const out = table.slice(24).map(r => r.clubId);
        out.forEach(id => { comp.alive[id] = false; });
        comp.top8 = top8;
        const userRank = table.findIndex(r => r.clubId === uid) + 1;
        if (userIn && userRank > 0) {
            if (userRank <= 8) {
                bookMoney('prizes', koPrizeFor(comp, 'r16'));
                addInbox(comp.icon, `${comp.name}: Direkt im Achtelfinale!`, `Platz ${userRank} in der Ligaphase – wir sind direkt für das Achtelfinale qualifiziert. Prämie: +${formatMoneyShort(koPrizeFor(comp, 'r16'))}.`, 'cup');
            } else if (userRank <= 24) {
                bookMoney('prizes', koPrizeFor(comp, 'po'));
                addInbox(comp.icon, `${comp.name}: Play-offs erreicht`, `Platz ${userRank} in der Ligaphase – es geht in die K.o.-Play-offs. Prämie: +${formatMoneyShort(koPrizeFor(comp, 'po'))}.`, 'cup');
            } else {
                addInbox(comp.icon, `${comp.name}: Ausgeschieden`, `Mit Platz ${userRank} in der Ligaphase sind wir aus der ${comp.name} ausgeschieden.`, 'cup');
            }
        }
        // Play-offs: Platz 9 vs. 24, 10 vs. 23 ... (Hinspiel beim schlechter Platzierten)
        const pairs = [];
        for (let i = 0; i < 8; i++) pairs.push([po[15 - i], po[i]]);
        setKoPairs(comp, comp.lpRounds, pairs);
        return;
    }

    if (round.stage === 'leg1') return;

    // Entscheidungsrunde: Sieger ermitteln
    const winners = round.matches.map(m => m.winnerId).filter(Boolean);
    round.matches.forEach(m => {
        [m.homeId, m.awayId].forEach(id => { if (id !== m.winnerId) comp.alive[id] = false; });
    });

    if (round.stage === 'final') {
        comp.winner = winners[0] || null;
                if (comp.winner === uid) {
            recordCareerTitle(comp.type === 'national' ? 'national' : comp.id, `${comp.name}-Sieger`);
            const bonus = comp.type === 'national' ? NATIONAL_CUP_WINNER_BONUS : koPrizeFor(comp, 'winner');
            bookMoney('prizes', bonus);
            GameState.clubs[uid] && GameState.players.filter(p => p.clubId === uid).forEach(p => adjustPlayerMotivation(p, 10));
            addInbox('🏆', `TITEL! ${comp.name}-Sieger ${GameState.meta.season}!`, `Wir haben die ${comp.name} gewonnen! Siegprämie: +${formatMoneyShort(bonus)}. Die ganze Stadt feiert – Motivation im Kader +10%.`, 'cup');
        } else if (userIn) {
            addInbox(comp.icon, `${comp.name}: Finale verloren`, `Wir haben das Finale gegen ${getAnyClubName(comp.winner)} verloren. Trotzdem eine starke Saison im Wettbewerb!`, 'cup');
        }
        return;
    }

    if (userIn && !comp.alive[uid]) {
        addInbox(comp.icon, `${comp.name}: Ausgeschieden (${round.name.replace(/ \(Rückspiel\)/, '')})`, `Wir sind in der Runde „${round.name.replace(/ \(Rückspiel\)/, '')}“ ausgeschieden.`, 'cup');
    }

    const nextIdx = roundIdx + 1;
    const next = comp.rounds[nextIdx];
    if (!next) return;
    if (comp.type === 'national') {
        if (comp.alive[uid]) {
            const prize = NATIONAL_CUP_PRIZES[nextIdx] || 0;
            bookMoney('prizes', prize);
        }
        drawNationalRound(comp, nextIdx);
        return;
    }
    // Europapokal: Prämie für das Erreichen der nächsten Runde
    if (comp.alive[uid]) bookMoney('prizes', koPrizeFor(comp, next.ko));
    if (next.stage === 'final') {
        next.matches = [{ homeId: winners[0], awayId: winners[1], homeGoals: null, awayGoals: null, played: false, events: [], neutral: true }];
        next.drawn = true;
        notifyUserDraw(comp, nextIdx);
        return;
    }
    let pairs = [];
    if (next.ko === 'r16') {
        const seeded = shuffleArr(comp.top8 || []);
        const poWinners = shuffleArr(winners);
        pairs = seeded.map((s, i) => [poWinners[i], s]).filter(p => p[0] && p[1]);
    } else {
        const w = shuffleArr(winners);
        for (let i = 0; i + 1 < w.length; i += 2) pairs.push([w[i], w[i + 1]]);
    }
    setKoPairs(comp, nextIdx, pairs);
}
function getUserCupCalendarEntries() {
    const uid = GameState.activeClubId;
    const out = [];
    if (!GameState.cups || GameState.cups.season !== GameState.meta.season) return out;
    Object.values(GameState.cups.comps).forEach(comp => {
        if (!comp.teams.includes(uid)) return;
        comp.rounds.forEach(r => {
            const m = r.matches.find(x => x.homeId === uid || x.awayId === uid);
            if (m) {
                const oppId = m.homeId === uid ? m.awayId : m.homeId;
                out.push({ date: r.date, comp, round: r, match: m, opp: getAnyClubName(oppId), isHome: m.neutral ? null : m.homeId === uid });
            } else if (!r.drawn && comp.alive[uid] && !comp.winner) {
                out.push({ date: r.date, comp, round: r, match: null, opp: null, isHome: null });
            }
        });
    });
    return out;
}

// gameflow.js
function roundInvolvesUser(round) {
    const uid = GameState.activeClubId;
    return round.matches.some(m => !m.played && (m.homeId === uid || m.awayId === uid));
}
function getPendingEvents() {
    const evs = [];
    (GameState.catchUps || []).forEach(cu => {
        evs.push({ type: 'catchup', slot: cu.slot, date: cu.date, ref: cu, user: isUserCatchUp(cu) });
    });
    if (GameState.cups && GameState.cups.season === GameState.meta.season) {
        Object.values(GameState.cups.comps).forEach(comp => {
            comp.rounds.forEach((r, idx) => {
                if (r.drawn && !r.played && r.matches.some(m => !m.played)) {
                    evs.push({ type: 'cup', compId: comp.id, roundIdx: idx, slot: r.slot, date: r.date, user: roundInvolvesUser(r) });
                }
            });
        });
    }
    return evs.sort((a, b) => a.slot - b.slot || a.date.localeCompare(b.date));
}
function isEventDue(ev) {
    const total = getLeagueTotalMatchdays(getUserLeagueId());
    return GameState.meta.matchday > total || ev.slot <= GameState.meta.matchday;
}
function getNextUserEvent() {
    if (GameState.meta.phase !== 'season') return null;
    const due = getPendingEvents().filter(isEventDue);
    const firstUser = due.find(e => e.user);
    if (firstUser) return firstUser;
    const lid = getUserLeagueId();
    const total = getLeagueTotalMatchdays(lid);
    if (GameState.meta.matchday <= total) return { type: 'league', slot: GameState.meta.matchday, date: getMatchdayDate(lid, GameState.meta.matchday), user: true };
    return null;
}
function describeUserEvent(ev) {
    const uid = GameState.activeClubId;
    if (!ev) return null;
    if (ev.type === 'league') {
        const lid = getUserLeagueId();
        const md = GameState.schedule[lid]?.matchdays.find(x => x.matchday === ev.slot);
        const m = md?.matches.find(x => x.homeId === uid || x.awayId === uid);
        if (!m) return { short: `ST ${ev.slot}`, title: `${ev.slot}. Spieltag (spielfrei)`, date: ev.date, opp: null, isHome: null };
        return { short: `ST ${ev.slot}`, title: `${ev.slot}. Spieltag`, date: ev.date, time: m.kickoffTime, opp: getAnyClubName(m.homeId === uid ? m.awayId : m.homeId), isHome: m.homeId === uid };
    }
    if (ev.type === 'catchup') {
        const cu = ev.ref;
        return { short: 'NACHHOL.', title: `Nachholspiel (ST ${cu.md})`, date: cu.date, time: cu.kickoffTime, opp: getAnyClubName(cu.homeId === uid ? cu.awayId : cu.homeId), isHome: cu.homeId === uid };
    }
    const comp = GameState.cups.comps[ev.compId];
    const r = comp.rounds[ev.roundIdx];
    const m = r.matches.find(x => x.homeId === uid || x.awayId === uid);
    return {
        short: comp.short,
        title: `${comp.name} – ${r.name}`,
        date: r.date,
        time: m?.kickoffTime,
        opp: m ? getAnyClubName(m.homeId === uid ? m.awayId : m.homeId) : null,
        isHome: m ? (m.neutral ? null : m.homeId === uid) : null,
        icon: comp.icon
    };
}
function isSeasonComplete() {
    const total = getLeagueTotalMatchdays(getUserLeagueId());
    return GameState.meta.phase === 'season' && GameState.meta.matchday > total && getPendingEvents().length === 0;
}
function getUpcomingUserFixtures(limit = 3) {
    const uid = GameState.activeClubId;
    const lid = getUserLeagueId();
    const list = [];
    const sched = GameState.schedule[lid];
    if (sched) {
        sched.matchdays.filter(md => md.matchday >= GameState.meta.matchday).forEach(md => {
            const m = md.matches.find(x => (x.homeId === uid || x.awayId === uid) && x.homeGoals === null && !x.postponed);
            if (m) list.push({ date: md.date, label: `ST ${md.matchday}`, opp: getAnyClubName(m.homeId === uid ? m.awayId : m.homeId), isHome: m.homeId === uid, icon: '⚽' });
        });
    }
    (GameState.catchUps || []).filter(isUserCatchUp).forEach(cu => {
        list.push({ date: cu.date, label: `Nachholspiel ST ${cu.md}`, opp: getAnyClubName(cu.homeId === uid ? cu.awayId : cu.homeId), isHome: cu.homeId === uid, icon: '📅' });
    });
    getUserCupCalendarEntries().forEach(e => {
        if (e.match && e.match.played) return;
        if (!e.match && !e.comp.alive[uid]) return;
        list.push({ date: e.date, label: `${e.comp.short} ${e.round.name.replace(/ \((Hin|Rück)spiel\)/, (x) => x.includes('Hin') ? ' (H)' : ' (R)')}`, opp: e.opp || 'Gegner offen', isHome: e.isHome, icon: e.comp.icon });
    });
    return list.sort((a, b) => a.date.localeCompare(b.date)).slice(0, limit);
}

// life.js
const PLAYER_TRAITS = {
    normal:  { icon: '',   label: 'Unauffällig',          desc: 'Keine besonderen Eigenschaften.' },
    leader:  { icon: '👑', label: 'Leistungsträger',      desc: 'Reißt die Mannschaft mit: +0,05 Teamstärke in der Startelf, Mitspieler gewinnen nach jedem Spiel +1% Motivation.' },
    pro:     { icon: '🎯', label: 'Musterprofi',          desc: 'Trainiert vorbildlich: bessere Saisonentwicklung (+0,08), lässt sich kaum hängen.' },
    lazy:    { icon: '🦥', label: 'Fauler Hund',          desc: 'Schwänzt gern Extraschichten: schwächere Saisonentwicklung (-0,10).' },
    hothead: { icon: '😡', label: 'Hitzkopf',             desc: 'Sieht deutlich öfter Gelb und Rot, gerät im Training gern aneinander.' },
    diva:    { icon: '💅', label: 'Diva',                 desc: 'Reagiert empfindlich auf Bank und Tribüne und verlangt mehr Gehalt.' },
    loyal:   { icon: '🤝', label: 'Vereinstreu',          desc: 'Verlängert gern und zu günstigeren Konditionen.' },
    fragile: { icon: '🩹', label: 'Verletzungsanfällig',  desc: 'Verletzt sich doppelt so oft.' },
    clutch:  { icon: '⚡', label: 'Torjäger-Instinkt',    desc: 'Trifft deutlich häufiger als andere Spieler seiner Position.' }
};
const TRAIT_DISTRIBUTION = [['normal', 45], ['leader', 8], ['pro', 10], ['lazy', 8], ['hothead', 8], ['diva', 6], ['loyal', 7], ['fragile', 5], ['clutch', 3]];
function getPlayerTrait(p) {
    if (!p) return 'normal';
    if (p.trait && PLAYER_TRAITS[p.trait]) return p.trait;
    let r = hashString(p.id) % 100;
    for (const [key, w] of TRAIT_DISTRIBUTION) {
        if (r < w) return key;
        r -= w;
    }
    return 'normal';
}
function hasTrait(p, key) {
    return getPlayerTrait(p) === key;
}
function pickWeighted(list, weightFn) {
    const total = list.reduce((s, x) => s + weightFn(x), 0);
    let r = Math.random() * total;
    for (const x of list) {
        r -= weightFn(x);
        if (r <= 0) return x;
    }
    return list[list.length - 1];
}
function getLeaderStrengthBonus() {
    const ids = new Set(GameState.tactics.lineup.filter(Boolean));
    const n = getClubPlayers().filter(p => ids.has(p.id) && hasTrait(p, 'leader')).length;
    return Math.min(0.15, n * 0.05) + (typeof getCaptainStrengthBonus === 'function' ? getCaptainStrengthBonus() : 0);   // v1.32: Kapitän
}
function ensureFans() {
    if (!GameState.fans || typeof GameState.fans.mood !== 'number') {
        GameState.fans = { mood: 70, lastEventTick: GameState.meta.tick || 0, log: [], warnedNoEvents: false };
    }
    if (!Array.isArray(GameState.fans.log)) GameState.fans.log = [];
    return GameState.fans;
}
function getFanMood() {
    return ensureFans().mood;
}
function changeFanMood(delta, reason) {
    const f = ensureFans();
    if (!delta) return;
    const before = f.mood;
    f.mood = Math.max(0, Math.min(100, Math.round((f.mood + delta) * 10) / 10));
    f.log.unshift({ d: Math.round(delta * 10) / 10, reason, date: GameState.meta.currentDate || '' });
    if (f.log.length > 14) f.log.length = 14;
    if (before >= 35 && f.mood < 35) {
        addInbox('🔥', 'Fan-Proteste!', `Die Stimmung unter den Fans ist gekippt (${Math.round(f.mood)}%). In der Kurve hängen Protestbanner. Senke die Ticketpreise, biete Fan-Aktionen an oder liefere Siege!`, 'fans');
    } else if (before < 85 && f.mood >= 85) {
        addInbox('🤩', 'Euphorie bei den Fans', `Die Fans sind begeistert (${Math.round(f.mood)}%)! Das Stadion ist ein Hexenkessel – mehr Zuschauer, mehr Fanartikel und ein Heimvorteil-Bonus.`, 'fans');
    }
}
function markFanEventHeld() {
    const f = ensureFans();
    f.lastEventTick = GameState.meta.tick || 0;
    f.warnedNoEvents = false;
}
function getFanMerchMult() { return 0.85 + getFanMood() * 0.0025; }
function getFanHomeBonus() { return (getFanMood() - 70) * 0.004; }
function ensureSeasonEvents() {
    if (!GameState.seasonEvents || GameState.seasonEvents.season !== GameState.meta.season) {
        GameState.seasonEvents = { season: GameState.meta.season, booked: [], last: {} };
    }
    return GameState.seasonEvents;
}
const NEWSPAPER_NAMES = { DE: 'SPORT-KURIER', AT: 'SPORT-KURIER ÖSTERREICH', CH: 'SPORT-KURIER SCHWEIZ', EN: 'THE FOOTBALL TIMES', ES: 'DIARIO DEL GOL', IT: 'GAZZETTA DEL PALLONE', FR: 'LE JOURNAL DU FOOT', PT: 'JORNAL DA BOLA', NL: 'VOETBAL DAGBLAD', TR: 'FUTBOL GAZETESI' };
const TOP_TRANSFER_FEE = 50000000;
const OWN_TRANSFER_NEWS_FEE = 15000000;
function getLeagueTransferRecord(leagueId) {
    if (!GameState.transferRecords) GameState.transferRecords = {};
    return GameState.transferRecords[leagueId] || 0;
}
function checkNewspaperTransfer(entry) {
    if (!entry || !entry.fee) return;
    if (!GameState.transferRecords) GameState.transferRecords = {};
    const uid = GameState.activeClubId;
    const buyerLeague = GameState.clubs[entry.toId]?.leagueId;
    const prevRecord = buyerLeague ? getLeagueTransferRecord(buyerLeague) : 0;
    const isRecord = buyerLeague && entry.fee > prevRecord && prevRecord > 0 && entry.fee >= 8000000;
    if (buyerLeague && entry.fee > prevRecord) GameState.transferRecords[buyerLeague] = entry.fee;
    const own = entry.toId === uid || entry.fromId === uid;
    const isTop = entry.fee >= TOP_TRANSFER_FEE;
    const isOwnBig = own && entry.fee >= OWN_TRANSFER_NEWS_FEE;
    if (!isTop && !isRecord && !isOwnBig) return;

    const userCountry = getLeagueCountry(GameState.clubs[uid]?.leagueId);
    const paper = NEWSPAPER_NAMES[userCountry] || 'SPORT-KURIER';
    const feeTxt = formatMoneyShort(entry.fee).replace(' Mio', ' Millionen €');
    let kicker = 'TRANSFER-HAMMER';
    let headline = `${entry.name} wechselt für ${feeTxt} zu ${entry.to}!`;
    if (entry.fee >= 100000000) kicker = 'JAHRHUNDERT-TRANSFER';
    else if (isRecord) kicker = `NEUER REKORD IN DER ${(GameState.leagues[buyerLeague]?.name || 'LIGA').toUpperCase()}`;
    else if (isTop) kicker = 'MEGA-DEAL';
    if (entry.toId === uid) { kicker = isRecord ? kicker : `${entry.to.toUpperCase()} SCHLÄGT ZU`; headline = `${entry.to} holt ${entry.name} für ${feeTxt}!`; }
    if (entry.fromId === uid) { kicker = isRecord ? kicker : 'ABSCHIED'; headline = `${entry.name} verlässt ${entry.from} – ${feeTxt} Ablöse!`; }
    const quotes = [
        `„Ein Traum geht in Erfüllung. Ich will hier Titel gewinnen“, sagte ${entry.name} bei seiner Vorstellung.`,
        `„Wir haben lange um ihn gekämpft“, erklärte der Sportdirektor von ${entry.to}.`,
        `Experten halten die Summe für ${entry.fee >= 80000000 ? 'überzogen – der Markt sei verrückt geworden' : 'angemessen für einen Spieler seiner Klasse'}.`,
        `Bei ${entry.from} herrscht Wehmut: „Er hat hier großartige Spuren hinterlassen.“`
    ];
    const body = `${entry.name} (${entry.age} J., ${entry.pos}, Stärke ${Number(entry.rating).toFixed(1)}) wechselt von ${entry.from} zu ${entry.to}. Die Ablöse beträgt ${feeTxt}${isRecord && prevRecord ? ` – der bisherige Rekord lag bei ${formatMoneyShort(prevRecord)}` : ''}.`;
    addInbox('🗞️', `${paper}: ${kicker}`, `${headline}\n${body}`, 'newspaper', null, {
        type: 'newspaper',
        paper, kicker, headline, body,
        quote: quotes[Math.floor(Math.random() * quotes.length)],
        price: '1,50 €'
    });
}
const PLAYER_TALK_COOLDOWN=4;
const PLAYER_TALK_WINDOW=4;
const PLAYER_TALK_LIMIT=3;
function getPlayerTalkHistory(){
    const c=ensureChronicle();
    if(!Array.isArray(c.playerTalks))c.playerTalks=[];
    return c.playerTalks;
}
function playerTalkStatus(p){
    if(!p||p.clubId!==GameState.activeClubId||p.pendingMove)return {ok:false,reason:'Spieler nicht verfügbar.'};
    if(typeof liveMatchState!=='undefined'&&liveMatchState||GameState.natCtx)return {ok:false,reason:'Während eines Spiels nicht möglich.'};
    const tick=Number(GameState.meta.tick)||0;
    const history=getPlayerTalkHistory(),recent=history.filter(e=>e.tick>tick-PLAYER_TALK_WINDOW&&e.tick<=tick);
    const last=history.find(e=>e.pid===p.id&&e.tick<=tick);
    if(last&&tick-last.tick<PLAYER_TALK_COOLDOWN)return {ok:false,reason:'Nächstes Gespräch in '+(PLAYER_TALK_COOLDOWN-(tick-last.tick))+' Runden.',last};
    if(recent.length>=PLAYER_TALK_LIMIT)return {ok:false,reason:'Gesprächsbudget ausgeschöpft (3 in 4 Runden).',last};
    return {ok:true,left:PLAYER_TALK_LIMIT-recent.length,last};
}
function getPlayerTalkChoices(p){
    const t=getMotivationTarget(p),trait=getPlayerTrait(p),unhappy=t.gap < -0.12&&!isPlayerUnavailable(p);
    const current=currentMotivationFloat(p);
    return [
        {key:'listen',label:'Zuhören & unterstützen',delta:current<65?3:1,text:current<65?'Danke, dass du meine Situation ernst nimmst.':'Gut, dass wir im Austausch bleiben.'},
        {key:'praise',label:'Leistung anerkennen',delta:(t.ema>=t.expected-0.1&&current>=60)?3:-1,text:(t.ema>=t.expected-0.1&&current>=60)?'Das Lob motiviert mich.':'Ich brauche eher eine ehrliche Perspektive als Lob.'},
        {key:'role',label:'Rolle ehrlich besprechen',delta:unhappy?(trait==='pro'||trait==='loyal'?1:-2):2,text:unhappy?'Ich verstehe deine Sicht, will aber mehr spielen.':'Ich weiß, woran ich bin. Das hilft mir.'}
    ];
}
function resolvePlayerTalk(pid,key){
    const p=getClubPlayers().find(x=>x.id===pid);
    const status=playerTalkStatus(p);
    if(!status.ok)return {ok:false,reason:status.reason};
    const choice=getPlayerTalkChoices(p).find(x=>x.key===key);
    if(!choice)return {ok:false,reason:'Ungültiges Gespräch.'};
    const before=currentMotivationFloat(p);
    adjustPlayerMotivation(p,choice.delta);
    const result={pid,key,tick:Number(GameState.meta.tick)||0,date:GameState.meta.currentDate||null,
        delta:Math.round((currentMotivationFloat(p)-before)*100)/100,text:choice.text};
    const history=getPlayerTalkHistory();history.unshift(result);if(history.length>80)history.length=80;
    // Keine erfundenen Einsatzversprechen und kein sofortiges Löschen von Wechselwünschen.
    return {ok:true,...result};
}
function getDressingRoomHierarchy(squad=getClubPlayers()) {
    const cap=GameState.captain?.captainId,vice=GameState.captain?.viceId;
    const eligible=squad.filter(p=>!p.pendingMove);
    const ranked=eligible.slice().sort((a,b)=>captainCandidateScore(b)-captainCandidateScore(a)||String(a.id).localeCompare(String(b.id)));
    const lead=ranked.filter(p=>!p.loanFrom);
    const leaders=[...new Set([cap,vice,...lead.map(p=>p.id)])].filter(id=>eligible.some(p=>p.id===id)).slice(0,Math.min(3,eligible.length));
    return eligible.map(p=>({p,role:p.id===cap?'captain':p.id===vice?'vice':leaders.includes(p.id)?'leader':(p.age||25)<=21?'talent':(p.age||25)>=29?'veteran':'member',influence:leaders.includes(p.id)?3:1}));
}
function getDressingRoomClimate(squad=getClubPlayers()){
    const hierarchy=getDressingRoomHierarchy(squad);
    const total=hierarchy.reduce((s,x)=>s+x.influence,0);
    const mood=total?hierarchy.reduce((s,x)=>s+currentMotivationFloat(x.p)*x.influence,0)/total:78;
    const unrest=hierarchy.filter(x=>x.p.wantsOut||(x.p.unhappyWeeks||0)>=3&&currentMotivationFloat(x.p)<55);
    const score=Math.round(Math.max(0,Math.min(100,mood-Math.min(12,unrest.reduce((s,x)=>s+x.influence*2,0)))));
    return {score,hierarchy,unrest,leaders:hierarchy.filter(x=>x.influence===3)};
}
function getDressingRoomTargetFactor(climate){
    return Math.max(-3,Math.min(2,Math.round((climate.score-70)/12)));
}
function ensureLifeInitialized() {
    ensureFans();
    ensureSeasonEvents();
    if (!GameState.transferRecords) {
        GameState.transferRecords = {};
        (GameState.transferNews || []).forEach(t => {
            const lg = GameState.clubs[t.toId]?.leagueId;
            if (lg && t.fee > (GameState.transferRecords[lg] || 0)) GameState.transferRecords[lg] = t.fee;
        });
    }
}

// transfers.js
function getTransferDateISO() {
    return GameState.meta.currentDate || getCurrentGameDate();
}
function getTransferWindow(iso = getTransferDateISO()) {
    const d = fromISODate(iso);
    const m = d.getMonth() + 1;
    const y = d.getFullYear();
    if (m === 7 || m === 8) return { open: true, key: `${y}S`, label: 'Sommerfenster', closesISO: `${y}-08-31`, nextOpenISO: null };
    if (m === 1) return { open: true, key: `${y}W`, label: 'Winterfenster', closesISO: `${y}-01-31`, nextOpenISO: null };
    const nextOpenISO = (m >= 2 && m <= 6) ? `${y}-07-01` : `${y + 1}-01-01`;
    return { open: false, key: null, label: 'geschlossen', closesISO: null, nextOpenISO };
}
function isTransferWindowOpen(iso) {
    return getTransferWindow(iso).open;
}
function ensureTransferState() {
    if (!Array.isArray(GameState.pendingTransfers)) GameState.pendingTransfers = [];
}
function getAgentFee(fee) {
    return fee > 0 ? Math.max(25000, Math.round((fee * 0.08) / 25000) * 25000) : 0;
}
function getSigningTotalCost(fee, bonus = 0) {
    return (fee || 0) + getAgentFee(fee || 0) + (bonus || 0);
}
function executeUserSigning(p, fee, salary, years, bonus) {
    const club = GameState.clubs[GameState.activeClubId];
    const fromClubId = p.clubId;
    const oldClubName = fromClubId === 'free' ? 'vereinslos' : (GameState.clubs[fromClubId]?.name || '');
    const agentFee = getAgentFee(fee);
    bookMoney('transfersOut', -(fee + bonus));
    if (agentFee > 0) bookMoney('agents', -agentFee);
    if (fromClubId && fromClubId !== 'free' && GameState.clubs[fromClubId]) {
        GameState.clubs[fromClubId].budget += fee;
    }
    movePlayerToClub(p, GameState.activeClubId);
    p.salary = salary;
    p.contractUntil = getCurrentSeasonEndYear() + years;
    p.seasonApps = 0;
    p.seasonMinutes = 0;
    p.seasonGoals = 0;
    p.seasonCleanSheets = 0;
    p.motivation = 88;
    p.talent = computeDefaultTalent(p);
    p.pendingMove = false;
    if (fee > 0) recordTransferNews(p, fromClubId, GameState.activeClubId, fee);
    addInbox('✍️', `Neuzugang: ${p.name}`, `${p.name} (${p.pos}, ${p.rating.toFixed(1)}) kommt von ${oldClubName}. Ablöse: ${fee === 0 ? 'ablösefrei' : formatMoneyShort(fee)}${agentFee ? ` (+ ${formatMoneyShort(agentFee)} Beraterhonorar)` : ''}, Gehalt: ${formatMoneyShort(salary)}/J. bis ${p.contractUntil}.`, 'transfer');
    setStatus(`Transfer perfekt: ${p.name} wechselt zu ${club.name}!`);
    return true;
}
let pendingTransfersRunning = false;
function executePendingTransfers() {
    if (pendingTransfersRunning) return;
    pendingTransfersRunning = true;
    try { return executePendingTransfersInner(); }
    finally { pendingTransfersRunning = false; }
}
function executePendingTransfersInner() {
    ensureTransferState();
    if (GameState.pendingTransfers.length === 0) return;
    const iso = getTransferDateISO();
    if (!isTransferWindowOpen(iso)) return;
    const due = GameState.pendingTransfers.filter(pt => !pt.executeFrom || iso >= pt.executeFrom);
    if (due.length === 0) return;
    const uid = GameState.activeClubId;
    const processedIds = new Set();
    due.forEach(pt => {
        if (pt.id && processedIds.has(pt.id)) return;
        if (pt.id) processedIds.add(pt.id);
        const p = GameState.players.find(x => x.id === pt.playerId);
        if (p) p.pendingMove = false;
        if (!p) return;
        if (pt.dir === 'in') {
            const club = GameState.clubs[uid];
            if (p.clubId !== pt.fromId) {
                addInbox('❌', `Transfer geplatzt: ${p.name}`, `${p.name} steht bei ${getAnyClubName(pt.fromId)} nicht mehr unter Vertrag – der vereinbarte Wechsel ist hinfällig.`, 'transfer');
            } else if (club.budget < getSigningTotalCost(pt.fee, pt.bonus)) {
                addInbox('❌', `Transfer geplatzt: ${p.name}`, `Zum Fensterstart fehlte das Geld: Benötigt ${formatMoneyShort(getSigningTotalCost(pt.fee, pt.bonus))} (inkl. Beraterhonorar), Budget ${formatMoneyShort(club.budget)}. ${getAnyClubName(pt.fromId)} hat den Deal abgesagt.`, 'transfer');
} else if (getClubPlayers().length >= MAX_SQUAD_USER) {
                addInbox('❌', `Transfer geplatzt: ${p.name}`, `Dein Kader war zum Fensterstart voll (${MAX_SQUAD_USER} Spieler) – der Wechsel konnte nicht vollzogen werden.`, 'transfer');
            } else {
                executeUserSigning(p, pt.fee, pt.salary, pt.years, pt.bonus);
            }
          } else if (pt.dir === 'loanIn') {
              const club = GameState.clubs[uid];
              if (p.clubId !== pt.fromId) addInbox('❌', `Leihe geplatzt: ${p.name}`, `${p.name} steht bei ${getAnyClubName(pt.fromId)} nicht mehr unter Vertrag – die vereinbarte Leihe ist hinfällig.`, 'transfer');
                else if (club.budget < pt.fee + (pt.bonus || 0)) addInbox('❌', `Leihe geplatzt: ${p.name}`, `Zum Fensterstart fehlte das Geld für Leihgebühr und Leihprämie (${formatMoneyShort(pt.fee + (pt.bonus || 0))}).`, 'transfer');
              else if (getClubPlayers().length >= MAX_SQUAD_USER) addInbox('❌', `Leihe geplatzt: ${p.name}`, `Dein Kader war zum Fensterstart voll (${MAX_SQUAD_USER} Spieler).`, 'transfer');
                else executeLoanIn(p, { fee: pt.fee, share: pt.share, option: pt.option, optionPrice: pt.optionPrice, raise: pt.raise || 0, bonus: pt.bonus || 0, fromId: pt.fromId });
            } else if (pt.dir === 'aiLoan') {
                if (p.clubId === pt.fromId && GameState.clubs[pt.toId] && getClubPlayers(pt.toId).length < MAX_SQUAD_SIZE) {
                    executeRivalLoan(p, { clubId: pt.toId, fee: pt.fee, share: pt.share, salary: pt.salary }, pt.fromId);
                }
            } else if (pt.dir === 'ai') {
              executeAiSigning(pt, p);
          } else if (pt.dir === 'out') {
              if (p.clubId !== uid) return;
            const buyer = GameState.clubs[pt.toId];
            if (!completePlayerSale(p, pt.toId, pt.fee)) {
                p.pendingMove = false;
                addInbox('❌', `Verkauf geplatzt: ${p.name}`, `${buyer?.name || "Der Käufer"} konnte den Wechsel zum Fensterstart nicht abschließen. ${p.name} bleibt bei dir und kann wieder auf die Transferliste.`, 'transfer');
                return;
            }
            addInbox('✅', `Wechsel vollzogen: ${p.name}`, `${p.name} ist jetzt offiziell bei ${getAnyClubName(pt.toId)}. Ablöse: ${formatMoneyShort(pt.fee)}.`, 'transfer');
        }
    });
    GameState.pendingTransfers = GameState.pendingTransfers.filter(pt => !due.includes(pt));
    ensureValidSquadAssignment();
}
function aiListingWeight(p, club, squad, core, seasonEnd) {
    let w = 0.02;
    if (!core.has(p.id)) w += 0.30;
    const age = p.age || 25;
    if (age >= 31) w += 0.20;
    if (age >= 33) w += 0.20;
    if ((p.contractUntil || seasonEnd + 1) <= seasonEnd) w += 0.30;       // Vertrag läuft aus
    else if (p.contractUntil === seasonEnd + 1) w += 0.06;
    if ((club.budget || 0) < 0) w += 0.12;                                // Geldnot
    if ((p.motivation || 78) < 55) w += 0.10;                             // unzufrieden
    if (club && aiIsSurplus(squad, p)) w += 0.45;      // v1.35: überzählig auf der Position
    return w;
}
function aiListingTarget(club, sq) {
    let t = 1 + Math.floor(Math.random() * 3);                            // 1–3
    if (sq.length >= 23) t += 1;
    if ((club.budget || 0) < 0) t += 1;
    return Math.min(5, t);
}
function updateAiTransferListings(big = false) {
    const uid = GameState.activeClubId;
    const tick = GameState.meta.tick || 0;
    const seasonEnd = getCurrentSeasonEndYear();
    const newlyListed = [];
    const byClub = new Map();
    GameState.players.forEach(p => {
        if (p.clubId === 'free' || p.clubId === uid || !GameState.clubs[p.clubId]) return;
        let arr = byClub.get(p.clubId);
        if (!arr) { arr = []; byClub.set(p.clubId, arr); }
        arr.push(p);
        // Abgelaufene Listungen entfernen (der Verein behält den Spieler)
        if (p.aiListed && tick >= (p.aiUntil || 0)) { p.aiListed = false; p.aiUntil = undefined; }
    });
    byClub.forEach((sq, cid) => {
        const club = GameState.clubs[cid];
        if (sq.length <= 16) return;
        const listed = sq.filter(p => p.aiListed).length;
        const target = aiListingTarget(club, sq);
        if (listed >= target) return;
        if (!big && Math.random() > 0.40) return;
        const sorted = [...sq].sort((a, b) => b.rating - a.rating);
        const core = new Set(sorted.slice(0, 13).map(p => p.id));
        const pool = sq.filter(p => !p.aiListed && !p.pendingMove && !p.loanFrom);
        let add = big ? target - listed : 1;
        while (add-- > 0 && pool.length > 0) {
            const p = pickWeighted(pool, x => aiListingWeight(x, club, sq, core, seasonEnd));
            pool.splice(pool.indexOf(p), 1);
            p.aiListed = true;
            p.aiUntil = tick + 6 + Math.floor(Math.random() * 6);
            newlyListed.push(p);
        }
    });
    // Hinweis im Postfach: ein interessanter Neuzugang auf der Liste (höchstens einer pro Runde)
    if (!big && newlyListed.length > 0 && Math.random() < 0.40) {
        const myAvg = getClubTop11Strength(uid);
        // v1.29: nur melden, wenn er eine Lücke schließt (Mannschaftsteil dünn besetzt oder er wäre dort Stammspieler)
        const mySq = getClubPlayers(uid);
        const fits = (p) => {
            const g = POS_GROUP_OF[p.pos] || 'MID';
            const inG = mySq.filter(x => (POS_GROUP_OF[x.pos] || 'MID') === g).sort((a, b) => b.rating - a.rating);
            const need = (GROUP_STARTERS[g] || 2);
            return inG.length < need + 1 || p.rating > ((inG[need - 1] || {}).rating || 0) + 0.1;
        };
        const hot = newlyListed.filter(p => p.rating >= myAvg - 0.3 && (p.age || 25) <= 33 && fits(p)).sort((a, b) => b.rating - a.rating)[0];
        if (hot) {
            addInbox('📋', `Transferliste: ${hot.name} zu haben`, `${getAnyClubName(hot.clubId)} bietet ${hot.name} (${hot.pos}, ${hot.rating.toFixed(1)}, ${hot.age} J.) zum Verkauf an – Ablöse ca. ${formatMoneyShort(calculateTransferFee(hot))}.${isTransferWindowOpen() ? '' : ' Das Fenster ist zu: Bei Einigung gibt es einen Vorvertrag, der Wechsel erfolgt zum Fensterstart.'} Du findest ihn unter 👥 KADER → TRANSFERMARKT.`, 'transfer');
        }
    }
    return newlyListed;
}
function ensureAiListingsSeeded() {
    if (GameState.meta.aiListSeeded === GameState.meta.season && GameState.players.some(p => p.aiListed)) return;
    GameState.meta.aiListSeeded = GameState.meta.season;
    updateAiTransferListings(true);
}
function onTransferClockAdvance(oldISO, newISO) {
    const wOld = oldISO ? getTransferWindow(oldISO) : { open: false, key: null };
    const wNew = getTransferWindow(newISO);
    if (wNew.open && (!wOld.open || wOld.key !== wNew.key)) {
        updateAiTransferListings(true);
        const top = GameState.players.filter(p => p.aiListed && !p.pendingMove).sort((a, b) => b.rating - a.rating).slice(0, 5)
            .map(p => `${p.name} (${p.pos}, ${p.rating.toFixed(1)}) – ${getAnyClubName(p.clubId)}`);
        addInbox('🟢', `Transferfenster geöffnet (${wNew.label})`, `Bis zum ${formatGameDate(wNew.closesISO, true)} können Transfers vollzogen werden. ${GameState.players.filter(p => p.aiListed).length} Spieler anderer Vereine stehen zum Verkauf.${top.length ? '\nDie Stärksten:\n' + top.join('\n') : ''}\nVereinbarte Vorverträge werden jetzt ausgeführt.`, 'transfer');
    }
    if (!wNew.open && wOld.open) {
        addInbox('🔴', 'Transferfenster geschlossen', `Das ${wOld.label || 'Transferfenster'} ist zu. Wechsel sind erst wieder ab dem ${formatGameDate(wNew.nextOpenISO, true)} möglich. Verhandeln kannst du aber weiter: Spieler auf dem Transfermarkt oder über die Tabelle (Kader anderer Vereine) – bei Einigung gibt es einen Vorvertrag.`, 'transfer');
    }
    executePendingTransfers();
}
function getTransferPriority(p) {
    const trait=getPlayerTrait(p), age=Number(p.age)||25;
    if(trait==='diva')return {key:'salary',label:'Gehalt',salary:0.70,prestige:0.18,playtime:0.12};
    if(trait==='loyal')return {key:'loyal',label:'Vereinsbindung',salary:0.38,prestige:0.25,playtime:0.37};
    if(age<=22||trait==='pro')return {key:'playtime',label:'Einsatzzeiten',salary:0.35,prestige:0.20,playtime:0.45};
    if(trait==='leader'||trait==='clutch')return {key:'ambition',label:'Sportliche Perspektive',salary:0.38,prestige:0.42,playtime:0.20};
    return {key:'balanced',label:'Ausgewogen',salary:0.55,prestige:0.25,playtime:0.20};
}
function getTransferOutlook(p,clubId=GameState.activeClubId) {
    const club=GameState.clubs[clubId],from=GameState.clubs[p.clubId];
    if(!club)return {playtime:0,progress:0,loyalty:0,adjustment:0};
    const group=POS_GROUP_OF[p.pos]||'MID',need=GROUP_STARTERS[group]||2;
    const better=getClubPlayers(clubId).filter(x=>x.id!==p.id&&(POS_GROUP_OF[x.pos]||'MID')===group&&x.rating>=p.rating).length;
    const playtime=better<need?1:better>need?-1:0;
    const tier=GameState.leagues[club.leagueId]?.tier||1;
    const oldTier=from?(GameState.leagues[from.leagueId]?.tier||1):tier;
    const progress=from?Math.max(-1,Math.min(1,(getClubTop11Strength(clubId)-getClubTop11Strength(from.id))*0.6+(oldTier-tier)*0.45+(getClubReputation(clubId)-getClubReputation(p.clubId))*0.006)):0;
    const loyalty=getPlayerTrait(p)==='loyal'&&from&&from.id!==clubId&&!p.aiListed?0.07:0;
    const priority=getTransferPriority(p);
    const adjustment=Math.max(-0.09,Math.min(0.13,loyalty-playtime*priority.playtime*0.16-progress*priority.prestige*0.16));
    return {playtime,progress,loyalty,adjustment};
}
function executeAiDeal(p, rival, fromId) {
    const buyer = GameState.clubs[rival.clubId];
    if (!buyer || !p || p.clubId!==fromId || fromId===rival.clubId || rival.clubId===GameState.activeClubId) return false;
    if(getClubPlayers(rival.clubId).length>=MAX_SQUAD_SIZE || p.loanFrom) return false;
    const fee = Number(rival.fee??0);
    if(!Number.isSafeInteger(fee)||fee<0||!Number.isFinite(rival.salary)||rival.salary<0) return false;
    if(fromId==='free' && fee!==0) return false;
    if(fromId!=='free'&&(!GameState.clubs[fromId]||fromId===GameState.activeClubId))return false;
    if(fromId!=='free' && p.pos==='TW' && getClubPlayers(fromId).filter(x=>x.pos==='TW').length<=1)return false;
    const seasonEnd = getCurrentSeasonEndYear();
    const paysFee = fromId !== 'free' && Boolean(GameState.clubs[fromId]);
    if (paysFee && fee > 0 && getAiTransferLiquidity(buyer).available < fee) return false;   // keine stille Ablöse-Kürzung mehr
    if (paysFee) {
        buyer.budget = (buyer.budget || 0) - fee;
        GameState.clubs[fromId].budget = (GameState.clubs[fromId].budget || 0) + fee;
    }
    movePlayerToClub(p, rival.clubId);
    p.contractUntil = seasonEnd + (rival.years || 3);
    p.salary = rival.salary;
    p.lastMoveSeason = GameState.meta.season + 'bid';
    recordTransferNews(p, fromId, rival.clubId, fee);
    return true;
}
function executeAiSigning(pt, p) {
    if (p.clubId !== pt.fromId) return;
    const buyer = GameState.clubs[pt.toId];
    if (!buyer || getClubPlayers(pt.toId).length >= MAX_SQUAD_SIZE) return;
    const ok = executeAiDeal(p, { clubId: pt.toId, fee: pt.fee, salary: pt.salary, years: pt.years }, pt.fromId);
    const myLeague = GameState.clubs[GameState.activeClubId] && GameState.clubs[GameState.activeClubId].leagueId;
    const relevant = buyer.leagueId === myLeague || (GameState.clubs[pt.fromId] && GameState.clubs[pt.fromId].leagueId === myLeague);
    if (!ok) {
        if (relevant) addInbox('📰', `Wechsel geplatzt: ${p.name}`, `${buyer.name} konnte die vereinbarte Ablöse für ${p.name} (${formatMoneyShort(pt.fee)}) zum Fensterstart nicht aufbringen – ${p.name} bleibt bei ${getAnyClubName(pt.fromId)}.`, 'transfer');
        return;
    }
    if (relevant) {
        addInbox('📰', `Wechsel vollzogen: ${p.name}`, `${p.name} (${p.pos}, ${p.rating.toFixed(1)}) ist jetzt offiziell bei ${buyer.name} (Ablöse ${pt.fee > 0 ? formatMoneyShort(pt.fee) : 'ablösefrei'}).`, 'transfer');
    }
}
function canCompletePlayerSale(player, buyerId, fee) {
    const buyer = GameState.clubs[buyerId];
    if (!buyer || buyerId === GameState.activeClubId || player?.clubId !== GameState.activeClubId ||
        player.loanFrom || !Number.isSafeInteger(fee) || fee <= 0) return false;
    const squad = getClubPlayers(buyerId);
    return squad.length < MAX_SQUAD_SIZE && getAiTransferLiquidity(buyer, squad).available >= fee;
}
function completePlayerSale(player, buyerId, fee) {
    if (!canCompletePlayerSale(player, buyerId, fee) || !bookMoney('transfersIn', fee)) return false;
    GameState.clubs[buyerId].budget -= fee;
    GameState.tactics.lineup = GameState.tactics.lineup.map(id => (id === player.id ? null : id));
    GameState.tactics.bench = GameState.tactics.bench.map(id => (id === player.id ? null : id));
    const seasonEnd = getCurrentSeasonEndYear();
    const fromId = player.clubId;
    movePlayerToClub(player, buyerId);
    player.contractUntil = Math.max(player.contractUntil || seasonEnd, seasonEnd + 2);
    player.salary = calculateExpectedSalary(player);
    if (fee > 0) recordTransferNews(player, fromId, buyerId, fee);
    GameState.transferOffers.forEach(o => {
        if (o.playerId === player.id && o.status === 'open') o.status = 'closed';
    });
    return true;
}
const POS_GROUP_OF = { TW: 'TW', IV: 'DEF', LV: 'DEF', RV: 'DEF', DM: 'MID', ZM: 'MID', OM: 'MID', LM: 'MID', RM: 'MID', LA: 'FWD', RA: 'FWD', ST: 'FWD' };
const GROUP_STARTERS = { TW: 1, DEF: 4, MID: 4, FWD: 2 };
function recordTransferNews(p, fromId, toId, fee) {
    if (!Array.isArray(GameState.transferNews)) GameState.transferNews = [];
    const entry = {
        name: p.name, pos: p.pos, rating: p.rating, age: p.age,
        from: fromId === 'free' ? 'vereinslos' : getAnyClubName(fromId),
        fromId, to: getAnyClubName(toId), toId, fee,
        date: GameState.meta.currentDate || getCurrentGameDate(),
        season: GameState.meta.season
    };
    GameState.transferNews.unshift(entry);
    if (GameState.transferNews.length > 80) GameState.transferNews.length = 80;
    updateStatisticsTransfer(entry);
    recordInternationalTransfer(entry,p.id);
    checkNewspaperTransfer(entry);
    chronicleTransfer(entry);                                      // v1.34: Rekordeinkauf/-verkauf
}

// loans.js
function getUserPayroll() {
    const uid = GameState.activeClubId;
    let total = 0;
    GameState.players.forEach(p => {
        const sal = p.salary || 0;
        if (p.clubId === uid) total += p.loanFrom ? sal * (typeof p.loanShare === 'number' ? p.loanShare : 1) : sal;
        else if (p.loanFrom === uid) total += sal * (1 - (typeof p.loanShare === 'number' ? p.loanShare : 0));
    });
    return total;
}
function loanOptionPrice(p, mult) {
    if (!mult) return null;
    const v = calculateMarketValue(p) * mult;
    return v >= 1000000 ? Math.round(v / 100000) * 100000 : Math.round(v / 50000) * 50000;
}
function executeLoanIn(p, d) {
    const uid = GameState.activeClubId;
    const owner = d.fromId || p.clubId;
    const seasonEnd = getCurrentSeasonEndYear();
    bookMoney('transfersOut', -(d.fee + (d.bonus || 0)));
    if (GameState.clubs[owner]) GameState.clubs[owner].budget = (GameState.clubs[owner].budget || 0) + d.fee;
    movePlayerToClub(p, uid);
    // Gehaltszulage gilt nur für die Leihe – beim Rückkehrer wird das alte Gehalt wiederhergestellt
    p.loanBaseSalary = p.salary;
    if (d.raise) p.salary = Math.round((p.salary || 0) * (1 + d.raise) / 10000) * 10000;
    p.loanFrom = owner;
    p.loanUntil = seasonEnd;
    p.loanShare = d.share;
    p.loanFee = d.fee;
    p.loanSince = GameState.meta.season;
    // vereinbarten Eurobetrag übernehmen; nur alte Vorverträge ohne Betrag rechnen ihn (einmalig) aus
    p.loanOption = typeof d.optionPrice === 'number' ? d.optionPrice : (d.option ? loanOptionPrice(p, d.option) : null);
    p.loanOptionWarned = false;
    p.motivation = 84;
    p.motF = undefined;
    p.pendingMove = false;
    addInbox('🔁', `Leihe: ${p.name}`, `${p.name} (${p.pos}, ${p.rating.toFixed(1)}) ist bis Saisonende von ${getAnyClubName(owner)} ausgeliehen.Leihgebühr ${formatMoneyShort(d.fee)}${d.bonus ? `, Leihprämie ${formatMoneyShort(d.bonus)}` : ''}, du zahlst ${Math.round(d.share * 100)}% des Gehalts (${formatMoneyShort(Math.round((p.salary || 0) * d.share))}/J.${d.raise ? `, inkl. ${Math.round(d.raise * 100)}% Zulage` : ''}).${p.loanOption ? ` Kaufoption: ${formatMoneyShort(p.loanOption)}.` : ''}`, 'transfer');
    setStatus(`🔁 Leihe perfekt: ${p.name} kommt von ${getAnyClubName(owner)}!`);
}
function executeRivalLoan(p, rival, ownerId) {
    const buyer = GameState.clubs[rival.clubId];
    const owner = GameState.clubs[ownerId];
    if (!buyer || !owner || p.clubId !== ownerId) return false;
    const fee = rival.fee || 0;
    if (!Number.isSafeInteger(fee) || fee < 0 || p.loanFrom || buyer.id === owner.id ||
        getClubPlayers(buyer.id).length >= MAX_SQUAD_SIZE ||
        (fee > 0 && getAiTransferLiquidity(buyer).available < fee)) {
        p.pendingMove = false;
        return false;
    }
    buyer.budget = (buyer.budget || 0) - fee;
    owner.budget = (owner.budget || 0) + fee;
    const baseSal = p.salary;
    movePlayerToClub(p, rival.clubId);
    p.loanBaseSalary = baseSal;
    p.salary = rival.salary || baseSal;
    p.loanFrom = ownerId;
    p.loanUntil = getCurrentSeasonEndYear();
    p.loanShare = rival.share;
    p.loanFee = fee;
    p.loanSince = GameState.meta.season;
    p.loanOption = null;
    p.aiListed = false;
    p.pendingMove = false;
    return true;
}

// stadium.js
function dayDiff(isoA, isoB) {
    return Math.round((fromISODate(isoB) - fromISODate(isoA)) / 86400000);
}
function migrateStadiumProject(proj) {
    if (proj.etaISO) return;
    const now = GameState.meta.currentDate || getCurrentGameDate();
    const remaining = Math.max(1, proj.remainingMatchdays || 1);
    proj.startISO = now;
    proj.totalDays = remaining * 14;
    proj.etaISO = toISODate(addDaysDate(fromISODate(now), remaining * 14));
    proj.log = proj.log || [];
}
function processStadiumProject() {
    const proj = GameState.stadiumProject;
    if (!proj) return;
    const club = GameState.clubs[proj.clubId];
    if (!club) { GameState.stadiumProject = null; return; }
    migrateStadiumProject(proj);
    const now = GameState.meta.currentDate || getCurrentGameDate();
    if (now < proj.etaISO) return;
    ensureClubStadiumInitialized();
    const st = club.stadium;
    if (proj.type === 'standing') {
        st.standing = (st.standing || 0) + proj.amount;
        st.capacity = (st.capacity || 0) + proj.amount;
    } else if (proj.type === 'seated') {
        st.seated = (st.seated || 0) + proj.amount;
        st.capacity = (st.capacity || 0) + proj.amount;
    } else if (proj.type === 'roof') st.roof = true;
    else if (proj.type === 'vip') st.vipLevel = (st.vipLevel || 0) + 1;
    else if (proj.type === 'heating') st.heating = true;
    const delays = (proj.log || []).reduce((s, l) => s + l.days, 0);
    addInbox('🏗️', 'Stadionausbau abgeschlossen', `Die Bauarbeiten sind beendet: „${proj.title}“ ist ab sofort in Betrieb – Eröffnung am ${formatGameDate(proj.etaISO, true)}. Kapazität: ${(st.capacity || 0).toLocaleString('de-DE')} Plätze.${delays !== 0 ? ` Durch Vorkommnisse auf der Baustelle hat sich die Bauzeit insgesamt um ${delays > 0 ? '+' : ''}${delays} Tage verändert.` : ''}`, 'stadium', proj.etaISO);
    changeFanMood(2, 'Stadionausbau eröffnet');
    GameState.stadiumProject = null;
}

// finance.js
function getStadiumUpkeep(club) {
    const st = (club && club.stadium) || {};
    const lg = club ? GameState.leagues[club.leagueId] : null;
    const tier = (lg && lg.tier) || 1;
    const cap = st.capacity || 20000;
    const perSeat = tier === 1 ? 150 : (tier === 2 ? 60 : 25);
    return Math.round(cap * perSeat + (st.vipLevel || 0) * cap * 20 + (st.roof ? 400000 : 0) + (st.heating ? 150000 : 0));
}
function getAnnualOperatingCosts(clubId) {
    const club = GameState.clubs[clubId];
    const tier = GameState.leagues[club?.leagueId]?.tier || 1;
    const base = tier === 1 ? 9000000 : (tier === 2 ? 3000000 : 900000);
    return base + getStadiumUpkeep(club);
}
function estimateClubSeasonRevenue(club, rank) {
    const lid = club.leagueId;
    const lg = GameState.leagues[lid];
    const tier = (lg && lg.tier) || 1;
    const mds = getLeagueTotalMatchdays(lid);
    const home = Math.ceil(mds / 2);
    const avg = getClubAverageRating(club.id);
    const cap = (club.stadium && club.stadium.capacity) || 20000;
    const occ = Math.max(0.5, Math.min(1.0, (tier === 1 ? 0.84 : 0.74) + (avg - (tier === 1 ? 7.0 : 6.2)) * 0.03));
    const price = tier === 1 ? 28 : 19;
    const cal = getRevCalib(club.id);
    const tickets = cap * occ * (price * 1.0725 + (tier === 1 ? 9 : 6)) * home * cal;
    const scale = tier === 1 ? Math.max(0.8, Math.pow(avg / 7.0, 6) * 1.2) : (tier === 2 ? Math.max(0.3, (avg / 6.5) * 0.45) : 0.15);
    const sponsors = (320000 * scale * mds + 160000 * scale * home + 140000 * scale * mds) * cal;
    return getAnnualTvMoney(lid, rank, club.id) + getAnnualMerchMoney(club.id) + tickets + sponsors;
}
function estimateClubSeasonCosts(club, payroll) {
    const lg = GameState.leagues[club.leagueId];
    const tier = (lg && lg.tier) || 1;
    const staff = tier === 1 ? 5500000 : (tier === 2 ? 1500000 : 400000);
    const matchCosts = tier === 1 ? 3600000 : (tier === 2 ? 1300000 : 400000);
    return payroll * 1.10 + staff + getAnnualOperatingCosts(club.id) + matchCosts;
}
function aiTransferLiquidity(budget,payroll,tier,lastNet=0){
    const cash=Number.isFinite(budget)?budget:0;
    const wages=Math.max(0,Number.isFinite(payroll)?payroll:0);
    const loss=Math.max(0,-(Number.isFinite(lastNet)?lastNet:0));
    const reserve=Math.ceil(wages*(tier>=2?0.10:0.075)+loss*0.25);
    return {reserve,available:Math.max(0,Math.floor(cash-reserve))};
}
function getAiTransferLiquidity(club, squad = getClubPlayers(club.id)) {
    const payroll=squad.reduce((sum,p)=>sum+Math.max(0,Number.isFinite(p.salary)?p.salary:0),0);
    const tier=GameState.leagues[club.leagueId]?.tier||1;
    return aiTransferLiquidity(club.budget,payroll,tier,club.aiFinanceHistory?.[0]?.net);
}
let REV_CALIB_RAW = false;
function getRevCalib(clubId) {
    if (!GameState.meta.revCalib) computeRevenueCalibration();
    const base = (clubId && GameState.meta.revCalib && GameState.meta.revCalib[clubId]) || 1;
    // Schwierigkeitsstufe wirkt nur auf die Einnahmen deines Vereins
    return (!REV_CALIB_RAW && clubId === GameState.activeClubId) ? base * getDifficulty().rev : base;
}
function computeRevenueCalibration() {
    REV_CALIB_RAW = true;
    try { computeRevenueCalibrationInner(); } finally { REV_CALIB_RAW = false; }
    return GameState.meta.revCalib;
}
function computeRevenueCalibrationInner() {
    GameState.meta.revCalib = {}; // währenddessen ist der Faktor überall 1
    const result = {};
    const payrollByClub = new Map();
    GameState.players.forEach(p => {
        if (!p.clubId || p.clubId === 'free') return;
        payrollByClub.set(p.clubId, (payrollByClub.get(p.clubId) || 0) + (p.salary || 0));
    });
    Object.values(GameState.leagues).forEach(lg => {
        const clubs = Object.values(GameState.clubs).filter(c => c.leagueId === lg.id);
        if (clubs.length < 4) return;
        const ranked = [...clubs].sort((a, b) => getClubTop11Strength(b.id) - getClubTop11Strength(a.id));
        ranked.forEach((c, i) => {
            const rev = estimateClubSeasonRevenue(c, i + 1);
            const cost = estimateClubSeasonCosts(c, payrollByClub.get(c.id) || 0);
            // Ziel: Grundlinie bei ca. -4% – wer klug wirtschaftet und Erfolg hat, schafft das Plus
            result[c.id] = Math.max(0.5, Math.min(1.6, parseFloat(((cost * 0.96) / Math.max(1, rev)).toFixed(3))));
        });
    });
    GameState.meta.revCalib = result;
    return result;
}
function ensureFinanceLedger() {
    const club = GameState.clubs[GameState.activeClubId];
    if (!GameState.finance || GameState.finance.season !== GameState.meta.season) {
        const prev = GameState.finance && GameState.finance.season ? GameState.finance : null;
        GameState.finance = {
            season: GameState.meta.season,
            items: {},
            incomeItems: {},
            expenseItems: {},
            openingBalance: club ? club.budget : 0,
            lastSeason: prev ? { season: prev.season, items: prev.items, incomeItems: prev.incomeItems, expenseItems: prev.expenseItems, grossHistoryIncomplete: prev.grossHistoryIncomplete, openingBalance: prev.openingBalance } : (GameState.finance?.lastSeason || null)
        };
    }
    // Ältere Spielstände: Anfangsbestand aus aktuellem Kontostand zurückrechnen
    if (typeof GameState.finance.openingBalance !== 'number' && club) {
        const sum = Object.values(GameState.finance.items || {}).reduce((s, v) => s + v, 0);
        GameState.finance.openingBalance = club.budget - sum;
    }
    const f = GameState.finance;
    if (!f.incomeItems || !f.expenseItems) {
        f.incomeItems = {}; f.expenseItems = {};
        for (const [k,v] of Object.entries(f.items || {})) {
            if (Number.isFinite(v) && v > 0) f.incomeItems[k] = v;
            if (Number.isFinite(v) && v < 0) f.expenseItems[k] = v;
        }
        f.grossHistoryIncomplete = true;
    }
    return f;
}
function movePlayerToClub(p, clubId) {
    // Trainingsstand gilt nur im eigenen Verein – beim Abgang löschen (hält den Spielstand klein)
    if (p.clubId === GameState.activeClubId && clubId !== GameState.activeClubId) delete p.tr;
    if (p.clubId !== clubId) {
        p.clubApps = 0;
        p.clubGoals = 0;
        p.clubSince = GameState.meta.season;
    }
    // v1.34: Eingewöhnung – Neuzugänge des eigenen Vereins starten niedrig, Abgänge verlieren den Wert
    if (clubId === GameState.activeClubId && p.clubId !== clubId) chemOnJoin(p);
    else if (p.clubId === GameState.activeClubId && clubId !== p.clubId) delete p.chem;
    clubIndexMove(p, p.clubId, clubId);
    p.clubId = clubId;
    p.transferListed = false;
    p.askingMult = 1;
    p.aiListed = false;
    p.aiUntil = undefined;
    p.pendingMove = false;
    // Motivation 2.0: Neustart beim neuen Verein (kurze Eingewöhnung ohne Einsatzzeit-Strafe)
    p.playEma = undefined;
    p.unhappyWeeks = 0;
    p.wantsOut = false;
    p.joinedTick = GameState.meta.tick || 0;
}
function bookMoney(cat, amount, clubId = GameState.activeClubId, eventKey = null) {
    const club = GameState.clubs[clubId];
    if (!club || !Number.isFinite(amount) || !Number.isFinite(club.budget)) return false;
    const delta = Math.round(amount);
    if (!Number.isSafeInteger(delta) || !Number.isSafeInteger(club.budget + delta)) return false;
    if (!delta) return true;
    const f = clubId === GameState.activeClubId ? ensureFinanceLedger() : null;
    const key = Object.prototype.hasOwnProperty.call(FINANCE_CATEGORIES, cat) ? cat : 'other';
    const bookingId = eventKey === null ? null : JSON.stringify([clubId, key, eventKey]);
    if (f && bookingId && f.bookedEvents?.[bookingId]) return true;
    if (f) {
        const gross = delta > 0 ? f.incomeItems : f.expenseItems;
        const net = (f.items[key] || 0) + delta;
        const total = (gross[key] || 0) + delta;
        if (!Number.isSafeInteger(net) || !Number.isSafeInteger(total)) return false;
        f.items[key] = net;
        gross[key] = total;
        if (bookingId) { if (!f.bookedEvents) f.bookedEvents = {}; f.bookedEvents[bookingId] = true; }
    }
    club.budget += delta;
    return true;
}
function getAnnualTvMoney(leagueId, rank, clubId) {
    return getRawTvMoney(leagueId, rank) * getRevCalib(clubId);
}
function getRawTvMoney(leagueId, rank) {
    const tier = GameState.leagues[leagueId]?.tier || 1;
    const n = Math.max(2, Object.values(GameState.clubs).filter(c => c.leagueId === leagueId).length);
    const pos = Math.max(0, Math.min(1, (n - rank) / (n - 1)));
    if (tier === 1) return 20000000 + 46000000 * pos;
    if (tier === 2) return 9000000 + 12000000 * pos;
    return 2500000 + 3000000 * pos;
}
function getAnnualMerchMoney(clubId, seasonEnd = null) {
    const club = GameState.clubs[clubId];
    const tier = GameState.leagues[club?.leagueId]?.tier || 1;
    const avg = getClubAverageRating(clubId);
    const base = tier === 1 ? 12000000 : (tier === 2 ? 2500000 : 800000);
    let v = base * Math.pow(avg / 7.0, 6);
    if (clubId === GameState.activeClubId) {
        v *= getFanMerchMult() * getPressMerchMult();
        const kit = getSponsorDealForSeason('kit', seasonEnd);
        if (Number.isFinite(kit?.share)) v *= 1 + Math.max(0, Math.min(0.30, kit.share));
    }
    return v * getRevCalib(clubId);
}
function getFinanceLimits(club) {
    const tier = GameState.leagues[club?.leagueId]?.tier || 1;
    const warn = tier === 1 ? -10000000 : (tier === 2 ? -3000000 : -1000000);
    return { warn, embargo: warn * 2.5 };
}
function getFinanceStatus(clubId = GameState.activeClubId) {
    const club = GameState.clubs[clubId];
    if (!club) return { key: 'ok', label: 'Solide', icon: '🟢' };
    const lim = getFinanceLimits(club);
    const b = club.budget || 0;
    if (b < lim.embargo) return { key: 'embargo', label: 'Kritisch – Transfersperre', icon: '🔴', lim };
    if (b < lim.warn) return { key: 'warn', label: 'Angespannt', icon: '🟠', lim };
    if (b < 0) return { key: 'minus', label: 'Im Minus (Zinsen)', icon: '🟡', lim };
    return { key: 'ok', label: 'Solide', icon: '🟢', lim };
}
function processFinanceHealth(newISO) {
    const club = GameState.clubs[GameState.activeClubId];
    if (!club) return;
    const st = getFinanceStatus();
    const prev = GameState.meta.finStatus || 'ok';
    const order = { ok: 0, minus: 1, warn: 2, embargo: 3 };
    if (st.key !== prev) {
        GameState.meta.finStatus = st.key;
        if (order[st.key] > order[prev]) {
            if (st.key === 'warn') {
                addInbox('🟠', 'Finanzen angespannt', `Der Kontostand (${formatMoneyShort(club.budget)}) liegt unter ${formatMoneyShort(st.lim.warn)}. Das Präsidium erwartet Einsparungen. Fällt er unter ${formatMoneyShort(st.lim.embargo)}, folgt eine Transfersperre.`, 'board', newISO);
                changeBoardMood(-3, 'Finanzen angespannt');
            } else if (st.key === 'embargo') {
                addInbox('🔴', 'TRANSFERSPERRE verhängt', `Der Kontostand (${formatMoneyShort(club.budget)}) ist unter ${formatMoneyShort(st.lim.embargo)} gefallen. Bis zur Sanierung sind keine Ablöse- oder Leihgeschäfte möglich – nur ablösefreie Spieler. Spielerverkäufe helfen.`, 'board', newISO);
                changeBoardMood(-6, 'Transfersperre wegen Schulden');
                if (typeof changeFanMood === 'function') changeFanMood(-3, 'Finanzkrise im Verein');
            }
        } else if (prev === 'embargo') {
            addInbox('🟢', 'Transfersperre aufgehoben', `Der Kontostand liegt wieder bei ${formatMoneyShort(club.budget)} – Ablöse- und Leihgeschäfte sind wieder möglich.`, 'board', newISO);
            changeBoardMood(2, 'Finanzen stabilisiert');
        }
    }
    // Dauerkrise: jede Woche etwas Unruhe im Präsidium
    if (st.key === 'embargo') {
        const last = GameState.meta.finLastWeekly || '';
        if (!last || (fromISODate(newISO) - fromISODate(last)) >= 7 * 86400000) {
            GameState.meta.finLastWeekly = newISO;
            if (last) changeBoardMood(-1, 'Anhaltende Finanzkrise');
        }
    }
}

// staff.js
function getStaffQuality(role) {
    const s = GameState.staff && GameState.staff[role];
    return s ? (s.quality || 0) : 0;
}
function getStaffSalaryTierFactor() {
    const club = GameState.clubs[GameState.activeClubId];
    const lg = club ? GameState.leagues[club.leagueId] : null;
    return lg && (lg.tier || 1) > 1 ? 0.5 : 1.0;
}
function generateStaffCandidate(role, quality) {
    const fn = STAFF_FIRST_NAMES[Math.floor(Math.random() * STAFF_FIRST_NAMES.length)];
    const ln = STAFF_LAST_NAMES[Math.floor(Math.random() * STAFF_LAST_NAMES.length)];
    const base = STAFF_ROLES[role].baseSalary * getStaffSalaryTierFactor();
    // v1.30: Gehaltsforderung streut (±15 %), dazu Wunsch-Laufzeit
    const salary = Math.round((base * (0.45 + 0.35 * quality) * (0.85 + Math.random() * 0.30)) / 10000) * 10000;
    return {
        id: `staff_${role}_${Date.now().toString(36)}_${Math.floor(Math.random() * 1e5)}`,
        role,
        name: `${fn} ${ln}`,
        age: 30 + Math.floor(Math.random() * 34),
        quality,
        salary,
        prefYears: 1 + Math.floor(Math.random() * 3),
        since: GameState.meta.currentDate || null
    };
}
function randomStaffQuality() {
    const r = Math.random();
    return r < 0.20 ? 1 : (r < 0.50 ? 2 : (r < 0.80 ? 3 : (r < 0.95 ? 4 : 5)));
}
function ensureStaffOffersInitialized(force = false) {
    if (!Array.isArray(GameState.staffOffers)) GameState.staffOffers = [];
    if (!GameState.staff || typeof GameState.staff !== 'object') GameState.staff = {};
    if (force || GameState.staffOffersSeason !== GameState.meta.season) {
        GameState.staffOffers = [];
        GameState.staffOffersSeason = GameState.meta.season;
    }
    // Jede FREIE Stelle hat immer mindestens 2 Bewerber (auf 3 aufgefüllt). Besetzte Stellen brauchen keine Bewerber.
    Object.keys(STAFF_ROLES).forEach(role => {
        if (GameState.staff[role]) {
            GameState.staffOffers = GameState.staffOffers.filter(o => o.role !== role);
            return;
        }
        const n = GameState.staffOffers.filter(o => o.role === role).length;
        if (n < 2) for (let i = n; i < 3; i++) GameState.staffOffers.push(generateStaffCandidate(role, randomStaffQuality()));
    });
}
function processStaffApplicants(oldISO, newISO) {
    if (!GameState.activeClubId) return;
    ensureStaffOffersInitialized(false);
    const weeks = Math.max(1, Math.round((fromISODate(newISO) - fromISODate(oldISO)) / (7 * 86400000)));
    const fresh = [];
    Object.keys(STAFF_ROLES).forEach(role => {
        if (GameState.staff[role]) return;
        for (let w = 0; w < Math.min(weeks, 4); w++) {
            if (Math.random() >= 0.12) continue;
            // Kandidaten mit vereinbartem Vorstellungsgespräch ziehen nicht zurück
            const booked = new Set(ensureAgenda().filter(x => !x.done && x.playerId).map(x => x.playerId));
            const list = GameState.staffOffers.filter(o => o.role === role && !booked.has(o.id));
            if (list.length >= 3) {
                const leave = list.sort((a, b) => String(a.since || '').localeCompare(String(b.since || '')))[0];
                GameState.staffOffers = GameState.staffOffers.filter(o => o.id !== leave.id);
            }
            const c = generateStaffCandidate(role, randomStaffQuality());
            GameState.staffOffers.push(c);
            fresh.push(c);
        }
    });
    // Postfach nicht fluten: höchstens alle 3 Wochen eine Sammelmeldung
    const lastMsg = GameState.meta.lastStaffApplicantMsg || '';
    if (fresh.length && (!lastMsg || (fromISODate(newISO) - fromISODate(lastMsg)) >= 21 * 86400000)) {
        GameState.meta.lastStaffApplicantMsg = newISO;
        addInbox('📨', `${fresh.length} neue Bewerbung${fresh.length === 1 ? '' : 'en'} für den Stab`, `Neue Bewerber für deine freien Stellen:\n${fresh.map(c => `• ${STAFF_ROLES[c.role].icon} ${STAFF_ROLES[c.role].title}: ${c.name} (${c.age}) ${'★'.repeat(c.quality)} – ${formatMoneyShort(c.salary)}/J.`).join('\n')}\nZu finden unter ✍️ VERTRÄGE → STAB.`, 'staff', newISO);
    }
}

// sponsors.js
function ensureSponsorOffersInitialized(forceRegenerate = false) {
    if (!GameState.activeClubId) return;
    if (!forceRegenerate &&
        GameState.sponsors.clubId === GameState.activeClubId &&
        Array.isArray(GameState.sponsors.offersMain) && GameState.sponsors.offersMain.length > 0 &&
        Array.isArray(GameState.sponsors.offersBoards) && GameState.sponsors.offersBoards.length > 0) {
        return;
    }

    const club = GameState.clubs[GameState.activeClubId];
    const league = club ? GameState.leagues[club.leagueId] : null;
    const isTopTier = !league || (league.tier || 1) === 1;
    const squad = getClubPlayers();
    const avgStrength = squad.length > 0
        ? squad.reduce((sum, p) => sum + p.rating, 0) / squad.length
        : (isTopTier ? 7.2 : 6.2);

    const galaMult = GameState.preseason?.sponsorBonusMult || 1.0;
    // Größere / stärkere Vereine sind für Sponsoren deutlich attraktiver
    const scale = (isTopTier ? Math.max(0.8, Math.pow(avgStrength / 7.0, 6) * 1.2) : Math.max(0.3, (avgStrength / 6.5) * 0.45)) * galaMult * getRevCalib(club.id) * getSponsorFormFactor();
    const pickThree = (pool) => [...pool].sort(() => Math.random() - 0.5).slice(0, 3);

    const mainBrands = pickThree(SPONSOR_BRANDS_MAIN);
    const offersMain = mainBrands.map((b, idx) => {
        const basePerMatch = Math.round((320000 * scale) / 10000) * 10000;
        if (b.style === "Sicher") {
            return {
                id: `sp_main_${Date.now()}_${idx}`,
                slot: "main",
                name: b.name,
                sector: b.sector,
                style: b.style,
                perMatch: Math.round(basePerMatch * 1.15),
                winBonus: Math.round(basePerMatch * 0.25),
                signOnBonus: Math.round(basePerMatch * 2.2)
            };
        } else if (b.style === "Erfolg") {
            return {
                id: `sp_main_${Date.now()}_${idx}`,
                slot: "main",
                name: b.name,
                sector: b.sector,
                style: b.style,
                perMatch: Math.round(basePerMatch * 0.78),
                winBonus: Math.round(basePerMatch * 0.85),
                signOnBonus: Math.round(basePerMatch * 3.5)
            };
        } else {
            return {
                id: `sp_main_${Date.now()}_${idx}`,
                slot: "main",
                name: b.name,
                sector: b.sector,
                style: b.style,
                perMatch: basePerMatch,
                winBonus: Math.round(basePerMatch * 0.50),
                signOnBonus: Math.round(basePerMatch * 2.8)
            };
        }
    });

    const boardBrands = pickThree(SPONSOR_BRANDS_BOARDS);
    const offersBoards = boardBrands.map((b, idx) => {
        const baseHomeMatch = Math.round((160000 * scale) / 5000) * 5000;
        if (b.style === "Sicher") {
            return {
                id: `sp_brd_${Date.now()}_${idx}`,
                slot: "boards",
                name: b.name,
                sector: b.sector,
                style: b.style,
                perMatch: Math.round(baseHomeMatch * 1.15),
                winBonus: Math.round(baseHomeMatch * 0.20),
                signOnBonus: Math.round(baseHomeMatch * 1.8)
            };
        } else if (b.style === "Erfolg") {
            return {
                id: `sp_brd_${Date.now()}_${idx}`,
                slot: "boards",
                name: b.name,
                sector: b.sector,
                style: b.style,
                perMatch: Math.round(baseHomeMatch * 0.80),
                winBonus: Math.round(baseHomeMatch * 0.75),
                signOnBonus: Math.round(baseHomeMatch * 2.6)
            };
        } else {
            return {
                id: `sp_brd_${Date.now()}_${idx}`,
                slot: "boards",
                name: b.name,
                sector: b.sector,
                style: b.style,
                perMatch: baseHomeMatch,
                winBonus: Math.round(baseHomeMatch * 0.45),
                signOnBonus: Math.round(baseHomeMatch * 2.2)
            };
        }
    });

    GameState.sponsors.clubId = GameState.activeClubId;
    GameState.sponsors.offersMain = decorateSponsorOffers(offersMain);
    GameState.sponsors.offersBoards = decorateSponsorOffers(offersBoards);
    GameState.sponsors.offersKit = decorateSponsorOffers(generateKitOffers(scale));
    saveGame();
}
function generateKitOffers(scale) {
    const pick = [...SPONSOR_BRANDS_KIT].sort(() => Math.random() - 0.5).slice(0, 3);
    const base = Math.round((140000 * scale) / 5000) * 5000;
    return pick.map((b, idx) => {
        const m = b.style === 'Sicher' ? 1.15 : (b.style === 'Erfolg' ? 0.8 : 1.0);
        return {
            id: `sp_kit_${Date.now()}_${idx}`,
            slot: 'kit', name: b.name, sector: b.sector, style: b.style,
            perMatch: Math.round(base * m / 5000) * 5000,
            winBonus: Math.round(base * (b.style === 'Erfolg' ? 0.6 : 0.25) / 5000) * 5000,
            signOnBonus: Math.round(base * (b.style === 'Erfolg' ? 3.0 : 2.2) / 5000) * 5000
        };
    });
}
function isSponsorInSeason() {
    return GameState.meta.phase === 'season' || GameState.meta.phase === 'winter';
}
function getSponsorFormFactor() {
    const club = GameState.clubs[GameState.activeClubId];
    if (!club || !isSponsorInSeason() || (GameState.meta.matchday || 1) <= 3) return 1;
    let f = 1;
    try {
        const table = computeLeagueStandings(club.leagueId);
        const rank = table.findIndex(r => r.clubId === club.id) + 1;
        if (rank > 0 && table.length > 1) f += 0.12 - 0.24 * ((rank - 1) / (table.length - 1));
    } catch (e) { /* Tabelle noch nicht verfügbar */ }
    f += ((getFanMood() || 50) - 50) / 500;
    if (GameState.cups && GameState.cups.comps && Object.values(GameState.cups.comps).some(c => c.type === 'euro' && c.alive && c.alive[club.id])) f += 0.05;
    return Math.max(0.8, Math.min(1.2, f));
}
function decorateSponsorOffers(list) {
    const today = GameState.meta.currentDate || null;
    return (list || []).map(o => {
        const succ = o.slot === 'main' ? 2.5 : (o.slot === 'kit' ? 1.5 : (o.slot === 'boards' ? 1.0 : 0));
        return {
            ...o,
            successBonus: o.successBonus ?? Math.round((o.perMatch * succ * (o.style === 'Erfolg' ? 1.6 : 1)) / 10000) * 10000,
            expiresISO: o.expiresISO ?? (today && isSponsorInSeason() ? toISODate(addDaysDate(fromISODate(today), 21 + Math.floor(Math.random() * 21))) : null)
        };
    });
}
function generateSponsorOffersForSlot(slot) {
    if (slot === 'naming') return generateNamingOffers();
    const keep = { main: GameState.sponsors.offersMain, boards: GameState.sponsors.offersBoards, kit: GameState.sponsors.offersKit };
    // Neue Angebote für ALLE Pools würfeln, aber nur den gewünschten übernehmen
    const backup = { main: GameState.sponsors.main, boards: GameState.sponsors.boards };
    ensureSponsorOffersInitialized(true);
    const fresh = GameState.sponsors[sponsorPoolKey(slot)];
    GameState.sponsors.offersMain = slot === 'main' ? fresh : keep.main;
    GameState.sponsors.offersBoards = slot === 'boards' ? fresh : keep.boards;
    GameState.sponsors.offersKit = slot === 'kit' ? fresh : keep.kit;
    GameState.sponsors.main = backup.main;
    GameState.sponsors.boards = backup.boards;
    return fresh;
}
function processSponsorMarket(oldISO, newISO) {
    if (!GameState.activeClubId || !GameState.sponsors || !isSponsorInSeason()) return;
    const withdrawn = [];
    const fresh = [];
    ['main', 'boards', 'kit', 'naming'].forEach(slot => {
        const key = sponsorPoolKey(slot);
        const pool = Array.isArray(GameState.sponsors[key]) ? GameState.sponsors[key] : [];
        const inNego = activeNegotiation && activeNegotiation.kind === 'sponsor' ? activeNegotiation.targetId : null;
        const keepList = pool.filter(o => o.renewalOf || !o.expiresISO || o.expiresISO >= newISO || o.id === inNego);
        pool.filter(o => !keepList.includes(o)).forEach(o => withdrawn.push(o.name));
        GameState.sponsors[key] = keepList;
        if (!GameState.sponsors[slot] && GameState.sponsors[key].filter(o => !o.renewalOf).length === 0 && Math.random() < 0.6) {
            const list = decorateSponsorOffers(slot === 'naming' ? generateNamingOffers() : generateSponsorOffersForSlot(slot)).map(o => ({ ...o, expiresISO: toISODate(addDaysDate(fromISODate(newISO), 21 + Math.floor(Math.random() * 21))) }));
            GameState.sponsors[key] = list;
            fresh.push(...list.map(o => o.name));
        }
    });
    if (withdrawn.length || fresh.length) {
        addInbox('💼', 'Sponsorenmarkt', `${withdrawn.length ? `Zurückgezogene Angebote: ${withdrawn.join(', ')}.` : ''}${withdrawn.length && fresh.length ? '\n' : ''}${fresh.length ? `Neue Angebote für freie Werbeflächen: ${fresh.join(', ')}.` : ''}`, 'sponsor', newISO);
    }
}
function sponsorPoolKey(slot) {
    if (slot === 'naming') return 'offersNaming';
    return slot === 'main' ? 'offersMain' : (slot === 'kit' ? 'offersKit' : 'offersBoards');
}
function getStadiumDisplayName(club) {
    if (!club) return 'Stadion';
    const n = GameState.sponsors && GameState.sponsors.naming;
    if (club.id === GameState.activeClubId && n && n.stadiumName) return n.stadiumName;
    return (club.stadium && club.stadium.name) || `${club.name} Arena`;
}
function generateNamingOffers() {
    const club = GameState.clubs[GameState.activeClubId];
    if (!club) return [];
    const cap = (club.stadium && club.stadium.capacity) || 15000;
    const lg = GameState.leagues[club.leagueId];
    const top = !lg || (lg.tier || 1) === 1;
    const base = Math.round((cap * (top ? 9 : 4.5)) * getRevCalib(club.id) / 5000) * 5000;      // pro Heimspiel
    const pick = [...SPONSOR_BRANDS_NAMING].sort(() => Math.random() - 0.5).slice(0, 3);
    return pick.map((b, idx) => {
        const m = b.style === 'Sicher' ? 1.1 : (b.style === 'Erfolg' ? 0.85 : 1.0);
        return {
            id: `sp_nam_${Date.now()}_${idx}`, slot: 'naming', name: b.name, sector: b.sector, style: b.style,
            stadiumName: `${b.short} ${b.suffix}`,
            perMatch: Math.max(10000, Math.round(base * m / 5000) * 5000),
            winBonus: b.style === 'Erfolg' ? Math.round(base * 0.35 / 5000) * 5000 : 0,
            signOnBonus: Math.round(base * (b.style === 'Erfolg' ? 6 : 4.5) / 10000) * 10000
        };
    });
}
function ensureClubStadiumInitialized() {
    const club = GameState.clubs[GameState.activeClubId];
    if (!club) return;
    if (!club.stadium) {
        club.stadium = {
            name: `${club.name} Arena`,
            capacity: 18000,
            standing: 6000,
            seated: 12000,
            roof: false,
            ticketPrice: 22,
            vipLevel: 0
        };
    }
    if (typeof club.stadium.vipLevel !== 'number') {
        club.stadium.vipLevel = 0;
    }
    if (!club.stadium.name) club.stadium.name = `${club.name} Arena`;
    // Stadien aus Datenpaketen haben oft nur "capacity" -> in Steh-/Sitzplätze aufteilen
    if (typeof club.stadium.standing !== 'number' || typeof club.stadium.seated !== 'number') {
        const cap = club.stadium.capacity || 18000;
        club.stadium.standing = Math.round(cap * 0.35);
        club.stadium.seated = cap - club.stadium.standing;
        club.stadium.capacity = cap;
    }
    if (typeof club.stadium.ticketPrice !== 'number') {
        club.stadium.ticketPrice = 24;
    }
    if (typeof club.stadium.baseCapacity !== 'number') club.stadium.baseCapacity = club.stadium.capacity;
}
function getSponsorDealForSeason(slot, seasonEnd = null) {
    const deal = GameState.sponsors?.[slot];
    if (!deal || seasonEnd === null || !deal.untilYear || deal.untilYear >= seasonEnd) return deal;
    const renewal = deal.renewal;
    return renewal?.untilYear >= seasonEnd ? { ...deal, ...renewal } : null;
}

// grades.js
function gradeAvgLabel(g) {
    if (typeof g !== 'number') return '–';
    return g.toFixed(1).replace('.', ',');
}
function getPotential(p) {
    if (!p) return 6;
    if (typeof p.pot === 'number') return p.pot;
    const age = p.age || 25;
    const t = p.talent || computeDefaultTalent(p);
    const base = getBaseRating(p);
    let head;
    if (age <= 19) head = 0.30 + t * 0.17;
    else if (age <= 21) head = 0.22 + t * 0.13;
    else if (age <= 23) head = 0.14 + t * 0.09;
    else if (age <= 26) head = 0.05 + t * 0.045;
    else head = 0.02 + t * 0.02;
    const jitter = ((hashString(p.id) % 100) / 100 - 0.4) * 0.5;       // -0,2 … +0,3 (je Spieler fest)
    p.pot = parseFloat(clampNum(base + head + jitter, base, 9.8).toFixed(1));
    return p.pot;
}
function getAgePhaseLabel(p) {
    const a = (p.age || 25) - (p.pos === 'TW' ? 3 : 0);
    if (a <= 21) return 'Talent im Aufbau';
    if (a <= 24) return 'Aufsteiger';
    if (a <= 28) return 'Höhepunkt';
    if (a <= 31) return 'Routinier';
    return 'Karriereherbst';
}
function getFitness(p) {
    return typeof p.fit === 'number' ? p.fit : 100;
}
function fitnessPenalty(p) {
    const f = getFitness(p);
    return f >= 85 ? 0 : (85 - f) * 0.01;
}
function getBaseRating(p) {
    return typeof p.base === 'number' ? p.base : p.rating;
}
function setBaseRating(p, v) {
    const base = clampNum(v, 1.0, 10.0);
    if (!p.form) {
        p.rating = parseFloat(base.toFixed(1));
        p.base = undefined;
    } else {
        p.base = parseFloat(base.toFixed(2));
        p.rating = parseFloat(clampNum(p.base + p.form, 1.0, 10.0).toFixed(2));
    }
}

// interview.js
function ensureBoardPress() {
    if (!GameState.board || typeof GameState.board.mood !== 'number') GameState.board = { mood: 70, log: [] };
    if (!GameState.press || typeof GameState.press.mood !== 'number') GameState.press = { mood: 60, log: [] };
    if (!GameState.interviews) GameState.interviews = { count: 0, lastTick: -9 };
    if (!Array.isArray(GameState.board.log)) GameState.board.log = [];
    if (!Array.isArray(GameState.press.log)) GameState.press.log = [];
}
function ensureInterviewInitialized() {
    ensureBoardPress();
}
function changeBoardMood(delta, reason) {
    ensureBoardPress();
    if (!delta) return;
    const b = GameState.board;
    const before = b.mood;
    b.mood = Math.max(0, Math.min(100, Math.round((b.mood + delta) * 10) / 10));
    b.log.unshift({ d: Math.round(delta * 10) / 10, reason, date: GameState.meta.currentDate || '' });
    if (b.log.length > 12) b.log.length = 12;
    if (before >= 20 && b.mood < 20) {
        addInbox('⚠️', 'Präsidium verliert die Geduld', `Die Stimmung im Präsidium ist auf ${Math.round(b.mood)}% gesunken. Es erwartet bessere Ergebnisse, solide Finanzen und diplomatische Auftritte in der Öffentlichkeit.`, 'board');
    } else if (before < 85 && b.mood >= 85) {
        addInbox('😀', 'Präsidium begeistert', `Das Präsidium ist von deiner Arbeit begeistert (${Math.round(b.mood)}%). Man spricht bereits über eine Vertragsverlängerung.`, 'board');
    }
}
function changePressMood(delta, reason) {
    ensureBoardPress();
    if (!delta) return;
    const p = GameState.press;
    p.mood = Math.max(0, Math.min(100, Math.round((p.mood + delta) * 10) / 10));
    p.log.unshift({ d: Math.round(delta * 10) / 10, reason, date: GameState.meta.currentDate || '' });
    if (p.log.length > 12) p.log.length = 12;
}
function getPressMerchMult() {
    ensureBoardPress();
    return 0.96 + GameState.press.mood * 0.0008;
}
function getEventOpponentId(ev) {
    const uid = GameState.activeClubId;
    try {
        if (ev.type === 'league') {
            const md = GameState.schedule[getUserLeagueId()]?.matchdays.find(x => x.matchday === ev.slot);
            const m = md?.matches.find(x => x.homeId === uid || x.awayId === uid);
            return m ? (m.homeId === uid ? m.awayId : m.homeId) : null;
        }
        if (ev.type === 'cup') {
            const comp = GameState.cups.comps[ev.compId];
            const m = comp.rounds[ev.roundIdx].matches.find(x => x.homeId === uid || x.awayId === uid);
            return m ? (m.homeId === uid ? m.awayId : m.homeId) : null;
        }
    } catch (e) { /* ignorieren */ }
    return null;
}

// coach.js
function getCoachMarketSalary() {
    const club = GameState.clubs[GameState.activeClubId];
    const lg = club ? GameState.leagues[club.leagueId] : null;
    const tier = (lg && lg.tier) || 1;
    const base = tier === 1 ? 900000 : (tier === 2 ? 280000 : 90000);
    const avg = getClubAverageRating(GameState.activeClubId);
    const scale = Math.max(0.5, Math.min(3.0, Math.pow(avg / 7.0, 5)));
    ensureBoardPress();
    const success = 1 + (GameState.board.mood - 60) * 0.003;
    return Math.round((base * scale * success) / 10000) * 10000;
}
function ensureCoachInitialized() {
    if (GameState.coach && typeof GameState.coach.untilYear === 'number') return GameState.coach;
    const seasonEnd = getCurrentSeasonEndYear();
    GameState.coach = {
        salary: getCoachMarketSalary(),
        untilYear: seasonEnd + (GameState.meta.phase === 'preseason' && (GameState.meta.matchday || 1) <= 1 ? 2 : 1),
        goal: 'mid',
        signedSeason: GameState.meta.season,
        reminded: false
    };
    return GameState.coach;
}

// motivation.js
const MOT_BASE = 75;
function motClamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
}
function computeIdealXI(squad) {
    const sorted = [...squad].sort((a, b) => (getBaseRating(b) - getBaseRating(a)) || (a.id < b.id ? -1 : 1));
    const pool = squad.filter(p => !isPlayerInjured(p) || (p.injuredMatches || 0) <= 2);
    const prep = prepLineupSquad(pool, p => getBaseRating(p) + getTrainingAttrBonus(p));
    const used = new Set();
    assignFormationXI(prep, getFormationSlots()).forEach(x => { if (x.p) used.add(x.p.id); });
    return { sorted, xiSet: used };
}
function getSquadRoleInfo(squad = getClubPlayers()) {
    const { sorted, xiSet } = computeIdealXI(squad);
    const info = new Map();
    const medianRating = sorted.length ? getBaseRating(sorted[Math.floor(sorted.length / 2)]) : 6.5;
    let rotationLeft = 3;
    let keeperSeen = false;
    sorted.forEach(p => {
        let role, expected;
        if (xiSet.has(p.id)) {
            role = 'starter';
            expected = 0.80;
            if (p.pos === 'TW') keeperSeen = true;
        } else if (p.pos === 'TW') {
            role = keeperSeen ? 'gk2' : 'starter';        // zweiter Torwart: Ersatzrolle ist normal
            expected = keeperSeen ? 0.0 : 0.80;
            keeperSeen = true;
        } else if (rotationLeft > 0) {
            rotationLeft--;
            role = 'rotation';
            expected = 0.20;        // Bankspieler wechselst du selbst ein – die Erwartung bleibt deshalb niedrig
        } else {
            role = 'backup';
            expected = 0.05;
        }
        // Junge Talente unterhalb des Kaderschnitts erwarten (noch) keine Stammrolle
        if ((p.age || 25) <= 20 && getBaseRating(p) < medianRating && role !== 'starter') {
            role = 'talent';
            expected = Math.min(expected, 0.05);
        }
        info.set(p.id, { role, expected });
    });
    return info;
}
function playtimeSensitivity(p, role) {
    let s = 1;
    if (hasTrait(p, 'diva')) s *= 1.5;
    if (hasTrait(p, 'hothead')) s *= 1.2;
    if (hasTrait(p, 'pro')) s *= 0.6;
    if (hasTrait(p, 'loyal')) s *= 0.8;
    if (role === 'talent') s *= 0.4;
    if (role === 'backup') s *= 0.5;
    if (role === 'rotation') s *= 0.6;
    return s;
}
const ROLE_LABELS = { starter: 'Stammspieler', rotation: 'Rotationsspieler', backup: 'Ergänzungsspieler', gk2: 'Ersatztorwart', talent: 'Talent' };
function currentMotivationFloat(p) {
    if (typeof p.motF === 'number' && Math.round(p.motF) === p.motivation) return p.motF;
    return typeof p.motivation === 'number' ? p.motivation : 78;
}
function getMotivationTarget(p, roles = null, climate = null) {
    const rinfo = roles || getSquadRoleInfo();
    const r = rinfo.get(p.id) || { role: 'backup', expected: 0.05 };
    const tick = GameState.meta.tick || 0;
    const factors = [];
    // 1) Einsatzzeit
    const ema = typeof p.playEma === 'number' ? p.playEma : r.expected;
    const gap = ema - r.expected;
    const grace = typeof p.joinedTick === 'number' && tick - p.joinedTick < 4;
    let pt = 0;
    if (!isPlayerUnavailable(p) && !grace && r.expected > 0) {
        pt = gap < 0 ? gap * 40 : gap * 10;
        pt = motClamp(motClamp(pt, -35, 6) * playtimeSensitivity(p, r.role), -40, 6);
    }
    pt = Math.round(pt);
    let ptLabel;
    if (r.expected <= 0) ptLabel = 'Ersatztorwart – keine Erwartung an Einsatzzeit';
    else if (grace) ptLabel = 'Neu im Verein – Eingewöhnung';
    else if (isPlayerUnavailable(p)) ptLabel = 'Aktuell nicht einsatzfähig';
    else if (gap < -0.35) ptLabel = `Kaum Einsatzzeit für einen ${ROLE_LABELS[r.role]}`;
    else if (gap < -0.12) ptLabel = `Weniger Einsatzzeit als erwartet (${ROLE_LABELS[r.role]})`;
    else if (gap > 0.12) ptLabel = 'Mehr Einsatzzeit als erwartet';
    else ptLabel = `Einsatzzeit passt zur Rolle (${ROLE_LABELS[r.role]})`;
    factors.push({ k: 'playtime', label: ptLabel, d: pt, share: ema, expected: r.expected });
    // 2) Mannschaftserfolg
    const rp = (GameState.meta.recentPts || []);
    let tf = 0;
    if (rp.length >= 3) {
        const avg = rp.reduce((s, v) => s + v, 0) / (rp.length * 3);
        tf = Math.round(motClamp((avg - 0.5) * 14, -7, 7));
    }
    factors.push({ k: 'team', label: rp.length >= 3 ? (tf >= 2 ? 'Mannschaft ist erfolgreich' : (tf <= -2 ? 'Mannschaft steckt in der Krise' : 'Ergebnisse durchwachsen')) : 'Noch zu wenige Spiele', d: tf });
    // 3) Gehalt
    let sal = 0;
    const exp = calculateExpectedSalary(p);
    if (exp > 0 && p.salary > 0) {
        const ratio = p.salary / exp;
        if (ratio < 0.85) sal = -Math.round(motClamp((0.85 - ratio) * 30, 0, 9));
        else if (ratio > 1.2) sal = 2;
    }
    factors.push({ k: 'salary', label: sal < 0 ? 'Fühlt sich unterbezahlt' : (sal > 0 ? 'Zufrieden mit dem Gehalt' : 'Gehalt in Ordnung'), d: sal });
    // 4) Vertrag
    const seasonEnd = getCurrentSeasonEndYear();
    const ct = (p.contractUntil || seasonEnd + 1) <= seasonEnd ? -3 : 0;
    factors.push({ k: 'contract', label: ct ? 'Vertrag läuft aus – Zukunft ungewiss' : 'Vertrag gesichert', d: ct });
    // Klima beeinflusst den Zielwert moderat, nicht die Spielstärke direkt.
    const cf=getDressingRoomTargetFactor(climate||getDressingRoomClimate());
    factors.push({k:'climate',label:cf<0?'Angespannte Kabine':cf>0?'Gutes Kabinenklima':'Neutrales Kabinenklima',d:cf});
    const sum = factors.reduce((s, f) => s + f.d, 0);
    return { target: motClamp(MOT_BASE + sum, 30, 95), factors, role: r.role, expected: r.expected, ema, gap, ptFactor: pt };
}

// skills.js
const MAX_PLAYER_POSITIONS = 3;
const MAX_PLAYER_SKILLS = 3;
const SECONDARY_POS_PENALTY = 0.3;
let starPosCache = null;
function getStarSecondPositions(p) {
    if (!starPosCache) {
        starPosCache = new Map();
        const norm = natNormName;
        Object.entries(GameState.referenceData?.STAR_SECOND_POS || {}).forEach(([name, positions]) => starPosCache.set(norm(name), positions));
    }
    const norm = natNormName;
    return starPosCache.get(norm(p.name)) || null;
}
function getNaturalSecondPositions(p) {
    if (!p || !p.pos || p.pos === 'TW') return [];
    if (p.pos2) {
        const list = (Array.isArray(p.pos2) ? p.pos2 : String(p.pos2).split(/[,/ ]+/)).filter(x => POS_ORDER[x] && x !== p.pos && x !== 'TW');
        return [...new Set(list)].slice(0, MAX_PLAYER_POSITIONS - 1);
    }
    const star = getStarSecondPositions(p);
    if (star) return star.filter(x => x !== p.pos && x !== 'TW').slice(0, MAX_PLAYER_POSITIONS - 1);
    const cands = (POS_GROUPS[p.pos] || []).filter(x => x !== p.pos && x !== 'TW');
    if (!cands.length) return [];
    const h = hashString(String(p.id) + ':pos');
    const r = h % 100;
    const n = r < 45 ? 1 : (r < 60 ? 2 : 0);
    const out = [];
    if (n >= 1) out.push(cands[(h >>> 7) % cands.length]);
    if (n >= 2) {
        const rest = cands.filter(x => !out.includes(x));
        if (rest.length) out.push(rest[(h >>> 13) % rest.length]);
    }
    return out;
}
function getPlayerPositions(p) {
    if (!p) return [];
    const list = [p.pos, ...getNaturalSecondPositions(p), ...(Array.isArray(p.posL) ? p.posL : [])];
    return [...new Set(list.filter(Boolean))].slice(0, MAX_PLAYER_POSITIONS);
}
function getSecondPositions(p) {
    return getPlayerPositions(p).slice(1);
}
function playsPosition(p, pos) {
    return Boolean(p) && getPlayerPositions(p).includes(pos);
}
function positionLearnTarget(p, pos) {
    const related = (POS_GROUPS[pos] || []).includes(p.pos) || getSecondPositions(p).some(sp => (POS_GROUPS[pos] || []).includes(sp));
    let t = related ? 8 : 14;
    const age = p.age || 25;
    if (age <= 23) t *= 0.8;
    else if (age >= 31) t *= 1.25;
    if (hasTrait(p, 'pro')) t *= 0.85;
    else if (hasTrait(p, 'lazy')) t *= 1.2;
    return Math.round(t);
}
const PLAYER_SKILLS = {
    freistoss:     { icon: '🎯', label: 'Freistoßprofi',      units: ['standards'],              attr: 'shoot', desc: 'Gefährlich bei Freistößen: +2 % Torgefahr für dein Team, solange er spielt.' },
    elfmeter:      { icon: '🥅', label: 'Elfmeterkönig',      units: ['torschuss', 'standards'], attr: 'shoot', desc: 'Nervenstark vom Punkt: +1,5 % Torgefahr und bessere Chancen im Elfmeterschießen.' },
    kopfball:      { icon: '🦒', label: 'Kopfballungeheuer',  units: ['standards', 'zweikampf'], attr: 'duel',  desc: '+0,05 Stärke als IV oder ST.' },
    zweikampf:     { icon: '💪', label: 'Zweikampfmonster',   units: ['zweikampf'],              attr: 'duel',  desc: '+0,05 Stärke als IV oder DM, +0,04 als LV/RV.' },
    dauer:         { icon: '🔋', label: 'Dauerläufer',        units: ['kondition', 'pressing'],  attr: 'cond',  desc: '20 % weniger Ermüdung im Spiel.' },
    turbo:         { icon: '💨', label: 'Turbo',              units: ['spritzig'],               attr: 'speed', desc: '+0,05 Stärke auf den Flügeln (LA/RA), +0,04 als LM/RM/ST.' },
    zauber:        { icon: '✨', label: 'Ballzauberer',       units: ['technik', 'spielform'],   attr: 'tech',  desc: '+0,05 Stärke als OM, +0,04 als ZM/LA/RA.' },
    stratege:      { icon: '🧠', label: 'Spielmacher',        units: ['spielverh', 'taktik'],    attr: 'iq',    desc: '+0,03 Mannschaftsstärke, solange er in der Startelf steht (max. +0,06).' },
    presser:       { icon: '⚡', label: 'Pressingmaschine',   units: ['pressing'],               attr: 'cond',  desc: '+0,04 Stärke als DM/ZM, +0,03 als OM/ST.' },
    penaltykiller: { icon: '🧤', label: 'Elfmetertöter',      units: ['torwart'],                attr: 'gk', gk: true, desc: 'Torhüter: +0,03 Stärke und hält im Elfmeterschießen deutlich öfter.' }
};
const SKILL_ORDER = ['freistoss', 'elfmeter', 'kopfball', 'zweikampf', 'dauer', 'turbo', 'zauber', 'stratege', 'presser', 'penaltykiller'];
const SKILL_SLOT_BONUS = {
    kopfball: { IV: 0.05, ST: 0.05 },
    zweikampf: { IV: 0.05, DM: 0.05, LV: 0.04, RV: 0.04 },
    turbo: { LA: 0.05, RA: 0.05, LM: 0.04, RM: 0.04, ST: 0.04, LV: 0.03, RV: 0.03 },
    zauber: { OM: 0.05, ZM: 0.04, LA: 0.04, RA: 0.04 },
    presser: { DM: 0.04, ZM: 0.04, OM: 0.03, ST: 0.03 },
    penaltykiller: { TW: 0.03 }
};
function skillEligible(p, key) {
    const s = PLAYER_SKILLS[key];
    if (!s || !p) return false;
    return p.pos === 'TW' ? Boolean(s.gk) : !s.gk;
}
function getInnateSkills(p) {
    if (!p) return [];
    const h = hashString(String(p.id) + ':skill');
    const r = h % 100;
    const n = r < 22 ? 1 : (r < 27 ? 2 : 0);
    if (!n) return [];
    const pool = SKILL_ORDER.filter(k => skillEligible(p, k));
    if (p.pos === 'TW') return (h >>> 9) % 3 === 0 ? ['penaltykiller'] : [];
    const out = [];
    let x = h >>> 7;
    for (let i = 0; i < n && pool.length; i++) {
        const k = pool[x % pool.length];
        if (!out.includes(k)) out.push(k);
        x = (x * 31 + 7) >>> 0;
    }
    return out;
}
function getPlayerSkills(p) {
    if (!p) return [];
    return [...new Set([...getInnateSkills(p), ...(Array.isArray(p.skL) ? p.skL : [])])].slice(0, MAX_PLAYER_SKILLS);
}
function hasSkill(p, key) {
    return getPlayerSkills(p).includes(key);
}
function addLearnedSkill(p, key) {
    if (!skillEligible(p, key) || hasSkill(p, key) || getPlayerSkills(p).length >= MAX_PLAYER_SKILLS) return false;
    if (!Array.isArray(p.skL)) p.skL = [];
    p.skL.push(key);
    return true;
}
function getSkillSlotBonus(p, slotPos) {
    let b = 0;
    getPlayerSkills(p).forEach(k => { const t = SKILL_SLOT_BONUS[k]; if (t && t[slotPos]) b += t[slotPos]; });
    return b;
}
function getLineupPlayers() {
    const ids = new Set((GameState.tactics.lineup || []).filter(Boolean));
    return getClubPlayers().filter(p => ids.has(p.id));
}
function getSkillTeamBonus() {
    const n = getLineupPlayers().filter(p => hasSkill(p, 'stratege')).length;
    return Math.min(0.06, n * 0.03);
}
function getPenaltySkillBonus(clubId) {
    if (clubId !== GameState.activeClubId) return { shoot: 0, keep: 0 };
    const xi = getLineupPlayers();
    const shoot = Math.min(0.08, xi.filter(p => hasSkill(p, 'elfmeter')).length * 0.03);
    const gkId = (GameState.tactics.lineup || [])[0];
    const gk = xi.find(p => p.id === gkId);
    return { shoot, keep: gk && hasSkill(gk, 'penaltykiller') ? 0.07 : 0 };
}
function skillAttrFactor(p, attr) {
    const v = getPlayerAttr(p, attr);
    if (v === null || v === undefined) return 0;
    if (v >= 7) return 1.3;
    if (v >= 6) return 1;
    if (v >= 5) return 0.6;
    return 0.25;
}
function skillAgeFactor(age) {
    if (age <= 21) return 1.6;
    if (age <= 24) return 1.3;
    if (age <= 28) return 1.0;
    if (age <= 31) return 0.7;
    return 0.45;
}
function learnSkillsFromTraining(units, partic, days, eff = 1) {
    const total = Object.keys(units).reduce((s, k) => s + (k === 'frei' || k === 'frische' ? 0 : units[k]), 0);
    if (!total || !days) return [];
    const learned = [];
    getClubPlayers().forEach(p => {
        const share = (partic[p.id] || 0) / days;
        if (share <= 0 || getPlayerSkills(p).length >= MAX_PLAYER_SKILLS) return;
        const cands = SKILL_ORDER.filter(k => skillEligible(p, k) && !hasSkill(p, k)).map(k => {
            const s = PLAYER_SKILLS[k];
            const expo = s.units.reduce((sum, u) => sum + (units[u] || 0), 0) * share;
            if (!expo) return null;
            const focus = 1 + 3 * Math.max(0, expo / total - 0.12);          // Schwerpunkt im Training = deutlich höhere Chance
            let f = skillAgeFactor(p.age || 25) * (0.6 + 0.15 * (p.talent || 3)) * skillAttrFactor(p, s.attr) * eff;
            if (hasTrait(p, 'pro')) f *= 1.3; else if (hasTrait(p, 'lazy')) f *= 0.6;
            f *= 0.7 + ((p.motivation || 78) / 100) * 0.45;
            return { k, chance: 1 - Math.exp(-0.0004 * expo * focus * f) };
        }).filter(Boolean);
        for (const c of cands.sort(() => Math.random() - 0.5)) {
            if (Math.random() < c.chance && addLearnedSkill(p, c.k)) {
                learned.push({ p, k: c.k });
                const s = PLAYER_SKILLS[c.k];
                const unitNames = s.units.map(u => TRAINING_UNITS[u] ? TRAINING_UNITS[u].label : u).join(' / ');
                addInbox(s.icon, `${p.name} hat eine neue Fähigkeit: ${s.label}`, `Durch das ${unitNames}-Training hat ${p.name} (${p.pos}) die Fähigkeit „${s.label}“ gelernt.\n${s.desc}\nFähigkeiten: ${getPlayerSkills(p).map(k => PLAYER_SKILLS[k].icon + ' ' + PLAYER_SKILLS[k].label).join(', ')} (höchstens ${MAX_PLAYER_SKILLS}).`, 'training');
                break;                                                       // höchstens eine neue Fähigkeit je Zeitraum
            }
        }
    });
    return learned;
}
function positionFitKind(p, slotPos) {
    if (!p || !slotPos) return 'main';
    if (p.pos === slotPos) return 'main';
    if (slotPos === 'TW' || p.pos === 'TW') return 'keeper';
    if (playsPosition(p, slotPos)) return 'second';
    if ((POS_GROUPS[slotPos] || []).includes(p.pos)) return 'related';
    return 'foreign';
}
function applyPositionPenalty(r, p, slotPos) {
    const k = positionFitKind(p, slotPos);
    if (k === 'main') return r;
    if (k === 'second') return Math.max(0, r - SECONDARY_POS_PENALTY);
    if (k === 'related') return Math.max(0, r * 0.90);
    if (k === 'keeper') return Math.max(0, r * 0.40);
    return Math.max(0, r * 0.75);
}
function prepLineupSquad(squad, baseFn) {
    return squad.map(p => {
        const sk = {};
        getPlayerSkills(p).forEach(k => { const t = SKILL_SLOT_BONUS[k]; if (t) Object.keys(t).forEach(s => { sk[s] = (sk[s] || 0) + t[s]; }); });
        return { p, id: p.id, pos: p.pos, set: new Set(getPlayerPositions(p)), base: baseFn(p), sk };
    });
}
function prepSlotRating(e, slotPos) {
    const r = e.base + (e.sk[slotPos] || 0);
    if (e.pos === slotPos) return r;
    if (slotPos === 'TW' || e.pos === 'TW') return Math.max(0, r * 0.40);
    if (e.set.has(slotPos)) return Math.max(0, r - SECONDARY_POS_PENALTY);
    if ((POS_GROUPS[slotPos] || []).includes(e.pos)) return Math.max(0, r * 0.90);
    return Math.max(0, r * 0.75);
}
function assignFormationXI(prep, slots) {
    const used = new Set();
    const out = new Array(slots.length).fill(null);
    const order = slots.map((pos, i) => ({ pos, i, n: prep.filter(e => e.set.has(pos)).length }))
        .sort((a, b) => (b.pos === 'TW') - (a.pos === 'TW') || a.n - b.n);
    order.forEach(({ pos, i }) => {
        let best = null, bestR = -1;
        for (const e of prep) {
            if (used.has(e.id)) continue;
            const r = prepSlotRating(e, pos);
            if (r > bestR) { bestR = r; best = e; }
        }
        if (best) { used.add(best.id); out[i] = { p: best.p, pos, eff: bestR }; }
        else out[i] = { p: null, pos, eff: 0 };
    });
    return out;
}
function pickBestFormation(prep, prefer = null, vsSlots = null) {
    let best = null;
    Object.keys(FORMATIONS).forEach(f => {
        const xi = assignFormationXI(prep, FORMATIONS[f]);
        let total = xi.reduce((s, x) => s + x.eff, 0);
        if (Array.isArray(prefer)) { const i = prefer.indexOf(f); if (i >= 0) total += i === 0 ? 0.9 : 0.6; }   // v1.31: Spielphilosophie
        else if (f === prefer) total += 0.15;        // Lieblingssystem des Trainers bei Gleichstand
        if (vsSlots) total += 11 * (formationMatchup(FORMATIONS[f], vsSlots) - formationMatchup(vsSlots, FORMATIONS[f]));   // Netto-Vorteil im Duell
        if (!best || total > best.total) best = { formation: f, xi, total };
    });
    return best;
}
function formationShape(slots) {
    const c = { def: 0, mid: 0, att: 0, wide: 0 };
    (slots || []).forEach(pos => {
        if (['IV', 'LV', 'RV'].includes(pos)) c.def++;
        else if (['DM', 'ZM', 'LM', 'RM', 'OM'].includes(pos)) c.mid++;
        else if (['ST', 'LA', 'RA'].includes(pos)) c.att++;
        if (['LV', 'RV', 'LM', 'RM', 'LA', 'RA'].includes(pos)) c.wide++;
    });
    return c;
}
function formationMatchup(slotsA, slotsB) {
    if (!slotsA || !slotsB) return 0;
    const a = formationShape(slotsA), b = formationShape(slotsB);
    let v = (a.mid - b.mid) * 0.025;                                  // Mittelfeld-Überzahl
    if (a.att >= 3 && b.def <= 4) v += 0.025;                         // drei Spitzen gegen Viererkette
    if (a.def >= 5 && b.att <= 2) v += 0.03;                          // Fünferkette gegen zwei Stürmer
    if (a.def <= 3 && b.att >= 3) v -= 0.04;                          // Dreierkette gegen drei Angreifer
    if (a.wide - b.wide >= 2) v += 0.015;                             // Breite über die Flügel
    return clampNum(v, -0.08, 0.08);
}

// setpieces.js
const SET_PIECE_KINDS = {
    fk:  { icon: '🎯', label: 'Freistöße',     short: 'FREISTOSS' },
    pen: { icon: '🥅', label: 'Elfmeter',      short: 'ELFMETER' },
    cl:  { icon: '⛳', label: 'Ecken links',   short: 'ECKE LINKS' },
    cr:  { icon: '⛳', label: 'Ecken rechts',  short: 'ECKE RECHTS' }
};
function ensureSetPieces() {
    if (!GameState.tactics.setPieces || typeof GameState.tactics.setPieces !== 'object') {
        GameState.tactics.setPieces = { fk: null, pen: null, cl: null, cr: null };
    }
    return GameState.tactics.setPieces;
}
function getOnPitchPlayers() {
    const sq = getClubPlayers();
    const st = liveMatchState;
    return (GameState.tactics.lineup || []).map(id => sq.find(p => p.id === id)).filter(p => {
        if (!p) return false;
        if (st && st.userMatch) {
            if ((st.sentOffIds || []).includes(p.id) || (st.injuredIds || []).includes(p.id) || (st.subbedOutIds || []).includes(p.id)) return false;
        }
        return true;
    });
}
function setPieceScore(p, kind) {
    if (!p) return -99;
    if (p.pos === 'TW') return -50;
    const attr = (k) => (getPlayerAttr(p, k) || p.rating);
    let s;
    if (kind === 'pen') s = attr('shoot') * 0.7 + attr('iq') * 0.3 + (hasSkill(p, 'elfmeter') ? 2.5 : 0) + (hasSkill(p, 'freistoss') ? 0.4 : 0);
    else if (kind === 'fk') s = attr('shoot') * 0.5 + attr('tech') * 0.5 + (hasSkill(p, 'freistoss') ? 2.5 : 0);
    else {
        s = attr('tech') * 0.8 + attr('iq') * 0.2 + (hasSkill(p, 'freistoss') ? 1.2 : 0) + (hasSkill(p, 'zauber') ? 0.5 : 0);
        const side = kind === 'cl' ? ['LM', 'LA', 'LV'] : ['RM', 'RA', 'RV'];
        if (side.includes(p.pos)) s += 0.4;
        if (['IV', 'ST'].includes(p.pos)) s -= 0.6;          // Kopfballspieler sollen in den Strafraum
    }
    return s;
}
function getAutoSetPieceTaker(kind, pool = null) {
    const list = (pool || getOnPitchPlayers()).filter(p => p.pos !== 'TW');
    if (!list.length) return null;
    return [...list].sort((a, b) => setPieceScore(b, kind) - setPieceScore(a, kind))[0];
}
function getSetPieceTaker(kind) {
    const sp = ensureSetPieces();
    const on = getOnPitchPlayers();
    const chosen = sp[kind] ? on.find(p => p.id === sp[kind]) : null;
    return chosen || getAutoSetPieceTaker(kind, on);
}

// training.js
const TRAINING_UNITS = {
    technik:   { icon: '⚽', label: 'Technik',            short: 'TECH', attr: { tech: 1 },                      drain: 1.0, inj: 0.2, desc: 'Ballkontrolle, Passspiel, Dribbling' },
    kondition: { icon: '🏃', label: 'Kondition',          short: 'KOND', attr: { cond: 1 },                      drain: 3.2, inj: 0.8, desc: 'Ausdauer: weniger Ermüdung im Spiel, schnellere Erholung' },
    frische:   { icon: '🧘', label: 'Frische / Regeneration', short: 'FRISCH', attr: {},                       drain: -4.5, inj: 0, desc: 'Auslaufen, Sauna, Physio – gibt Kraft zurück' },
    taktik:    { icon: '🧠', label: 'Taktik',             short: 'TAKT', attr: { iq: 0.4 }, team: { tactics: 5 }, drain: 0.5, inj: 0, desc: 'Laufwege und Spielsystem einstudieren' },
    pressing:  { icon: '⚡', label: 'Pressing',           short: 'PRESS', attr: { cond: 0.3 }, team: { pressing: 6 }, drain: 2.6, inj: 0.5, desc: 'Gegenpressing, Balleroberung, Umschaltspiel' },
    standards: { icon: '🎯', label: 'Standardsituationen', short: 'STAND', attr: { shoot: 0.25 }, team: { standards: 6 }, drain: 0.5, inj: 0, desc: 'Ecken, Freistöße und Elfmeter einüben' },
    zweikampf: { icon: '💪', label: 'Zweikampf',          short: 'ZWEIK', attr: { duel: 1 },                     drain: 2.2, inj: 1.0, desc: 'Tackling, Kopfball, Körpereinsatz' },
    spritzig:  { icon: '💨', label: 'Spritzigkeit',       short: 'SPRITZ', attr: { speed: 1 },                   drain: 2.0, inj: 0.6, desc: 'Antritt, Sprints, Schnelligkeit' },
    spielverh: { icon: '♟️', label: 'Spielverhalten',     short: 'SPIELV', attr: { iq: 1 }, team: { tactics: 1.5 }, drain: 0.8, inj: 0, desc: 'Spielintelligenz, Stellungsspiel, Entscheidungen' },
    torschuss: { icon: '🥅', label: 'Torschuss',          short: 'SCHUSS', attr: { shoot: 1 },                   drain: 1.0, inj: 0.2, desc: 'Abschluss aus allen Lagen' },
    torwart:   { icon: '🧤', label: 'Torwarttraining',    short: 'TW', attr: { gk: 1 }, fieldAttr: { shoot: 0.5 }, drain: 1.0, inj: 0.2, desc: 'Torhüter: Paraden & Strafraumbeherrschung • Feldspieler: Abschluss auf die Keeper' },
    spielform: { icon: '🏟️', label: 'Trainingsspiel',     short: 'SPIEL', attr: { tech: 0.3, iq: 0.3, duel: 0.2, speed: 0.2 }, team: { tactics: 1 }, drain: 2.0, inj: 0.6, mot: 0.6, desc: 'Abschlussspiel – von allem etwas, macht Spaß' },
    frei:      { icon: '🛋️', label: 'Frei',               short: 'FREI', attr: {},                               drain: -2.5, inj: 0, mot: 0.5, desc: 'Trainingsfrei – Erholung und gute Laune' }
};
const TRAINING_UNIT_ORDER = ['technik', 'kondition', 'spritzig', 'zweikampf', 'spielverh', 'torschuss', 'torwart', 'taktik', 'pressing', 'standards', 'spielform', 'frische', 'frei'];
const TRAIN_ATTRS = {
    tech:  { label: 'Technik', short: 'TEC' },
    cond:  { label: 'Kondition', short: 'KON' },
    speed: { label: 'Spritzigkeit', short: 'SPR' },
    duel:  { label: 'Zweikampf', short: 'ZWK' },
    iq:    { label: 'Spielverhalten', short: 'SPV' },
    shoot: { label: 'Torschuss', short: 'SCH' },
    gk:    { label: 'Torwartspiel', short: 'TW' }
};
const TRAIN_ATTR_KEYS = ['tech', 'cond', 'speed', 'duel', 'iq', 'shoot', 'gk'];
const TRAIN_PROFILES = {
    TW:  { prof: { tech: -0.8, cond: -0.3, speed: -0.4, duel: -0.5, iq: 0.2, shoot: -1.6, gk: 0.5 }, w: { gk: 0.6, iq: 0.2, tech: 0.1, speed: 0.1 } },
    DEF: { prof: { tech: -0.3, cond: 0.1, speed: 0.0, duel: 0.5, iq: 0.2, shoot: -0.6 }, w: { duel: 0.3, iq: 0.2, cond: 0.15, speed: 0.15, tech: 0.1, shoot: 0.1 } },
    MID: { prof: { tech: 0.3, cond: 0.3, speed: -0.1, duel: 0.0, iq: 0.3, shoot: -0.2 }, w: { tech: 0.25, iq: 0.25, cond: 0.2, duel: 0.1, speed: 0.1, shoot: 0.1 } },
    FWD: { prof: { tech: 0.2, cond: -0.2, speed: 0.4, duel: -0.3, iq: -0.1, shoot: 0.6 }, w: { shoot: 0.3, speed: 0.2, tech: 0.2, duel: 0.1, cond: 0.1, iq: 0.1 } }
};
const TRAIN_TR_CAP = 1.2;
const TRAIN_TR_DECAY = 0.997;
const TRAIN_TEAM_FLOOR = 40;
const TRAIN_AI_TEAM = { tactics: 70, pressing: 60, standards: 60 };
const TRAIN_AI_STATE = 0.25;
const TRAIN_VACATION_DAYS = 28;
const WEEKDAY_LONG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
function trainGroupOf(p) {
    if (!p) return 'MID';
    if (p.pos === 'TW') return 'TW';
    return POS_GROUP_OF[p.pos] || 'MID';
}
function defaultTrainingPlan() {
    // Wochenvorlage: 1 = Montag … 0 = Sonntag
    return {
        1: { am: 'frische', pm: 'technik' },
        2: { am: 'kondition', pm: 'torschuss' },
        3: { am: 'taktik', pm: 'pressing' },
        4: { am: 'spritzig', pm: 'zweikampf' },
        5: { am: 'spielverh', pm: 'standards' },
        6: { am: 'spielform', pm: 'frei' },
        0: { am: 'frische', pm: 'frei' }
    };
}
function ensureTrainingInitialized() {
    if (!GameState.training || typeof GameState.training !== 'object') {
        // v1.22: Start auf KI-Niveau – sonst ist dein Team zum Saisonstart schwächer als gleich starke KI-Teams
        GameState.training = { mode: 'co', plan: defaultTrainingPlan(), team: { ...TRAIN_AI_TEAM }, lastReport: null, history: [] };
    }
    const t = GameState.training;
    if (!t.plan) t.plan = defaultTrainingPlan();
    if (!t.team) t.team = { ...TRAIN_AI_TEAM };
    ['tactics', 'pressing', 'standards'].forEach(k => { if (typeof t.team[k] !== 'number') t.team[k] = TRAIN_AI_TEAM[k]; });
    if (!Array.isArray(t.history)) t.history = [];
    return t;
}
function newTrainingState() {
    const o = {};
    ['tech', 'cond', 'speed', 'duel', 'iq', 'shoot', 'gk'].forEach(k => { o[k] = TRAIN_AI_STATE; });
    return o;
}
function trJitter(p, k) {
    return (((hashString(String(p.id) + ':' + k) % 81) - 40) / 100);       // -0,40 … +0,40, je Spieler fest
}
function getTrainedOffset(p, k) {
    return (p && p.tr && typeof p.tr[k] === 'number') ? p.tr[k] : 0;
}
function getPlayerAttr(p, k) {
    const g = TRAIN_PROFILES[trainGroupOf(p)];
    if (k === 'gk' && trainGroupOf(p) !== 'TW') return null;
    const v = getBaseRating(p) + (g.prof[k] || 0) + trJitter(p, k) + getTrainedOffset(p, k);
    return Math.max(1, Math.min(10, v));
}
function getWeightedTrainingState(p) {
    if (!p) return 0;
    if (!p.tr) return TRAIN_AI_STATE;          // v1.22: Neuzugänge/untrainierte Spieler starten auf KI-Niveau (Bonus 0)
    const w = TRAIN_PROFILES[trainGroupOf(p)].w;
    let s = 0;
    Object.keys(w).forEach(k => { s += w[k] * getTrainedOffset(p, k); });
    return s;
}
function getTrainingAttrBonus(p) {
    if (!p || p.clubId !== GameState.activeClubId) return 0;
    return Math.max(-0.25, Math.min(0.25, (getWeightedTrainingState(p) - TRAIN_AI_STATE) * 0.22));
}
function getConditionDrainFactor(p) {
    const c = getTrainedOffset(p, 'cond');
    return 1 - 0.12 * Math.max(-1.2, Math.min(1.2, c));
}
function getTrainingTeam() {
    return ensureTrainingInitialized().team;
}
function getTrainingTeamBonus() {
    const t = getTrainingTeam();
    return (t.tactics - TRAIN_AI_TEAM.tactics) * 0.0018 + (t.pressing - TRAIN_AI_TEAM.pressing) * 0.0012;
}
function teamGainFactor(v) {
    return v < 70 ? 1 : Math.max(0.15, (100 - v) / 30);
}
function getTeamFreshness() {
    const sq = getClubPlayers().filter(p => !isPlayerInjured(p));
    if (!sq.length) return 100;
    return Math.round(sq.reduce((s, p) => s + getFitness(p), 0) / sq.length);
}
function getTrainingEfficiency() {
    const co = getStaffQuality('co');
    const t = ensureTrainingInitialized();
    let eff = 1 + co * 0.04;                                   // guter Co-Trainer: bis +20 %
    if (t.mode === 'co' && co === 0) eff *= 0.85;              // ohne Co-Trainer plant der Assistent
    if (t.boostUntil && (GameState.meta.currentDate || '') <= t.boostUntil) eff *= 1.08;   // v1.29: Stabsbesprechung
    return eff;
}
function getTrainingNeeds() {
    const t = getTrainingTeam();
    const squad = getClubPlayers().filter(p => !isPlayerInjured(p));
    const avgTr = (k) => {
        const pl = k === 'gk' ? squad.filter(p => p.pos === 'TW') : squad.filter(p => p.pos !== 'TW');
        return pl.length ? pl.reduce((s, p) => s + getTrainedOffset(p, k), 0) / pl.length : 0;
    };
    return [
        { unit: 'taktik', need: (75 - t.tactics) / 12 + 0.6 },
        { unit: 'pressing', need: (65 - t.pressing) / 14 },
        { unit: 'standards', need: (65 - t.standards) / 14 },
        { unit: 'technik', need: (0.6 - avgTr('tech')) * 2 },
        { unit: 'kondition', need: (0.6 - avgTr('cond')) * 2 + 0.2 },
        { unit: 'spritzig', need: (0.5 - avgTr('speed')) * 2 },
        { unit: 'zweikampf', need: (0.5 - avgTr('duel')) * 2 },
        { unit: 'spielverh', need: (0.6 - avgTr('iq')) * 2 },
        { unit: 'torschuss', need: (0.5 - avgTr('shoot')) * 2 },
        { unit: 'torwart', need: (0.6 - avgTr('gk')) * 1.5 }
    ].sort((a, b) => b.need - a.need);
}
function coTrainerPlanFor(daysSince, daysTo, fresh, usedRecently = [], deterministic = false) {
    const q = getStaffQuality('co');
    if (daysTo === 1) return { am: (daysSince % 2 === 0 ? 'standards' : 'taktik'), pm: 'frische' };
    if (daysSince === 1) return { am: 'frische', pm: fresh < 80 ? 'frei' : 'technik' };
    if (daysTo === 2) return { am: 'taktik', pm: fresh < 78 ? 'frische' : 'spielverh' };
    const needs = getTrainingNeeds().filter(n => !usedRecently.includes(n.unit));
    const hard = new Set(['kondition', 'pressing', 'zweikampf', 'spritzig', 'spielform']);
    let pool = needs;
    if (fresh < 75) pool = needs.filter(n => !hard.has(n.unit));
    // schwacher Co-Trainer greift öfter daneben
    const pick = (list) => (!deterministic && Math.random() < Math.max(0, 0.35 - q * 0.07) ? list[Math.floor(Math.random() * list.length)] : list[0]);
    const first = pick(pool.length ? pool : needs);
    const rest = (pool.length ? pool : needs).filter(n => n.unit !== first.unit && !(hard.has(n.unit) && hard.has(first.unit)));
    const second = rest.length ? pick(rest) : { unit: 'frische' };
    if (fresh < 70) return { am: first.unit, pm: 'frische' };
    return { am: first.unit, pm: second.unit };
}
function manualPlanFor(dateISO) {
    const t = ensureTrainingInitialized();
    const wd = fromISODate(dateISO).getDay();
    return t.plan[wd] || { am: 'frei', pm: 'frei' };
}
function getUpcomingTrainingDays(maxDays = 7) {
    const fromISO = GameState.meta.currentDate || getCurrentGameDate();
    const ev = GameState.meta.phase === 'season' ? getNextUserEvent() : null;
    let toISO = ev ? ev.date : toISODate(addDaysDate(fromISODate(fromISO), 7));
    if (toISO <= fromISO) toISO = toISODate(addDaysDate(fromISODate(fromISO), 7));
    return buildTrainingSchedule(fromISO, toISO, true).slice(0, maxDays);
}
function buildTrainingSchedule(fromISO, toISO, preview = false) {
    const t = ensureTrainingInitialized();
    const start = fromISODate(fromISO);
    const total = Math.round((fromISODate(toISO) - start) / 86400000);
    const days = [];
    let fresh = getTeamFreshness();
    const recent = [];
    // Die Begrenzung auf 21 Tage gilt nur für die Vorschau – die Simulation verarbeitet ALLE Tage
    // v1.30: In Vorbereitung/Winterpause ist der Zieltag (Montag der nächsten Woche) ein normaler Trainingstag –
    // bisher fiel dort jede Woche ein Trainingstag weg. Spieltage bleiben ausgeschlossen.
    const ph = GameState.meta.phase;
    const includeEnd = (ph === 'preseason' || ph === 'winter') && !getUserMatchDates(toISO, toISO)[toISO];
    const lastDay = preview ? Math.min(total + (includeEnd ? 1 : 0), 22) : total + (includeEnd ? 1 : 0);
    for (let i = 1; i < lastDay; i++) {
        const iso = toISODate(addDaysDate(start, i));
        let plan;
        const camp = getCampForDate(iso);
        const fr = getBreakBookingOn(iso);
        if (fr && fr.booking.category === 'friendly' && !fr.booking.played) {
            plan = { am: 'frische', pm: 'frei', match: true };          // v1.30: Testspieltag – nur Aktivierung
        } else if (camp) {
            plan = { ...campUnitsForDay(camp, iso), camp: camp.id };     // v1.30: Programm des Trainingslagers
        } else if (t.mode === 'co') {
            // Vorschau ohne Zufall: der Co-Trainer zeigt seinen bevorzugten Plan
            plan = coTrainerPlanFor(i, total - i, fresh, recent.slice(-3), preview);
            recent.push(plan.am, plan.pm);
        } else {
            plan = manualPlanFor(iso);
        }
        const drain = (TRAINING_UNITS[plan.am]?.drain || 0) + (TRAINING_UNITS[plan.pm]?.drain || 0);
        fresh = Math.max(20, Math.min(100, fresh + (100 - fresh) * 0.12 - drain));
        days.push({ iso, am: plan.am, pm: plan.pm, daysTo: total - i, camp: plan.camp || null });
    }
    return days;
}
function trainingAgeFactor(age) {
    if (age <= 21) return 1.5;
    if (age <= 24) return 1.2;
    if (age <= 28) return 1.0;
    if (age <= 31) return 0.7;
    return 0.45;
}
function applyTrainingSession(p, unitKey, eff, log, drainMult = 1) {
    const u = TRAINING_UNITS[unitKey];
    if (!u) return;
    if (!p.tr) p.tr = newTrainingState();
    const isGk = p.pos === 'TW';
    const attrMap = (!isGk && u.fieldAttr) ? u.fieldAttr : u.attr;
    let traitF = 1;
    if (hasTrait(p, 'pro')) traitF = 1.2;
    else if (hasTrait(p, 'lazy')) traitF = 0.7;
    const motF = 0.7 + ((p.motivation || 78) / 100) * 0.45;
    Object.keys(attrMap || {}).forEach(k => {
        if (k === 'gk' && !isGk) return;
        const cur = getTrainedOffset(p, k);
        const head = Math.max(0.1, 1 - cur / TRAIN_TR_CAP);
        const g = 0.010 * attrMap[k] * trainingAgeFactor(p.age || 25) * eff * traitF * motF * head;
        p.tr[k] = parseFloat(Math.min(TRAIN_TR_CAP, cur + g).toFixed(4));
        log.gain[k] = (log.gain[k] || 0) + g;
        log.touched.add(k);
    });
    // Kraft: Kondition-Stand hilft bei der Belastung
    let drain = u.drain;
    if (drain > 0) drain *= (unitKey === 'kondition' ? 1 : getConditionDrainFactor(p)) * (getStaffQuality('fitness') > 0 ? 0.95 : 1) * drainMult;
    p.fit = Math.max(20, Math.min(100, parseFloat((getFitness(p) - drain).toFixed(1))));
    if (u.mot) adjustPlayerMotivation(p, u.mot);
}
function processTrainingDays(fromISO, toISO) {
    if (!fromISO || !toISO || toISO <= fromISO || !GameState.activeClubId) return;
    const t = ensureTrainingInitialized();
    const gap = Math.round((fromISODate(toISO) - fromISODate(fromISO)) / 86400000);
    // Sommerpause anhand der Saisonphase erkennen (Sprung in die Vorbereitung), nicht allein an der Länge der Lücke
    const psISO = toISODate(getPreseasonStartDate());
    const isSummerBreak = GameState.meta.phase === 'preseason' && ((fromISO < psISO && toISO >= psISO) || gap > TRAIN_VACATION_DAYS);
    if (isSummerBreak) { processTrainingVacation(fromISO, toISO, gap); return; }
    const days = buildTrainingSchedule(fromISO, toISO, false);
    if (days.length === 0) return;
    const squad = getClubPlayers();
    const eff = getTrainingEfficiency();
    const fq = getStaffQuality('fitness');
    const fitBefore = getTeamFreshness();
    const teamBefore = { ...t.team };
    const log = { gain: {}, touched: new Set() };
    const units = {};
    const partic = {};                      // Trainingstage je Spieler (für das Lernen von Fähigkeiten)
    let lastUnits = [];
    days.forEach(d => {
        const dayUnits = [d.am, d.pm];
        const absentToday = new Set();      // Nationalmannschaft / Turnierurlaub: weder Training noch Trainingsverletzung
        // v1.30: Trainingslager – bessere Bedingungen (Wirkung), andere Belastung und anderes Verletzungsrisiko
        const camp = d.camp ? getCampForDate(d.iso) : null;
        const campInt = camp ? (CAMP_INTENSITY[camp.intensity] || CAMP_INTENSITY.normal) : null;
        const dayEff = camp ? eff * campInt.eff : eff;
        const dayDrain = camp ? campInt.drain : 1;
        const trainedToday = [];
        // Einheiten des Tages
        squad.forEach(p => {
            if (isPlayerInjured(p)) {
                p.fit = Math.min(100, getFitness(p) + (100 - getFitness(p)) * 0.10);   // Reha
                return;
            }
            if (isPlayerOnIntlDuty(p, d.iso)) { absentToday.add(p.id); return; }   // bei der Nationalmannschaft
            if (intlCheckTournamentHoliday(p, d.iso)) { absentToday.add(p.id); return; }   // Turnierurlaub
            const rec = 0.12 * (1 + 0.12 * Math.max(-1, Math.min(1.2, getTrainedOffset(p, 'cond')))) + fq * 0.004;
            p.fit = Math.min(100, parseFloat((getFitness(p) + (100 - getFitness(p)) * rec).toFixed(1)));
            const youthF = camp && CAMP_FOCUS[camp.focus]?.youth && (p.age || 25) <= 21 ? CAMP_FOCUS[camp.focus].youth : 1;
            dayUnits.forEach(uk => applyTrainingSession(p, uk, dayEff * youthF, log, dayDrain));
            trainedToday.push(p);
            chemTrainDay(p, Boolean(camp));                            // v1.34: Eingewöhnung durch Training
            partic[p.id] = (partic[p.id] || 0) + 1;
            // Abwechslung hält die Laune oben, Monotonie und harte Tage nerven
            const hardDay = dayUnits.reduce((s, uk) => s + Math.max(0, TRAINING_UNITS[uk]?.drain || 0), 0) >= 5;
            const monotone = dayUnits[0] === dayUnits[1] || dayUnits.some(uk => lastUnits.includes(uk) && uk !== 'frei' && uk !== 'frische');
            adjustPlayerMotivation(p, (hardDay ? -0.3 : 0.05) + (monotone ? -0.15 : 0.1));
        });
        dayUnits.forEach(uk => {
            units[uk] = (units[uk] || 0) + 1;
            const team = TRAINING_UNITS[uk]?.team || {};
            Object.keys(team).forEach(k => { t.team[k] = Math.min(100, t.team[k] + team[k] * dayEff * teamGainFactor(t.team[k])); });
        });
        // Abbau der Mannschafts-Werte und nicht trainierter Spieler-Werte
        ['tactics', 'pressing', 'standards'].forEach(k => { t.team[k] = Math.max(TRAIN_TEAM_FLOOR, t.team[k] - (t.team[k] - TRAIN_TEAM_FLOOR) * 0.03); });
        squad.forEach(p => {
            if (!p.tr) return;
            // Was dieser Spieler heute trainiert hat (Feldspieler beim Torwarttraining: Torschuss)
            const trainedToday = new Set();
            dayUnits.forEach(uk => {
                const u = TRAINING_UNITS[uk];
                if (!u) return;
                const map = (p.pos !== 'TW' && u.fieldAttr) ? u.fieldAttr : u.attr;
                Object.keys(map || {}).forEach(k => trainedToday.add(k));
            });
            const ageDecay = (p.age || 25) >= 31 ? 0.9985 : 1;
            TRAIN_ATTR_KEYS.forEach(k => {
                if (typeof p.tr[k] !== 'number' || trainedToday.has(k)) return;
                p.tr[k] = parseFloat((p.tr[k] * TRAIN_TR_DECAY * ageDecay).toFixed(4));
            });
        });
        // Trainingsverletzung (selten, häufiger bei harten Einheiten)
        const intensity = dayUnits.reduce((s, uk) => s + (TRAINING_UNITS[uk]?.inj || 0), 0);
        if (intensity > 0 && Math.random() < 0.010 * intensity * (1 - 0.08 * fq) * (campInt ? campInt.inj : 1)) {
            const pool = squad.filter(p => !isPlayerUnavailable(p) && !isPlayerInjured(p) && !absentToday.has(p.id));
            if (pool.length) {
                const p = pickWeighted(pool, x => (hasTrait(x, 'fragile') ? 2 : 1) * (1 + fitnessPenalty(x) * 4));
                const n = Math.max(1, 1 + Math.floor(Math.random() * 2) - Math.floor(getStaffQuality('physio') / 3));
                p.injuredMatches = n;
                // Die Einheit mit dem höheren Risiko ist wahrscheinlicher die Ursache
                const cause = pickWeighted(dayUnits.filter(uk => (TRAINING_UNITS[uk]?.inj || 0) > 0), uk => TRAINING_UNITS[uk].inj);
                p.injuryReason = `Trainingsverletzung (${TRAINING_UNITS[cause].label})`;
                const wasIn = removePlayerFromMatchSquad(p.id);
                if (camp) camp.stats.injuries.push(`${p.name} (${n} Sp.)`);
                addInbox('🚑', `Trainingsverletzung: ${p.name}`, `${p.name} (${p.pos}) hat sich am ${formatGameDate(d.iso, true)} beim ${TRAINING_UNITS[cause].label}-Training verletzt und fällt voraussichtlich ${n} ${n === 1 ? 'Spiel' : 'Spiele'} aus.${wasIn ? ' Er wurde aus der Startelf genommen.' : ''}`, 'injury', d.iso);
            }
        }
        if (camp) applyCampDay(camp, d.iso, trainedToday);
        lastUnits = dayUnits;
    });
    const fitAfter = getTeamFreshness();
    const newSkills = learnSkillsFromTraining(units, partic, days.length, eff);
    t.lastReport = {
        from: days[0].iso, to: days[days.length - 1].iso, days: days.map(d => ({ iso: d.iso, am: d.am, pm: d.pm })),
        mode: t.mode, units, fitBefore, fitAfter,
        skills: newSkills.map(x => `${PLAYER_SKILLS[x.k].icon} ${x.p.name}: ${PLAYER_SKILLS[x.k].label}`),
        team: { tactics: [Math.round(teamBefore.tactics), Math.round(t.team.tactics)], pressing: [Math.round(teamBefore.pressing), Math.round(t.team.pressing)], standards: [Math.round(teamBefore.standards), Math.round(t.team.standards)] }
    };
}
function processTrainingVacation(fromISO, toISO, gap) {
    const t = ensureTrainingInitialized();
    const before = { ...t.team };
    const fitBefore = getTeamFreshness();
    const holiday = [];
    getClubPlayers().forEach(p => {
        p.fit = 100;
        const back = intlApplyTournamentFatigue(p);   // EM/WM-Fahrer
        if (back) holiday.push(`• ${p.name} – zurück am ${formatGameDate(back)}`);
        if (!p.tr) return;
        TRAIN_ATTR_KEYS.forEach(k => {
            if (typeof p.tr[k] === 'number') p.tr[k] = parseFloat((p.tr[k] * Math.pow(TRAIN_TR_DECAY, gap)).toFixed(4));
        });
    });
    ['tactics', 'pressing', 'standards'].forEach(k => { t.team[k] = Math.max(TRAIN_TEAM_FLOOR, t.team[k] - (t.team[k] - TRAIN_TEAM_FLOOR) * 0.35); });
    if (holiday.length) addInbox('🏖️', `Turnierurlaub: ${holiday.length} Spieler später zurück`, `Nach dem Sommerturnier haben deine Nationalspieler länger Urlaub und verpassen einen Teil der Vorbereitung. Danach fehlt ihnen etwas Fitness:\n${holiday.join('\n')}`, 'squad', toISODate(addDaysDate(fromISODate(fromISO), 1)));
    t.lastReport = {
        from: toISODate(addDaysDate(fromISODate(fromISO), 1)), to: toISODate(addDaysDate(fromISODate(toISO), -1)), days: [], vacation: true,
        mode: t.mode, units: {}, fitBefore, fitAfter: getTeamFreshness(),
        team: { tactics: [Math.round(before.tactics), Math.round(t.team.tactics)], pressing: [Math.round(before.pressing), Math.round(t.team.pressing)], standards: [Math.round(before.standards), Math.round(t.team.standards)] }
    };
}

// trainer.js
function ensureCareerInitialized() {
    if (!GameState.career || !Array.isArray(GameState.career.stations)) {
        GameState.career = { stations: [], titles: [] };
    }
    const c = GameState.career;
    if (!Array.isArray(c.titles)) c.titles = [];
    const uid = GameState.activeClubId;
    const cur = c.stations[c.stations.length - 1];
    if (uid && (!cur || cur.clubId !== uid || cur.to)) {
        if (cur && !cur.to) cur.to = GameState.meta.season;
        const club = GameState.clubs[uid];
        c.stations.push({
            clubId: uid, club: club ? club.name : uid, league: club && GameState.leagues[club.leagueId] ? GameState.leagues[club.leagueId].name : '',
            from: GameState.meta.season, to: null, games: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, seasons: [], titles: []
        });
    }
    if (!Array.isArray(GameState.pendingCelebrations)) GameState.pendingCelebrations = [];
    return c;
}
function getCurrentStation() {
    const c = ensureCareerInitialized();
    return c.stations[c.stations.length - 1] || null;
}
function recordCareerTitle(type, name, who = null) {
    const c = ensureCareerInitialized();
    const s = who ? null : getCurrentStation();
    const uid = who ? who.clubId : GameState.activeClubId;
    const entry = { type, name, season: GameState.meta.season, clubId: uid, club: who ? who.club : getAnyClubName(uid) };
    if (who && who.captain) entry.captain = who.captain;
    if (c.titles.some(t => t.type === type && t.season === entry.season && t.clubId === uid)) return;
    c.titles.push(entry);
    if (s) s.titles.push(entry);
    GameState.pendingCelebrations.push(entry);
}
function careerProfile(career) {
    const stations = Array.isArray(career?.stations) ? career.stations : [];
    const titles = Array.isArray(career?.titles) ? career.titles : [];
    const sum = (key) => stations.reduce((s,x) => s + (Number.isFinite(x[key]) ? Math.max(0,x[key]) : 0), 0);
    const games = sum('games'), wins = sum('w'), draws = sum('d');
    const seasons = stations.flatMap(x => Array.isArray(x.seasons) ? x.seasons : []);
    const completed = seasons.filter(s => Number.isFinite(s.rank) && Number.isFinite(s.size) && s.size > 1 && s.rank >= 1 && s.rank <= s.size);
    // Letzte fünf Saisonplatzierungen; bei wenigen Spielen keine zufälligen Rufsprünge.
    const recent = completed.slice(-5);
    const placing = recent.length ? recent.reduce((s,x) => s + (1 - (x.rank-1)/(x.size-1)),0)/recent.length : 0.5;
    const ppg = games ? Math.max(0,Math.min(3,(wins*3+draws)/games)) : 0;
    const performance = (ppg-1.4)*12*Math.min(1,games/34);
    const achievements = Math.min(20, titles.filter(t=>t.type!=='promo').length*4 + seasons.filter(s=>s.promoted).length*3);
    const setbacks = Math.min(15, recent.filter(s=>s.relegated).length*5);
    const rep = Math.round(Math.max(0,Math.min(100, 40 + Math.min(12,completed.length*2) + performance + (placing-.5)*18 + achievements - setbacks)));
    const label = rep>=80?'International renommiert':rep>=65?'Etablierter Erfolgstrainer':rep>=50?'Aufstrebender Trainer':rep>=35?'Trainer im Aufbau':'Unter Druck';
    return {rep,label,games,wins,draws,ppg,seasons:completed.length,bestRank:completed.length?Math.min(...completed.map(s=>s.rank)):null,clubs:new Set(stations.map(s=>s.clubId).filter(Boolean)).size,goals:sum('gf'),against:sum('ga')};
}
function ensureCareerSeasonExpectation() {
    const club=GameState.clubs[GameState.activeClubId];
    if(!club || GameState.natCtx)return null;
    const c=ensureCareerInitialized(), existing=c.expectation;
    if(existing?.season===GameState.meta.season && existing.clubId===club.id)return existing;
    const ranked=withClubIndex(()=>Object.values(GameState.clubs).filter(x=>x.leagueId===club.leagueId)
        .map(x=>({id:x.id,rating:getClubTop11Strength(x.id)}))
        .sort((a,b)=>b.rating-a.rating||String(a.id).localeCompare(String(b.id))));
    const expected=Math.max(1,ranked.findIndex(x=>x.id===club.id)+1);
    const mood=GameState.board?.mood??70;
    const rank=Math.min(ranked.length||1,Math.max(1,expected+(mood>=85?-1:mood<35?1:0)));
    c.expectation={season:GameState.meta.season,clubId:club.id,leagueId:club.leagueId,rank,size:ranked.length};
    return c.expectation;
}

// intl_data.js
const NATIONS = {
    // UEFA
    DE: ['Deutschland', 'UEFA', 8.4, '#ffffff', '#000000'], FR: ['Frankreich', 'UEFA', 8.8, '#1d3f8f', '#ffffff'],
    ES: ['Spanien', 'UEFA', 8.8, '#c8102e', '#002f6c'], EN: ['England', 'UEFA', 8.7, '#ffffff', '#1d2b5c'],
    IT: ['Italien', 'UEFA', 8.2, '#1c5fb8', '#ffffff'], PT: ['Portugal', 'UEFA', 8.5, '#a50021', '#006600'],
    NL: ['Niederlande', 'UEFA', 8.3, '#f36c21', '#000000'], BE: ['Belgien', 'UEFA', 8.0, '#c8102e', '#000000'],
    HR: ['Kroatien', 'UEFA', 7.9, '#e3001b', '#ffffff'], CH: ['Schweiz', 'UEFA', 7.7, '#d52b1e', '#ffffff'],
    AT: ['Österreich', 'UEFA', 7.6, '#e30613', '#ffffff'], DK: ['Dänemark', 'UEFA', 7.7, '#c8102e', '#ffffff'],
    TR: ['Türkei', 'UEFA', 7.5, '#e30a17', '#ffffff'], RS: ['Serbien', 'UEFA', 7.4, '#c6363c', '#0c4076'],
    PL: ['Polen', 'UEFA', 7.3, '#ffffff', '#dc143c'], UA: ['Ukraine', 'UEFA', 7.3, '#ffd700', '#0057b7'],
    SC: ['Schottland', 'UEFA', 7.0, '#1b2a5c', '#ffffff'], CZ: ['Tschechien', 'UEFA', 7.1, '#d7141a', '#ffffff'],
    NO: ['Norwegen', 'UEFA', 7.4, '#ba0c2f', '#ffffff'], SE: ['Schweden', 'UEFA', 7.2, '#fecc00', '#006aa7'],
    HU: ['Ungarn', 'UEFA', 7.1, '#ce2939', '#ffffff'], SK: ['Slowakei', 'UEFA', 6.9, '#0b4ea2', '#ffffff'],
    SI: ['Slowenien', 'UEFA', 6.8, '#ffffff', '#005da4'], RO: ['Rumänien', 'UEFA', 6.9, '#fcd116', '#002b7f'],
    GR: ['Griechenland', 'UEFA', 7.0, '#0d5eaf', '#ffffff'], WA: ['Wales', 'UEFA', 6.9, '#d30731', '#ffffff'],
    IE: ['Irland', 'UEFA', 6.8, '#169b62', '#ffffff'], NI: ['Nordirland', 'UEFA', 6.3, '#00843d', '#ffffff'],
    AL: ['Albanien', 'UEFA', 6.6, '#e41e20', '#000000'], GE: ['Georgien', 'UEFA', 6.9, '#ffffff', '#c8102e'],
    BA: ['Bosnien-Herzegowina', 'UEFA', 6.6, '#002395', '#fecb00'], IS: ['Island', 'UEFA', 6.4, '#02529c', '#ffffff'],
    ME: ['Montenegro', 'UEFA', 6.3, '#c40308', '#d3ae3b'], MK: ['Nordmazedonien', 'UEFA', 6.3, '#ce2028', '#f9d616'],
    FI: ['Finnland', 'UEFA', 6.4, '#ffffff', '#002f6c'], BG: ['Bulgarien', 'UEFA', 6.2, '#ffffff', '#00966e'],
    IL: ['Israel', 'UEFA', 6.4, '#ffffff', '#0038b8'], XK: ['Kosovo', 'UEFA', 6.3, '#244aa5', '#d0a650'],
    LU: ['Luxemburg', 'UEFA', 5.8, '#ed2939', '#00a1de'], CY: ['Zypern', 'UEFA', 5.7, '#003b7a', '#ffffff'],
    RU: ['Russland', 'UEFA', 6.9, '#ffffff', '#0039a6'],
    // CONMEBOL
    BR: ['Brasilien', 'CONMEBOL', 8.7, '#ffdf00', '#002776'], AR: ['Argentinien', 'CONMEBOL', 8.9, '#74acdf', '#ffffff'],
    UY: ['Uruguay', 'CONMEBOL', 7.9, '#5cbfeb', '#000000'], CO: ['Kolumbien', 'CONMEBOL', 7.8, '#fcd116', '#003893'],
    EC: ['Ecuador', 'CONMEBOL', 7.4, '#ffdd00', '#034ea2'], PY: ['Paraguay', 'CONMEBOL', 7.0, '#d52b1e', '#ffffff'],
    CL: ['Chile', 'CONMEBOL', 7.0, '#d52b1e', '#0039a6'], PE: ['Peru', 'CONMEBOL', 6.8, '#ffffff', '#d91023'],
    VE: ['Venezuela', 'CONMEBOL', 6.8, '#7b1e2b', '#ffffff'],
    // CONCACAF
    US: ['USA', 'CONCACAF', 7.4, '#ffffff', '#1d2b5c'], MX: ['Mexiko', 'CONCACAF', 7.4, '#006847', '#ffffff'],
    CA: ['Kanada', 'CONCACAF', 7.1, '#d52b1e', '#ffffff'], PA: ['Panama', 'CONCACAF', 6.6, '#d21034', '#005293'],
    CR: ['Costa Rica', 'CONCACAF', 6.6, '#ce1126', '#002b7f'], JM: ['Jamaika', 'CONCACAF', 6.4, '#fed100', '#009b3a'],
    // CAF
    MA: ['Marokko', 'CAF', 7.9, '#c1272d', '#006233'], SN: ['Senegal', 'CAF', 7.6, '#ffffff', '#00853f'],
    NG: ['Nigeria', 'CAF', 7.3, '#008751', '#ffffff'], CI: ['Elfenbeinküste', 'CAF', 7.3, '#f77f00', '#ffffff'],
    EG: ['Ägypten', 'CAF', 7.1, '#ce1126', '#ffffff'], GH: ['Ghana', 'CAF', 6.9, '#ffffff', '#000000'],
    CM: ['Kamerun', 'CAF', 7.0, '#007a5e', '#ce1126'], DZ: ['Algerien', 'CAF', 7.1, '#ffffff', '#006233'],
    TN: ['Tunesien', 'CAF', 6.8, '#e70013', '#ffffff'], ZA: ['Südafrika', 'CAF', 6.6, '#ffb612', '#007749'],
    ML: ['Mali', 'CAF', 7.0, '#14b53a', '#fcd116'], GN: ['Guinea', 'CAF', 6.7, '#ce1126', '#fcd116'],
    CD: ['DR Kongo', 'CAF', 6.9, '#007fff', '#ce1021'], BF: ['Burkina Faso', 'CAF', 6.7, '#009e49', '#ef2b2d'],
    CV: ['Kap Verde', 'CAF', 6.6, '#003893', '#ffffff'], GA: ['Gabun', 'CAF', 6.5, '#fcd116', '#009e60'],
    GM: ['Gambia', 'CAF', 6.3, '#ce1126', '#0c1c8c'],
    // AFC
    JP: ['Japan', 'AFC', 7.8, '#1c2f8f', '#ffffff'], KR: ['Südkorea', 'AFC', 7.4, '#cd2e3a', '#000000'],
    AU: ['Australien', 'AFC', 7.1, '#ffcd00', '#00843d'], IR: ['Iran', 'AFC', 7.2, '#ffffff', '#da0000'],
    SA: ['Saudi-Arabien', 'AFC', 6.8, '#ffffff', '#006c35'], QA: ['Katar', 'AFC', 6.6, '#8a1538', '#ffffff'],
    UZ: ['Usbekistan', 'AFC', 6.6, '#ffffff', '#0099b5'], JO: ['Jordanien', 'AFC', 6.5, '#ffffff', '#ce1126'],
    IQ: ['Irak', 'AFC', 6.5, '#ffffff', '#007a3d'],
    // OFC
    NZ: ['Neuseeland', 'OFC', 6.2, '#ffffff', '#000000']
};
const NAT_BANNED = ['RU'];
const NAT_TOURNAMENT_HOSTS = {
    'EM2028': { hosts: ['EN', 'SC', 'WA', 'IE', 'NI'], guaranteed: [] },
    'WM2030': { hosts: ['ES', 'PT', 'MA'], guaranteed: ['ES', 'PT', 'MA'] },
    'EM2032': { hosts: ['IT', 'TR'], guaranteed: ['IT', 'TR'] },
    'WM2034': { hosts: ['SA'], guaranteed: ['SA'] }
};
const WM_QUOTAS = { CONMEBOL: 6, CONCACAF: 6, CAF: 9, AFC: 8, OFC: 1 };
const NAT_NAME_POOLS = {
    BR: [['Lucas', 'Gabriel', 'Matheus', 'Pedro', 'João', 'Rafael', 'Thiago', 'Felipe', 'Bruno', 'Vitor'], ['Silva', 'Santos', 'Oliveira', 'Souza', 'Pereira', 'Costa', 'Rodrigues', 'Almeida', 'Nascimento', 'Ferreira']],
    LAT: [['Juan', 'Santiago', 'Matías', 'Nicolás', 'Sebastián', 'Diego', 'Facundo', 'Luis', 'Carlos', 'Andrés'], ['González', 'Rodríguez', 'Gómez', 'Fernández', 'López', 'Martínez', 'Pérez', 'Sánchez', 'Romero', 'Díaz']],
    YU: [['Luka', 'Marko', 'Ivan', 'Nikola', 'Stefan', 'Filip', 'Josip', 'Mateo', 'Amar', 'Dario'], ['Horvat', 'Kovačević', 'Petrović', 'Jovanović', 'Babić', 'Marić', 'Nikolić', 'Hodžić', 'Popović', 'Perić']],
    PL: [['Jakub', 'Kacper', 'Szymon', 'Mateusz', 'Bartosz', 'Kamil', 'Piotr', 'Michał', 'Krzysztof', 'Paweł'], ['Nowak', 'Kowalski', 'Wiśniewski', 'Wójcik', 'Kamiński', 'Lewandowski', 'Zieliński', 'Szymański', 'Woźniak', 'Dąbrowski']],
    HU: [['Bence', 'Máté', 'Dániel', 'Ádám', 'Levente', 'Dominik', 'Balázs', 'Zsolt', 'Tamás', 'Gergő'], ['Nagy', 'Kovács', 'Tóth', 'Szabó', 'Horváth', 'Varga', 'Kiss', 'Molnár', 'Németh', 'Farkas']],
    RO: [['Andrei', 'Alexandru', 'Ionuț', 'Mihai', 'Răzvan', 'Florin', 'Darius', 'Denis', 'Cristian', 'Vlad'], ['Popescu', 'Ionescu', 'Popa', 'Stan', 'Dumitrescu', 'Constantin', 'Marin', 'Munteanu', 'Rusu', 'Moldovan']],
    NORD: [['Oliver', 'William', 'Lucas', 'Emil', 'Oscar', 'Viktor', 'Gustav', 'Mikkel', 'Elias', 'Anton'], ['Jensen', 'Nielsen', 'Hansen', 'Andersson', 'Johansson', 'Larsson', 'Pedersen', 'Karlsson', 'Lindqvist', 'Christensen']],
    IS: [['Jón', 'Sigurður', 'Gunnar', 'Ólafur', 'Einar', 'Kristján', 'Arnar', 'Birkir', 'Hörður', 'Aron'], ['Jónsson', 'Sigurðsson', 'Guðmundsson', 'Gunnarsson', 'Ólafsson', 'Magnússon', 'Einarsson', 'Kristjánsson', 'Stefánsson', 'Pálsson']],
    FI: [['Juho', 'Eetu', 'Aleksi', 'Onni', 'Lauri', 'Niko', 'Joonas', 'Teemu', 'Valtteri', 'Santeri'], ['Korhonen', 'Virtanen', 'Mäkinen', 'Nieminen', 'Hämäläinen', 'Laine', 'Heikkinen', 'Koskinen', 'Järvinen', 'Lehtonen']],
    BG: [['Georgi', 'Ivan', 'Dimitar', 'Nikolay', 'Petar', 'Kiril', 'Martin', 'Todor', 'Stanislav', 'Viktor'], ['Ivanov', 'Georgiev', 'Dimitrov', 'Petrov', 'Nikolov', 'Hristov', 'Stoyanov', 'Todorov', 'Kolev', 'Iliev']],
    AL: [['Arbër', 'Ermir', 'Klodian', 'Besart', 'Endrit', 'Florent', 'Granit', 'Valon', 'Dardan', 'Blerim'], ['Hoxha', 'Berisha', 'Krasniqi', 'Shala', 'Gashi', 'Kelmendi', 'Morina', 'Bytyqi', 'Rama', 'Leka']],
    GE: [['Giorgi', 'Luka', 'Levan', 'Nika', 'Davit', 'Saba', 'Irakli', 'Otar', 'Zurab', 'Lasha'], ['Beridze', 'Kapanadze', 'Gelashvili', 'Maisuradze', 'Lomidze', 'Tsiklauri', 'Kvaratskhelia', 'Chikhladze', 'Mikadze', 'Abuladze']],
    IL: [['Omer', 'Itay', 'Yonatan', 'Noam', 'Ariel', 'Daniel', 'Eden', 'Idan', 'Liel', 'Roy'], ['Cohen', 'Levi', 'Mizrahi', 'Peretz', 'Biton', 'Dahan', 'Avraham', 'Friedman', 'Azulay', 'Malka']],
    ANG: [['Jack', 'James', 'Harry', 'Liam', 'Connor', 'Ryan', 'Callum', 'Dylan', 'Ethan', 'Tyler'], ['Smith', 'Brown', 'Wilson', 'Taylor', 'Walker', 'Murphy', 'Kelly', 'Evans', 'Thomas', 'Robinson']],
    CELT: [['Liam', 'Sean', 'Conor', 'Callum', 'Ryan', 'Kieran', 'Darragh', 'Rhys', 'Owen', 'Aaron'], ['McCarthy', 'O\'Brien', 'Murphy', 'McGregor', 'Campbell', 'Jones', 'Davies', 'McLean', 'Doyle', 'O\'Neill']],
    ARAB: [['Mohamed', 'Ahmed', 'Youssef', 'Omar', 'Ali', 'Hamza', 'Karim', 'Mahmoud', 'Abdullah', 'Bilal'], ['Hassan', 'Ibrahim', 'Mansour', 'Khalil', 'Haddad', 'Saleh', 'Nasser', 'Amrani', 'Benali', 'Al-Qahtani']],
    FRAF: [['Moussa', 'Ibrahima', 'Mamadou', 'Cheikh', 'Seydou', 'Abdoulaye', 'Ousmane', 'Yves', 'Serge', 'Christian'], ['Diallo', 'Traoré', 'Koné', 'Diop', 'Ndiaye', 'Sow', 'Camara', 'Touré', 'Kouassi', 'Mbappé']],
    ANAF: [['Samuel', 'Emmanuel', 'Kelechi', 'Kwame', 'Kofi', 'Chinedu', 'Thabo', 'Sipho', 'Victor', 'Daniel'], ['Okafor', 'Mensah', 'Adeyemi', 'Owusu', 'Boateng', 'Nwankwo', 'Asante', 'Dlamini', 'Ndlovu', 'Eze']],
    JP: [['Takumi', 'Yuto', 'Kaito', 'Ren', 'Sota', 'Haruto', 'Daiki', 'Ryo', 'Kenta', 'Shota'], ['Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura', 'Kobayashi', 'Kato']],
    KR: [['Min-jun', 'Seo-jun', 'Ji-ho', 'Hyun-woo', 'Do-yun', 'Jae-sung', 'Sung-min', 'Woo-jin', 'Tae-hwan', 'Jun-young'], ['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang', 'Cho', 'Yoon', 'Jang', 'Lim']],
    IR: [['Ali', 'Mehdi', 'Reza', 'Amir', 'Hossein', 'Saeid', 'Milad', 'Omid', 'Majid', 'Sardar'], ['Rezaei', 'Hosseini', 'Karimi', 'Mohammadi', 'Ahmadi', 'Jafari', 'Ghasemi', 'Rahimi', 'Moradi', 'Taheri']],
    UZ: [['Jasur', 'Otabek', 'Eldor', 'Sherzod', 'Abbos', 'Rustam', 'Jaloliddin', 'Azizbek', 'Umar', 'Farrukh'], ['Karimov', 'Rakhimov', 'Yusupov', 'Tursunov', 'Alimov', 'Nazarov', 'Saidov', 'Ergashev', 'Khamraev', 'Akhmedov']],
    CZSK: [['Jakub', 'Tomáš', 'Lukáš', 'Martin', 'Adam', 'David', 'Matěj', 'Ondřej', 'Patrik', 'Michal'], ['Novák', 'Svoboda', 'Dvořák', 'Černý', 'Procházka', 'Kučera', 'Veselý', 'Horák', 'Němec', 'Král']]
};
const NAT_NAME_POOL_OF = {
    BR: 'BR', AR: 'LAT', UY: 'LAT', CO: 'LAT', EC: 'LAT', PY: 'LAT', CL: 'LAT', PE: 'LAT', VE: 'LAT', MX: 'LAT', CR: 'LAT', PA: 'LAT',
    HR: 'YU', RS: 'YU', BA: 'YU', ME: 'YU', MK: 'YU', SI: 'YU', PL: 'PL', HU: 'HU', RO: 'RO', DK: 'NORD', SE: 'NORD', IS: 'IS', FI: 'FI', BG: 'BG',
    AL: 'AL', XK: 'AL', GE: 'GE', IL: 'IL', US: 'ANG', CA: 'ANG', AU: 'ANG', NZ: 'ANG', JM: 'ANAF', IE: 'CELT', SC: 'CELT', WA: 'CELT', NI: 'CELT',
    MA: 'ARAB', DZ: 'ARAB', TN: 'ARAB', EG: 'ARAB', SA: 'ARAB', QA: 'ARAB', JO: 'ARAB', IQ: 'ARAB',
    SN: 'FRAF', CI: 'FRAF', CM: 'FRAF', ML: 'FRAF', GN: 'FRAF', CD: 'FRAF', BF: 'FRAF', GA: 'FRAF', CV: 'BR', GM: 'ANAF',
    NG: 'ANAF', GH: 'ANAF', ZA: 'ANAF', JP: 'JP', KR: 'KR', IR: 'IR', UZ: 'UZ', LU: 'FR', CY: 'GR'
};

// intl.js
const NAT_CODES = Object.keys(NATIONS);
const NAT_SQUAD_NEEDS = { 23: { TW: 3, DEF: 8, MID: 7, FWD: 5 }, 26: { TW: 3, DEF: 9, MID: 8, FWD: 6 } };
const NAT_STAGE_SHORT = { g: 'Vorrunde', r32: 'Sechzehntelfinale', r16: 'Achtelfinale', qf: 'Viertelfinale', sf: 'Halbfinale', f: 'Finale', win: 'Titel' };
const NAT_STAGE_RANK = { g: 0, r32: 1, r16: 2, qf: 3, sf: 4, f: 5, win: 6 };
const NAT_TOUR_DAYS = { EM: { g1: 0, g2: 6, g3: 11, r16: 17, qf: 23, sf: 27, f: 31 }, WM: { g1: 0, g2: 6, g3: 12, r32: 17, r16: 22, qf: 27, sf: 31, f: 36 } };
function natName(c) { return NATIONS[c] ? NATIONS[c][0] : (COUNTRY_LABELS[c] || c || '?'); }
function natConf(c) { return NATIONS[c] ? NATIONS[c][1] : 'UEFA'; }
function natBase(c) { return NATIONS[c] ? NATIONS[c][2] : 6.0; }
function natReq(c) { return Math.round(Math.max(5, Math.min(88, (natBase(c) - 5.5) * 25))); }
function natIsBanned(c) { return NAT_BANNED.includes(c); }
function natClamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function natNormName(n) {
    return String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/gi, 'o').replace(/æ/gi, 'ae').replace(/ß/g, 'ss').replace(/[łŁ]/g, 'l').replace(/[đĐ]/g, 'd').replace(/[ıİ]/g, 'i').replace(/[þÞ]/g, 'th')
        .toLowerCase().replace(/[^a-z' -]/g, '').replace(/\s+/g, ' ').trim();
}
let natStarMap = null;
function getStarNatMap() {
    if (natStarMap) return natStarMap;
    natStarMap = new Map();
    Object.entries(GameState.referenceData?.NAT_STAR_LIST || {}).forEach(([code, names]) => {
        names.split(';').forEach(n => { const k = natNormName(n); if (k && !natStarMap.has(k)) natStarMap.set(k, code); });
    });
    return natStarMap;
}
function natClubCountry(p) {
    if (!p || !p.clubId || p.clubId === 'free') return null;
    const c = GameState.clubs[p.clubId];
    return c ? getLeagueCountry(c.leagueId) : null;
}
const ARAB_FIRST = new Set(['mohamed', 'mohammed', 'muhammad', 'ahmed', 'ahmad', 'youssef', 'yousef', 'mahmoud', 'mustafa', 'mostafa', 'omar', 'hamza', 'karim', 'bilal', 'ayoub', 'achraf', 'hakim', 'ismael', 'riyad', 'nabil', 'sofiane', 'walid', 'tarek', 'hassan', 'hussein', 'khalid', 'abdullah', 'yassine', 'soufiane', 'anass', 'zakaria', 'mehdi', 'rachid']);
const KR_SURNAMES = new Set(['kim', 'lee', 'park', 'son', 'hwang', 'cho', 'jo', 'jeong', 'jung', 'oh', 'seol', 'bae', 'yang', 'paik', 'hong', 'choi', 'kang', 'yoon', 'lim', 'han', 'shin', 'ko', 'jang', 'baek', 'song', 'ahn', 'kwon', 'nam', 'yoo']);
function natNameCandidates(name) {
    const raw = String(name || '');
    const n = natNormName(raw);
    const toks = n.split(' ').filter(Boolean);
    if (toks.length === 0) return [];
    const last = toks[toks.length - 1];
    if (/[şğı]|İ/.test(raw) || /oglu$/.test(last)) return ['TR'];
    if (toks.length >= 2 && toks.some(t => t.includes('-')) && toks.some(t => KR_SURNAMES.has(t))) return ['KR'];
    if (/(shvili|dze|adze)$/.test(last)) return ['GE'];
    if (/(opoulos|poulos|akis|idis|iadis|ides|aras)$/.test(last)) return ['GR', 'CY'];
    if (/(escu|eanu)$/.test(last)) return ['RO'];
    if (/(enko|chuk|yuk|iuk)$/.test(last)) return ['UA'];
    if (/(ainen|inen|onen|anen)$/.test(last)) return ['FI'];
    if (/(dottir)$/.test(last) || /(sson)$/.test(last) && /[ðþ]/i.test(raw)) return ['IS'];
    if (/(sson)$/.test(last)) return ['SE', 'IS'];
    if (/(qvist|kvist|strom|gren)$/.test(last)) return ['SE', 'FI'];
    if (/(sen)$/.test(last)) return ['DK', 'NO', 'DE', 'NL'];
    if (/(wski|ski|cki|wicz|czyk|szczyk|niak)$/.test(last)) return ['PL'];
    if (/(sky|ska)$/.test(last) || /[řěů]/.test(raw)) return ['CZ', 'SK'];
    if (/(ovic|evic|ic)$/.test(last) && last.length > 4) return ['RS', 'HR', 'BA', 'SI', 'ME', 'MK'];
    if (/(qi|xha|xhaj)$/.test(last) || /xh/.test(n)) return ['AL', 'XK'];
    if (/(ov|ev|ova)$/.test(last) && last.length > 4) return ['RU', 'BG', 'UA', 'MK'];
    if (toks.includes('van') || toks.includes('vd')) return ['NL', 'BE'];
    if (/^(mc|mac)[a-z]/.test(last) && last.length > 4) return ['SC', 'IE', 'NI', 'EN'];
    if (/^o'/.test(last)) return ['IE', 'NI'];
    if (/^al-|^el-/.test(last) || toks.includes('al') || /^(abd|abdel|abdul)/.test(toks[0]) || (toks.length >= 2 && ARAB_FIRST.has(toks[0]))) return ['MA', 'DZ', 'TN', 'EG', 'SA', 'QA', 'JO', 'IQ'];
    if (/(inho|ao)$/.test(last) || n.includes('dos santos') || n.includes('da silva') || n.includes('de jesus')) return ['PT', 'BR'];
    if (/(ez)$/.test(last) && last.length > 3) return ['ES', 'AR', 'UY', 'MX', 'CO', 'CL'];
    return [];
}
function deriveNationality(p) {
    if (p.nat && NATIONS[p.nat]) return p.nat;
    const star = getStarNatMap().get(natNormName(p.name));
    if (star) return star;
    const clubC = natClubCountry(p);
    const home = clubC && NATIONS[clubC] ? clubC : null;
    const cands = natNameCandidates(p.name).filter(c => NATIONS[c]);
    const h = hashString(String(p.id) + 'nat');
    if (cands.length > 0) {
        if (home && cands.includes(home)) return home;
        // Viele Spieler mit Wurzeln im Ausland sind im Land ihres Vereins aufgewachsen
        if (home && ['DE', 'AT', 'CH', 'FR', 'BE', 'NL', 'EN', 'SE', 'DK', 'NO'].includes(home) && h % 100 < 35) return home;
        const weights = cands.map((_, i) => Math.max(1, 5 - i));
        let r = h % weights.reduce((s, w) => s + w, 0);
        for (let i = 0; i < cands.length; i++) { if (r < weights[i]) return cands[i]; r -= weights[i]; }
        return cands[0];
    }
    return home || 'DE';
}
function getPlayerNat(p) {
    if (!p) return 'DE';
    if (p.virtual) return p.nat;
    if (!p.nat || !NATIONS[p.nat]) {
        const c = natClubCountry(p);
        p.nat = (GameState.meta.natVer === 1 && c && NATIONS[c]) ? c : deriveNationality(p);
    }
    return p.nat;
}
let natSuperMap = null;
function getSuperstarMap() {
    if (natSuperMap) return natSuperMap;
    natSuperMap = new Map();
    Object.entries(GameState.referenceData?.NAT_SUPERSTARS || {}).forEach(([key, details]) => {
        const [nat, pos, r, age, club] = details;
        const names = key.split('|');
        const info = { name: names[0], nat, pos, r, age, club, key };
        names.forEach(n => natSuperMap.set(natNormName(n), info));
    });
    return natSuperMap;
}
function getSuperstarInfo(p) {
    return p && p.name ? getSuperstarMap().get(natNormName(p.name)) || null : null;
}
function ensureSuperstars() {
    const m = GameState.meta;
    if (m.starCheck === GameState.players.length + ':' + m.season) return;
    m.starCheck = GameState.players.length + ':' + m.season;
    GameState.players.forEach(p => {
        if (p.virtual) return;
        const info = getSuperstarInfo(p);
        if (!info) return;
        if (p.nat !== info.nat) p.nat = info.nat;
        if (p.starFix) return;
        p.starFix = 1;
        if (getBaseRating(p) < info.r - 0.05) setBaseRating(p, info.r);
        if ((p.talent || 3) < 4) p.talent = 4;
    });
    natVirtualStarKey = null;
}
function ensureNationalities() {
    if (GameState.meta.natVer !== 1) {
        GameState.players.forEach(p => { p.nat = deriveNationality(p); });
        GameState.meta.natVer = 1;
        return;
    }
    GameState.players.forEach(p => {
        if (p.nat && NATIONS[p.nat]) return;
        const c = natClubCountry(p);
        p.nat = c && NATIONS[c] ? c : deriveNationality(p);
    });
}
function natGroupOf(pos) { return pos === 'TW' ? 'TW' : (POS_GROUP_OF[pos] || 'MID'); }
function natHasDomesticLeague(code) { return Object.values(GameState.leagues).some(l => (l.country || 'DE') === code); }
const NAT_VIRTUAL_POS = ['TW', 'TW', 'TW', 'IV', 'IV', 'IV', 'IV', 'IV', 'LV', 'LV', 'RV', 'RV', 'DM', 'DM', 'DM', 'ZM', 'ZM', 'ZM', 'ZM', 'OM', 'OM', 'LM', 'RM', 'LA', 'LA', 'RA', 'RA', 'ST', 'ST', 'ST'];
const natVirtualCache = {};
let natVirtualStarKey = null;
function getMissingStars(code) {
    const have = new Set(GameState.players.filter(p => !p.virtual).map(p => natNormName(p.name)));
    const out = [];
    Object.entries(GameState.referenceData?.NAT_SUPERSTARS || {}).forEach(([key, details], i) => {
        const [nat, pos, r, age, club] = details;
        if (nat !== code) return;
        if (key.split('|').some(n => have.has(natNormName(n)))) return;
        out.push({ id: `v_${code}_s${i}`, name: key.split('|')[0], pos, rating: r, age, virtual: true, nat: code, starClub: club });
    });
    return out;
}
function getVirtualNatPlayers(code) {
    const vk = GameState.players.length + ':' + Object.keys(GameState.leagues).length;
    if (natVirtualStarKey !== vk) { Object.keys(natVirtualCache).forEach(k => delete natVirtualCache[k]); natVirtualStarKey = vk; }
    if (natVirtualCache[code]) return natVirtualCache[code];
    const stars = getMissingStars(code);
    if (natHasDomesticLeague(code)) { natVirtualCache[code] = stars; return stars; }
    const pool = (PLAYER_NAME_POOLS[code]) || NAT_NAME_POOLS[NAT_NAME_POOL_OF[code]] || PLAYER_NAME_POOLS[NAT_NAME_POOL_OF[code]] || PLAYER_NAME_POOLS.DE;
    const base = natBase(code);
    const seenPos = {};
    const used = new Set();
    const list = NAT_VIRTUAL_POS.map((pos, i) => {
        const k = seenPos[pos] = (seenPos[pos] || 0) + 1;
        const h = hashString(code + 'v' + i);
        let name = `${pool[0][h % pool[0].length]} ${pool[1][(h >>> 5) % pool[1].length]}`;
        if (used.has(name)) name = `${pool[0][(h >>> 9) % pool[0].length]} ${pool[1][(h >>> 13) % pool[1].length]}`;
        used.add(name);
        return { id: `v_${code}_${i}`, name, pos, rating: parseFloat(natClamp(base - 0.45 - (k - 1) * 0.3 - (h % 25) / 100, 3.5, 9.5).toFixed(1)), age: 21 + (h % 13), virtual: true, nat: code };
    });
    natVirtualCache[code] = stars.concat(list);
    return natVirtualCache[code];
}
let natIndexCache = null;
function buildNatIndex() {
    const byNat = {};
    const byId = new Map();
    GameState.players.forEach(p => {
        byId.set(p.id, p);
        if (!p.clubId || p.clubId === 'free' || p.virtual) return;
        const n = getPlayerNat(p);
        (byNat[n] = byNat[n] || []).push(p);
    });
    natIndexCache = { byNat, byId, tick: Date.now() };
    return natIndexCache;
}
function natIndex(fresh = false) {
    if (!natIndexCache || fresh || Date.now() - natIndexCache.tick > 4000) buildNatIndex();
    return natIndexCache;
}
function natPlayerById(id) {
    if (String(id).startsWith('v_')) { const code = String(id).split('_')[1]; return getVirtualNatPlayers(code).find(v => v.id === id) || null; }
    return natIndex().byId.get(id) || null;
}
function natEffRating(p) {
    if (!p) return 5;
    if (p.virtual) return p.rating;
    return p.rating - fitnessPenalty(p) + (p.form || 0) * 0.3;
}
function natCandidates(code) {
    const real = (natIndex().byNat[code] || []).filter(p => !isPlayerInjured(p));
    return real.concat(getVirtualNatPlayers(code));
}
function autoNatSquad(code, size = 23, noise = 0.15, keep = []) {
    const needs = NAT_SQUAD_NEEDS[size] || NAT_SQUAD_NEEDS[23];
    const cands = natCandidates(code);
    const score = (p) => natEffRating(p) + (Math.random() - 0.5) * 2 * noise + (keep.includes(p.id) ? 0.12 : 0) - Math.max(0, (p.age || 25) - 33) * 0.1;
    const scored = cands.map(p => ({ p, s: score(p) })).sort((a, b) => b.s - a.s);
    const picked = [];
    const taken = new Set();
    Object.keys(needs).forEach(g => {
        scored.filter(x => natGroupOf(x.p.pos) === g).slice(0, needs[g]).forEach(x => { picked.push(x.p.id); taken.add(x.p.id); });
    });
    scored.forEach(x => { if (picked.length < size && !taken.has(x.p.id)) { picked.push(x.p.id); taken.add(x.p.id); } });
    const squad = picked.slice(0,size);
    const selected = new Set(squad);
    const candidates = scored.filter(x=>!x.p.virtual && x.p.age<=22 && !selected.has(x.p.id) &&
        getPotential(x.p)-x.p.rating>=.25);
    for(const pick of candidates.slice(0,2)) {
        const group=natGroupOf(pick.p.pos);
        const slot=squad.findLastIndex(id=>{
            const player=natPlayerById(id);
            return player && natGroupOf(player.pos)===group && (player.age>=29 || player.virtual) &&
                natEffRating(player)-natEffRating(pick.p)<=.22;
        });
        if(slot>=0) squad[slot]=pick.p.id;
    }
    return squad;
}
function natLineupBase(p) {
    return natEffRating(p);
}
function natBestXI(ids, prefer = null, fixedFormation = null, vsSlots = null) {
    const pl = [...new Set(ids)].map(natPlayerById).filter(p => p && !(p.virtual ? false : isPlayerInjured(p)));
    if (!pl.length) return { xi: [], bench: [], formation: '4-4-2', slots: [], str: 5 };
    const prep = prepLineupSquad(pl, natLineupBase);
    const best = fixedFormation && FORMATIONS[fixedFormation]
        ? { formation: fixedFormation, xi: assignFormationXI(prep, FORMATIONS[fixedFormation]) }
        : pickBestFormation(prep, prefer, vsSlots);
    const slots = best.xi;
    const xi = slots.filter(x => x.p).map(x => x.p);
    const inXi = new Set(xi.map(p => p.id));
    const bench = pl.filter(p => !inXi.has(p.id)).sort((a, b) => natEffRating(b) - natEffRating(a)).slice(0, MAX_BENCH_SIZE);
    const str = slots.reduce((s2, x) => s2 + x.eff, 0) / 11;
    return { xi, bench, formation: best.formation, slots, str };
}
function natTeamStrength(xi) {
    if (xi && !Array.isArray(xi) && typeof xi.str === 'number') return xi.str;
    if (!xi || !xi.length) return 5;
    return xi.reduce((s2, p) => s2 + natEffRating(p), 0) / Math.max(11, xi.length);
}
function natPreferredFormation(code) {
    const t = GameState.intl;
    if (t && t.user && t.user.nat === code && t.userFormation && FORMATIONS[t.userFormation]) return t.userFormation;
    const keys = Object.keys(FORMATIONS);
    return keys[hashString(String(code) + ':nf') % keys.length];
}
function natEloStart(c) { return Math.round(1000 + (natBase(c) - 6) * 260); }
function ensureIntlInitialized() {
    ensureNationalities();
    ensureSuperstars();
    if (!GameState.intl || typeof GameState.intl !== 'object') {
        GameState.intl = { v: 1, season: null, elo: {}, coaches: {}, user: null, userSquad: [], userTactic: 'bal', offers: [], vac: [], windows: [], quali: null, results: [], tour: null, history: [], followNat: null };
    }
    const t = GameState.intl;
    NAT_CODES.forEach(c => {
        if (typeof t.elo[c] !== 'number') t.elo[c] = natEloStart(c);
        if (!t.coaches[c]) t.coaches[c] = natRandomCoachName(c);
    });
    ['offers', 'vac', 'windows', 'results', 'history', 'userSquad', 'liveQueue'].forEach(k => { if (!Array.isArray(t[k])) t[k] = []; });
    ensureIntlSeason(true);
    // Verpasste Länderspiele (z. B. alter Spielstand) still nachholen
    const now = GameState.meta.currentDate || getCurrentGameDate();
    intlPlayDueWindows(now, true);
    return t;
}
function natRandomCoachName(c) {
    const pool = PLAYER_NAME_POOLS[c] || NAT_NAME_POOLS[NAT_NAME_POOL_OF[c]] || PLAYER_NAME_POOLS[NAT_NAME_POOL_OF[c]] || [STAFF_FIRST_NAMES, STAFF_LAST_NAMES];
    const r = (a) => a[Math.floor(Math.random() * a.length)];
    return `${r(pool[0])} ${r(pool[1])}`;
}
function intlTourComp(year) { return year % 4 === 0 ? 'EM' : (year % 4 === 2 ? 'WM' : null); }
function nextTournamentYear(fromYear, nat = null) {
    let y = fromYear;
    while (!intlTourComp(y) || (nat && natConf(nat) !== 'UEFA' && intlTourComp(y) !== 'WM')) y++;
    return y;
}
function intlFollowNat() {
    const t = GameState.intl;
    if (t.user) return t.user.nat;
    if (t.followNat && NATIONS[t.followNat]) return t.followNat;
    const c = getLeagueCountry(getUserLeagueId());
    return NATIONS[c] ? c : 'DE';
}
function ensureIntlSeason(silent = false) {
    const t = GameState.intl;
    if (!t) return;
    const season = GameState.meta.season;
    if (t.season === season && t.windows.length) return;
    const first = !t.season;
    // v1.27: offene Live-Länderspiele der Vorsaison still abschließen
    if (Array.isArray(t.liveQueue) && t.liveQueue.length) natLiveResolveQueue();
    // Offenes Turnier der Vorsaison abschließen
    if (t.tour && !t.tour.done) { natSimulateRestOfTournament(true); }
    if (t.tour && t.tour.done) t.tour = null;
    t.season = season;
    t.results = [];
    t.windows = buildSeasonWindows();
    const Y = getCurrentSeasonEndYear();
    const comp = intlTourComp(Y);
    t.quali = comp ? drawQualification(comp, Y) : null;
    t.windows.forEach(w => { w.type = t.quali ? 'quali' : 'friendly'; });
    if (!first) {
        // Einige Verbände wechseln im Sommer den Trainer
        NAT_CODES.forEach(c => {
            if (t.user && t.user.nat === c) return;
            if (Math.random() < 0.08) t.vac.push(c);
        });
        // Vertrag des Nationaltrainers ausgelaufen?
        if (t.user && t.user.untilYear < Y) intlUserLeaves('contract');
    } else {
        // Spielstart: ein paar Verbände suchen gerade einen Trainer
        const shuffled = [...NAT_CODES].filter(c => !natIsBanned(c)).sort(() => Math.random() - 0.5);
        shuffled.slice(0, 4).forEach(c => t.vac.push(c));
        const small = shuffled.filter(c => natReq(c) <= 30 && !t.vac.includes(c));
        if (small.length) t.vac.push(small[0]);
    }
    intlHandleVacancies(silent && first ? false : silent);
}
function buildSeasonWindows() {
    const lid = getUserLeagueId();
    const total = getLeagueTotalMatchdays(lid);
    const res = [];
    if (!total) return res;
    let prev = getMatchdayDate(lid, 1);
    for (let md = 2; md <= total && res.length < 3; md++) {
        const d = getMatchdayDate(lid, md);
        if (dayDiff(prev, d) === 14) {
            const s = fromISODate(prev);
            res.push([toISODate(addDaysDate(s, 5)), toISODate(addDaysDate(s, 8))]);
        }
        prev = d;
    }
    const last = fromISODate(getMatchdayDate(lid, total));
    let k = 0;
    while (res.length < 3) { res.push([toISODate(addDaysDate(last, 5 + 7 * k)), toISODate(addDaysDate(last, 8 + 7 * k))]); k++; }
    return res.map((d, i) => ({ id: `w${i}`, d, type: 'friendly', nominated: false, done: false, called: {}, fx: null }));
}
function natUefaTeams() { return NAT_CODES.filter(c => natConf(c) === 'UEFA' && !natIsBanned(c)); }
function drawQualification(comp, year) {
    const t = GameState.intl;
    const teams = natUefaTeams().sort((a, b) => t.elo[b] - t.elo[a]).slice(0, 40);
    const nG = 10;
    const pots = [0, 1, 2, 3].map(i => teams.slice(i * nG, (i + 1) * nG).sort(() => Math.random() - 0.5));
    const groups = [];
    for (let g = 0; g < nG; g++) {
        const tt = pots.map(p => p[g]).filter(Boolean);
        const ROUNDS = [[[0, 1], [2, 3]], [[2, 0], [1, 3]], [[0, 3], [1, 2]], [[1, 0], [3, 2]], [[0, 2], [3, 1]], [[3, 0], [2, 1]]];
        const m = [];
        ROUNDS.forEach((pairs, r) => pairs.forEach(([a, b]) => { if (tt[a] && tt[b]) m.push([tt[a], tt[b], null, null, r]); }));
        groups.push({ n: String.fromCharCode(65 + g), t: tt, m });
    }
    return { comp, year, groups, done: false };
}
function natGroupTable(teams, matches, rule = null) {
    const rows = {};
    teams.forEach(c => { rows[c] = newTableRow(c, c); });
    matches.forEach(m => tableAddResult(rows, m[0], m[1], m[2], m[3]));
    const elo = GameState.intl.elo;
    const uefa = rule ? rule === 'uefa' : teams.every(c => natConf(c) === 'UEFA');
    const list = Object.values(rows).map(r => ({ ...r, gd: r.gf - r.ga }));
    const h2h = (ids) => {
        const set = new Set(ids), mini = {};
        ids.forEach(c => { mini[c] = newTableRow(c, c); });
        matches.forEach(m => { if (set.has(m[0]) && set.has(m[1])) tableAddResult(mini, m[0], m[1], m[2], m[3]); });
        Object.values(mini).forEach(r => { r.gd = r.gf - r.ga; });
        return mini;
    };
    const overall = (a, b) => b.gd - a.gd || b.gf - a.gf;
    let sorted;
    if (uefa) {
        list.sort((a, b) => b.points - a.points);
        sorted = [];
        for (let i = 0; i < list.length;) {
            let j = i;
            while (j < list.length && list[j].points === list[i].points) j++;
            const block = list.slice(i, j);
            if (block.length > 1) {
                const mini = h2h(block.map(r => r.clubId));
                block.sort((a, b) => {
                    const x = mini[a.clubId], y = mini[b.clubId];
                    return y.points - x.points || y.gd - x.gd || y.gf - x.gf || overall(a, b) || (elo[b.clubId] || 0) - (elo[a.clubId] || 0);
                });
            }
            sorted.push(...block);
            i = j;
        }
    } else {
        sorted = list.sort((a, b) => {
            const r = b.points - a.points || overall(a, b);
            if (r) return r;
            const mini = h2h([a.clubId, b.clubId]);
            return mini[b.clubId].points - mini[a.clubId].points || (elo[b.clubId] || 0) - (elo[a.clubId] || 0);
        });
    }
    return sorted.map(r => ({ c: r.clubId, sp: r.played, s: r.won, u: r.drawn, n: r.lost, gf: r.gf, ga: r.ga, pts: r.points }));
}
function natShootoutScore(winner, d = 0) {
    for (let guard = 0; guard < 50; guard++) {
        const ph = natClamp(0.76 + d * 0.01, 0.6, 0.9), pa = natClamp(0.76 - d * 0.01, 0.6, 0.9);
        let h = 0, a = 0, nh = 0, na = 0;
        while (true) {
            if (Math.random() < ph) h++; nh++;
            if (nh <= 5 && (h > a + (5 - na) || a > h + (5 - nh))) break;
            if (Math.random() < pa) a++; na++;
            if (nh <= 5 && na <= 5 && (h > a + (5 - na) || a > h + (5 - nh))) break;
            if (nh >= 5 && na >= 5 && nh === na && h !== a) break;
            if (nh > 15) break;
        }
        if (h === a) continue;
        const w = h > a ? 'h' : 'a';
        return w === winner ? `${h}:${a}` : `${a}:${h}`;
    }
    return winner === 'h' ? '5:4' : '4:5';
}
const natAttackW = (pos) => (ATTACK_WEIGHTS[pos] || ({ ST: 5, LA: 4, RA: 4, OM: 4, LM: 3, RM: 3, ZM: 3, DM: 1.5, LV: 1.2, RV: 1.2, IV: 1, TW: 0.02 })[pos] || 1);
function natTacticMult(code) {
    const t = GameState.intl;
    if (!t.user || t.user.nat !== code) return [1, 1];
    return { off: [1.15, 1.12], bal: [1, 1], def: [0.82, 0.8] }[t.userTactic || 'bal'];
}
function natGoalRates(sH, sA, h, a, homeXI, awayXI) {
    const d = sH - sA;
    let lh = natClamp(1.3 * Math.exp(0.62 * d), 0.15, 4.2);
    let la = natClamp(1.3 * Math.exp(-0.62 * d), 0.15, 4.2);
    const th = natTacticMult(h), ta = natTacticMult(a);
    lh *= th[0]; la *= th[1];
    la *= ta[0]; lh *= ta[1];
    const national = GameState.intl;
    const user = national.user?.nat;
    const tactic = national.tactics;
    if (tactic && isAdvancedTactic(tactic) && (user===h || user===a)) {
        const userHome = user===h, xi = userHome?homeXI:awayXI;
        if (xi?.slots?.length) {
            const rows = xi.slots.flatMap(({p,pos},slot)=>p ? [{player:p,position:pos,role:tacticalRole(tactic,slot,pos)}] : []);
            const profile = buildTacticalStrengthProfile(tactic,rows);
            const duel = evaluateTacticalDuel(profile,TACTICAL_DEFAULT,{userHome,pressing:tactic.pressing || 'mid'});
            lh *= duel.home; la *= duel.away;
        }
    }
    return { lh, la, d };
}
function natPlayMatch(h, a, ctx) {
    const sqH = (ctx.squads && ctx.squads[h]) || autoNatSquad(h, 23);
    const sqA = (ctx.squads && ctx.squads[a]) || autoNatSquad(a, 23);
    const H = natBestXI(sqH, natPreferredFormation(h)), A = natBestXI(sqA, natPreferredFormation(a));
    let sH = natTeamStrength(H) + (Math.random() - 0.5) * 0.2;
    let sA = natTeamStrength(A) + (Math.random() - 0.5) * 0.2;
    if (ctx.homeAdv) sH += 0.18;
    if (ctx.hosts) { if (ctx.hosts.includes(h)) sH += 0.15; if (ctx.hosts.includes(a)) sA += 0.15; }
    const { lh, la, d } = natGoalRates(sH, sA, h, a,H,A);
    let hg = poissonSample(lh, 11), ag = poissonSample(la, 11);
    let et = false, pens = null;
    if (ctx.knockout && hg === ag) {
        et = true;
        hg += poissonSample(lh * 0.33, 11); ag += poissonSample(la * 0.33, 11);
        if (hg === ag) pens = Math.random() < 0.5 + natClamp(d * 0.08, -0.15, 0.15) ? 'h' : 'a';
    }
    const ps = pens ? natShootoutScore(pens, d) : null;
    // Torschützen (nur Spieler auf dem Platz, gewichtet nach der Position, auf der sie spielen)
    const scorers = [];
    const field = (X) => X.slots.filter(x => x.p && x.pos !== 'TW');
    const pick = (X) => { const f = field(X); const x = f.length ? pickWeighted(f, s2 => natAttackW(s2.pos) * Math.pow(Math.max(1, s2.eff) / 7, 2)) : null; return x ? x.p : null; };
    const maxMin = et ? 120 : 90;
    for (let i = 0; i < hg; i++) { const p = pick(H); if (p) scorers.push(['h', p.name, 1 + Math.floor(Math.random() * maxMin), p.id]); }
    for (let i = 0; i < ag; i++) { const p = pick(A); if (p) scorers.push(['a', p.name, 1 + Math.floor(Math.random() * maxMin), p.id]); }
    scorers.sort((x, y) => x[2] - y[2]);
    const apps = (X) => X.xi.map(p => ({ p, mins: 90 })).concat(X.bench.slice(0, 3).map(p => ({ p, mins: 25 })));
    return natFinishMatch(h, a, ctx, { hg, ag, et, pens, ps, scorers, appsH: apps(H), appsA: apps(A) });
}
function natFinishMatch(h, a, ctx, res) {
    const t = GameState.intl;
    const { hg, ag, et, pens, scorers } = res;
    const k = ctx.k || 25;
    const exp = 1 / (1 + Math.pow(10, (t.elo[a] - t.elo[h] - (ctx.homeAdv ? 60 : 0)) / 400));
    const rs = hg > ag ? 1 : (hg < ag ? 0 : (pens ? (pens === 'h' ? 0.6 : 0.4) : 0.5));
    const g = Math.abs(hg - ag) <= 1 ? 1 : (Math.abs(hg - ag) === 2 ? 1.5 : 1.75 + (Math.abs(hg - ag) - 3) / 8);
    const delta = Math.round(k * g * (rs - exp));
    t.elo[h] += delta; t.elo[a] -= delta;
    if (ctx.effects !== false) {
        (res.appsH || []).concat(res.appsA || []).forEach(x => { if (x.mins > 0) natApplyAppearance(x.p, x.mins, ctx); });
        scorers.forEach(s2 => { const p = natPlayerById(s2[3]); if (p && !p.virtual) { p.intlGoals = (p.intlGoals || 0) + 1; if (ctx.report && p.clubId === GameState.activeClubId) ctx.report.goals.push(`${p.name} (${natName(getPlayerNat(p))})`); } });
    }
    if (ctx.scorerTable) scorers.forEach(s2 => { const nat = s2[0] === 'h' ? h : a; const key = s2[1] + '|' + nat; ctx.scorerTable[key] = (ctx.scorerTable[key] || 0) + 1; });
    if (t.user && (t.user.nat === h || t.user.nat === a)) natRecordUserGame(h, a, hg, ag, pens);
    recordNationalTeamResult(h,a,ctx,res);
    return { h, a, hg, ag, et, pens, ps: res.ps || null, sc: scorers.map(s2 => [s2[0], s2[1], s2[2]]) };
}
function natApplyAppearance(p, mins, ctx) {
    if (!p || p.virtual) return;
    p.caps = (p.caps || 0) + 1;
    if (ctx.effects === 'stats') return;
    const own = p.clubId === GameState.activeClubId;
    // Belastung nur für eigene Spieler festhalten (hält den Spielstand klein)
    if (own) {
        const drain = (mins >= 45 ? 7 * Math.min(1, mins / 90) : 2) * getConditionDrainFactor(p);
        p.fit = Math.max(25, parseFloat((getFitness(p) - drain).toFixed(1)));
        if (ctx.tourFatigue) p.tFat = Math.min(30, (p.tFat || 0) + (mins >= 60 ? 4 : 1.5));
    }
    if (mins >= 45 && !ctx.noInjury && Math.random() < 0.011 * Math.min(1, mins / 90) * (hasTrait(p, 'fragile') ? 1.8 : 1)) {
        const n = 1 + Math.floor(Math.random() * 3);
        p.injuredMatches = Math.max(p.injuredMatches || 0, n);
        p.injuryReason = `Verletzung bei der Nationalmannschaft (${natName(getPlayerNat(p))})`;
        if (p.clubId === GameState.activeClubId) {
            removePlayerFromMatchSquad(p.id);
            if (ctx.report) ctx.report.injuries.push(`${p.name} – fällt ${n} ${n === 1 ? 'Spiel' : 'Spiele'} aus`);
        }
    }
    if (ctx.report && p.clubId === GameState.activeClubId) ctx.report.apps[p.name] = (ctx.report.apps[p.name] || 0) + 1;
}
function natRecordUserGame(h, a, hg, ag, pens) {
    const u = GameState.intl.user;
    const mine = u.nat === h ? [hg, ag] : [ag, hg];
    u.g = (u.g || 0) + 1;
    u.gf = (u.gf || 0) + mine[0]; u.ga = (u.ga || 0) + mine[1];
    const won = mine[0] > mine[1] || (mine[0] === mine[1] && pens && ((pens === 'h') === (u.nat === h)));
    if (mine[0] > mine[1]) u.w = (u.w || 0) + 1;
    else if (mine[0] < mine[1]) u.l = (u.l || 0) + 1;
    else u.d = (u.d || 0) + 1;
    const st = natCurrentStation();
    if (st) { st.g++; st.gf += mine[0]; st.ga += mine[1]; if (mine[0] > mine[1]) st.w++; else if (mine[0] < mine[1]) st.l++; else st.d++; }
    return won;
}
function natUserSquadValid(size = 23) {
    const t = GameState.intl;
    const ok = t.userSquad.filter(id => { const p = natPlayerById(id); return p && (p.virtual || (getPlayerNat(p) === t.user.nat && p.clubId && p.clubId !== 'free' && !isPlayerInjured(p))); });
    let filled = false;
    if (ok.length < 18) {
        const extra = autoNatSquad(t.user.nat, size, 0, ok).filter(id => !ok.includes(id));
        while (ok.length < Math.min(size, 20) && extra.length) ok.push(extra.shift());
        filled = true;
    }
    return { ids: ok.slice(0, size), filled };
}
function natBuildFixtures(w, wi) {
    const t = GameState.intl;
    if (w.type === 'quali' && t.quali) {
        return [0, 1].map(k => {
            const r = wi * 2 + k;
            const list = [];
            t.quali.groups.forEach(g => g.m.forEach(m => { if (m[4] === r) list.push([m[0], m[1]]); }));
            return list;
        });
    }
    // Testspiele: Gegner ähnlicher Stärke
    return [0, 1].map(() => {
        const teams = NAT_CODES.filter(c => !natIsBanned(c)).map(c => ({ c, s: t.elo[c] + (Math.random() - 0.5) * 300 })).sort((x, y) => y.s - x.s).map(x => x.c);
        const list = [];
        for (let i = 0; i + 1 < teams.length; i += 2) list.push(Math.random() < 0.5 ? [teams[i], teams[i + 1]] : [teams[i + 1], teams[i]]);
        return list;
    });
}
function natNominateWindow(w, wi, silent) {
    const t = GameState.intl;
    w.fx = natBuildFixtures(w, wi);
    const playing = new Set();
    w.fx.forEach(day => day.forEach(([h, a]) => { playing.add(h); playing.add(a); }));
    natIndex(true);
    let autoFilled = false;
    w.called = {};
    playing.forEach(c => {
        if (t.user && t.user.nat === c) { const r = natUserSquadValid(23); w.called[c] = r.ids; autoFilled = r.filled; }
        else w.called[c] = autoNatSquad(c, 23, 0.15, (t.lastCalled && t.lastCalled[c]) || []);
    });
    t.lastCalled = {};
    Object.keys(w.called).forEach(c => { t.lastCalled[c] = w.called[c].filter(id => !String(id).startsWith('v_')).slice(0, 23); });
    w.nominated = true;
    natDutyCache.delete(w.id);
    if (silent) return;
    const mine = natOwnCalled(w);
    mine.forEach(p => adjustPlayerMotivation(p, 2));
    const label = w.type === 'quali' ? `${t.quali.comp}-Qualifikation` : 'Testspiele';
    if (mine.length) {
        addInbox('🌍', `Länderspielpause: ${mine.length} Spieler abgestellt`, `Vom ${formatGameDate(w.d[0])} bis ${formatGameDate(w.d[1])} (${label}) sind folgende Spieler bei ihren Nationalmannschaften und fehlen im Vereinstraining:\n${mine.map(p => `• ${p.name} (${p.pos}) – ${natName(getPlayerNat(p))}`).join('\n')}\n\nNach der Rückkehr ist mit etwas Müdigkeit zu rechnen.`, 'squad');
    }
    if (t.user && w.called[t.user.nat]) {
        const opp = w.fx.map(day => { const m = day.find(x => x.includes(t.user.nat)); return m ? (m[0] === t.user.nat ? `vs. ${natName(m[1])} (H)` : `in ${natName(m[0])} (A)`) : null; }).filter(Boolean);
        addInbox('📋', `Kader ${natName(t.user.nat)} gemeldet`, `Für die Länderspiele ${opp.join(' und ')} hast du ${w.called[t.user.nat].length} Spieler nominiert.${autoFilled ? ' Dein Kader war unvollständig – der Co-Trainer hat ihn aufgefüllt.' : ''} Änderungen sind bis zum Anpfiff unter 🌍 NATIONALTEAM → KADER möglich.`, 'board');
    }
}
function natOwnCalled(w) {
    const uid = GameState.activeClubId;
    const out = [];
    Object.values(w.called || {}).forEach(ids => ids.forEach(id => { const p = natPlayerById(id); if (p && !p.virtual && p.clubId === uid) out.push(p); }));
    return out;
}
const natDutyCache = new Map();
function isPlayerOnIntlDuty(p, iso) {
    const t = GameState.intl;
    if (!t || !p) return false;
    for (const w of t.windows) {
        if (!w.nominated || w.done) continue;
        const from = toISODate(addDaysDate(fromISODate(w.d[0]), -2));
        if (iso < from || iso > w.d[1]) continue;
        let set = natDutyCache.get(w.id);
        if (!set) { set = new Set(); Object.values(w.called).forEach(ids => ids.forEach(id => set.add(id))); natDutyCache.set(w.id, set); }
        if (set.has(p.id)) return true;
    }
    return false;
}
function intlPrepare(newISO) {
    const t = GameState.intl;
    if (!t) return;
    ensureIntlSeason();
    t.windows.forEach((w, i) => {
        if (w.nominated || w.done) return;
        if (toISODate(addDaysDate(fromISODate(w.d[0]), -14)) <= newISO) natNominateWindow(w, i, false);
    });
}
function intlProcess(newISO) {
    const t = GameState.intl;
    if (!t) return;
    intlPlayDueWindows(newISO, false);
    intlExpireOffers(newISO);
}
function intlPlayDueWindows(nowISO, silent) {
    const t = GameState.intl;
    t.windows.forEach((w, i) => {
        if (w.done || w.d[1] > nowISO) return;
        if (!w.nominated) natNominateWindow(w, i, true);
        natPlayWindow(w, i, silent);
    });
    natCheckQualiComplete(silent);
}
function natPlayWindow(w, wi, silent) {
    if (w.done) return;
    const t = GameState.intl;
    const report = { apps: {}, goals: [], injuries: [] };
    const lines = [];
    const follow = intlFollowNat();
    w.fx.forEach((day, k) => {
        day.forEach(([h, a]) => {
            // v1.27: Spiele deiner Nationalmannschaft spielst du selbst im Live-Ticker (Aufstellung & Wechsel)
            if (!silent && t.user && (h === t.user.nat || a === t.user.nat)) {
                if (!Array.isArray(t.liveQueue)) t.liveQueue = [];
                t.liveQueue.push({ id: `nl_${w.id}_${k}`, kind: 'window', wi, k, h, a, d: w.d[k], c: w.type === 'quali' ? 'Q' : 'F', comp: w.type === 'quali' && t.quali ? `${t.quali.comp}-Qualifikation` : 'Testspiel', squads: { [h]: [...(w.called[h] || [])], [a]: [...(w.called[a] || [])] }, kf: w.type === 'quali' ? 30 : 20 });
                return;
            }
            const r = natPlayMatch(h, a, { squads: w.called, homeAdv: true, effects: silent ? 'stats' : true, report, date:w.d[k], resultId:`window:${w.id}_${k}`, k: w.type === 'quali' ? 30 : 20 });
            r.d = w.d[k];
            r.c = w.type === 'quali' ? 'Q' : 'F';
            if (w.type === 'quali' && t.quali) {
                t.quali.groups.forEach(g => g.m.forEach(m => { if (m[0] === h && m[1] === a && m[4] === wi * 2 + k) { m[2] = r.hg; m[3] = r.ag; } }));
            }
            const keepScorers = (t.user && (h === t.user.nat || a === t.user.nat)) || h === follow || a === follow;
            if (!keepScorers) delete r.sc;
            delete r.et;
            t.results.push(r);
            if (keepScorers) lines.push(natResultLine(r));
        });
    });
    w.done = true;
    w.called = {};
    natDutyCache.delete(w.id);
    if (silent) return;
    const own = Object.keys(report.apps);
    const label = w.type === 'quali' ? `${t.quali.comp}-Qualifikation` : 'Testspiele';
    let text = `${label} vom ${formatGameDate(w.d[0])} bis ${formatGameDate(w.d[1])}:\n${lines.join('\n') || '–'}`;
    const liveMine = natLiveQueue().filter(e => e.id.startsWith(`nl_${w.id}_`));
    if (liveMine.length) text += `\n\n🔴 Deine Spiele als Nationaltrainer spielst du selbst im Live-Ticker: ${liveMine.map(e => `${natName(e.h)} – ${natName(e.a)}`).join(', ')} (▶ WEITER).`;
    if (own.length) text += `\n\nDeine Spieler: ${own.map(n => `${n} (${report.apps[n]} Sp.)`).join(', ')}`;
    if (report.goals.length) text += `\n⚽ Tore: ${report.goals.join(', ')}`;
    if (report.injuries.length) text += `\n🚑 Verletzt zurück: ${report.injuries.join(', ')}`;
    addInbox('🌍', 'Länderspielpause beendet', text, report.injuries.length ? 'injury' : 'league');
}
function natResultLine(r) {
    const sc = (r.sc || []).map(s => `${s[1]} ${s[2]}'`).join(', ');
    return `${natName(r.h)} ${r.hg}:${r.ag}${natKoSuffix(r)} ${natName(r.a)}${sc ? ` – ${sc}` : ''}`;
}
function natKoSuffix(r) {
    if (r.pens) return ` (i.E. ${r.ps || (r.pens === 'h' ? 'Sieg ' + natName(r.h) : 'Sieg ' + natName(r.a))})`;
    return r.et ? ' n.V.' : '';
}
function natCheckQualiComplete(silent) {
    const t = GameState.intl;
    if (!t.quali || t.quali.done) return;
    if (!t.quali.groups.every(g => g.m.every(m => m[2] !== null && m[2] !== undefined))) return;
    t.quali.done = true;
    natCreateTournament(silent);
}
function natCreateTournament(silent) {
    const t = GameState.intl;
    const q = t.quali;
    const key = `${q.comp}${q.year}`;
    const hostCfg = NAT_TOURNAMENT_HOSTS[key] || { hosts: [], guaranteed: [] };
    const tables = q.groups.map(g => natGroupTable(g.t, g.m, 'uefa'));
    const winners = tables.map(tb => tb[0]);
    const runners = tables.map(tb => tb[1]);
    const thirds = tables.map(tb => tb[2]).filter(Boolean);
    const rank = (list) => [...list].sort((x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf);
    let uefa;
    if (q.comp === 'EM') uefa = [...winners, ...runners, ...rank(thirds).slice(0, 4)].map(r => r.c);
    else uefa = [...winners, ...rank(runners).slice(0, 6)].map(r => r.c);
    // Gastgeber mit sicherem Startplatz
    hostCfg.guaranteed.filter(c => natConf(c) === 'UEFA' && !uefa.includes(c)).forEach(c => { uefa.pop(); uefa.unshift(c); });
    let teams = [...uefa];
    if (q.comp === 'WM') {
        const others = [];
        Object.keys(WM_QUOTAS).forEach(conf => {
            const pool = NAT_CODES.filter(c => natConf(c) === conf && !natIsBanned(c)).map(c => ({ c, s: t.elo[c] + (Math.random() - 0.5) * 160 })).sort((a, b) => b.s - a.s).map(x => x.c);
            let pick = pool.slice(0, WM_QUOTAS[conf]);
            hostCfg.guaranteed.filter(c => natConf(c) === conf && !pick.includes(c)).forEach(c => { pick.pop(); pick.unshift(c); });
            others.push(...pick);
        });
        const rest = NAT_CODES.filter(c => natConf(c) !== 'UEFA' && !natIsBanned(c) && !others.includes(c)).map(c => ({ c, s: t.elo[c] + (Math.random() - 0.5) * 200 })).sort((a, b) => b.s - a.s);
        others.push(...rest.slice(0, 2).map(x => x.c));
        teams = teams.concat(others);
    }
    const nGroups = q.comp === 'EM' ? 6 : 12;
    const sorted = [...teams].sort((a, b) => t.elo[b] - t.elo[a]);
    const firstHost = hostCfg.hosts.find(c => teams.includes(c));
    if (firstHost) { sorted.splice(sorted.indexOf(firstHost), 1); sorted.unshift(firstHost); }
    let groups = null;
    for (let attempt = 0; attempt < 40 && !groups; attempt++) {
        const g = Array.from({ length: nGroups }, (_, i) => ({ n: String.fromCharCode(65 + i), t: [] }));
        let ok = true;
        for (let pot = 0; pot < 4; pot++) {
            let potTeams = sorted.slice(pot * nGroups, (pot + 1) * nGroups);
            if (pot === 0 && firstHost) { g[0].t.push(firstHost); potTeams = potTeams.filter(c => c !== firstHost).sort(() => Math.random() - 0.5); g.slice(1).forEach((gr, i) => gr.t.push(potTeams[i])); continue; }
            potTeams = potTeams.sort(() => Math.random() - 0.5);
            g.forEach((gr, i) => gr.t.push(potTeams[i]));
        }
        if (q.comp === 'WM') ok = g.every(gr => { const cnt = {}; gr.t.forEach(c => { cnt[natConf(c)] = (cnt[natConf(c)] || 0) + 1; }); return Object.keys(cnt).every(k => cnt[k] <= (k === 'UEFA' ? 2 : 1)); });
        if (ok || attempt === 39) groups = g;
    }
    const stages = q.comp === 'EM' ? ['g1', 'g2', 'g3', 'r16', 'qf', 'sf', 'f'] : ['g1', 'g2', 'g3', 'r32', 'r16', 'qf', 'sf', 'f'];
    t.tour = { comp: q.comp, year: q.year, key, name: `${q.comp === 'EM' ? 'Europameisterschaft' : 'Weltmeisterschaft'} ${q.year}`, short: `${q.comp} ${q.year}`, hosts: hostCfg.hosts, teams, groups, stages, stage: 0, res: {}, ko: {}, squads: null, done: false, winner: null, elim: {}, scorers: {} };
    groups.forEach(gr => { gr.m = []; });
    // Vereinsbilanz der Qualifikation: Trainerwechsel bei verpasster Teilnahme
    natUefaTeams().filter(c => !teams.includes(c)).forEach(c => {
        const ranked = natUefaTeams().sort((a, b) => t.elo[b] - t.elo[a]);
        const expected = ranked.indexOf(c) < (q.comp === 'EM' ? 18 : 12);
        if (t.user && t.user.nat === c) {
            if (expected) intlUserLeaves('quali', silent);
            else {
                t.user.untilYear = Math.max(t.user.untilYear, nextTournamentYear(q.year + 1, c));
                if (!silent) addInbox('🌍', `${natName(c)} verpasst ${q.comp} ${q.year}`, `Der Verband hatte nicht mit einer Teilnahme gerechnet, hält an dir fest und verlängert bis ${t.user.untilYear}.`, 'board');
            }
        } else if (expected && Math.random() < 0.7) t.vac.push(c);
    });
    if (!silent) {
        const u = t.user ? t.user.nat : intlFollowNat();
        const inIt = teams.includes(u);
        const myGroup = groups.find(g => g.t.includes(u));
        addInbox('🏆', `${t.tour.short}: Teilnehmer stehen fest`, `Die Qualifikation ist beendet. ${teams.length} Mannschaften fahren zur ${t.tour.name}${t.tour.hosts.length ? ` (Gastgeber: ${t.tour.hosts.map(natName).join(', ')})` : ''}.\n${inIt ? `✅ ${natName(u)} ist dabei – Gruppe ${myGroup.n}: ${myGroup.t.map(natName).join(', ')}.` : `❌ ${natName(u)} hat die Teilnahme verpasst.`}\n\nDas Turnier beginnt nach dem letzten Liga-Spieltag (Mitte Juni).`, 'league');
        intlHandleVacancies(false);
    }
}
function natTourDate(tour, stage) {
    const start = new Date(tour.year, 5, tour.comp === 'EM' ? 12 : 11);
    return toISODate(addDaysDate(start, NAT_TOUR_DAYS[tour.comp][stage] || 0));
}
function natTourStart(tour) {
    const t = GameState.intl;
    natIndex(true);
    tour.squads = {};
    tour.teams.forEach(c => {
        if (t.user && t.user.nat === c) tour.squads[c] = natUserSquadValid(26).ids;
        else tour.squads[c] = autoNatSquad(c, 26, 0.1, (t.lastCalled && t.lastCalled[c]) || []);
    });
    const mine = [];
    Object.values(tour.squads).forEach(ids => ids.forEach(id => { const p = natPlayerById(id); if (p && !p.virtual && p.clubId === GameState.activeClubId) mine.push(p); }));
    mine.forEach(p => adjustPlayerMotivation(p, 4));
    if (mine.length) addInbox('🏆', `${tour.short}: ${mine.length} deiner Spieler dabei`, `${mine.map(p => `• ${p.name} – ${natName(getPlayerNat(p))}`).join('\n')}\n\nJe weiter ihre Mannschaften kommen, desto später und müder kehren sie in die Vorbereitung zurück.`, 'squad');
}
function natPlayTourStage(silent = false) {
    if (GameState.intl.tour && GameState.intl.tour.liveRes && GameState.intl.tour.liveRes.stage !== GameState.intl.tour.stages[GameState.intl.tour.stage]) GameState.intl.tour.liveRes = null;
    const t = GameState.intl;
    const tour = t.tour;
    if (!tour || tour.done) return [];
    if (!tour.squads) natTourStart(tour);
    const stage = tour.stages[tour.stage];
    const ctxBase = { squads: tour.squads, hosts: tour.hosts, effects: true, tourFatigue: true, k: 40, scorerTable: tour.scorers, date:natTourDate(tour,stage), resultId:`tour:${tour.comp}:${tour.year}:${stage}` };
    const results = [];
    if (stage.startsWith('g')) {
        const PAIRS = { g1: [[0, 1], [2, 3]], g2: [[0, 2], [3, 1]], g3: [[3, 0], [1, 2]] }[stage];
        tour.groups.forEach(g => PAIRS.forEach(([x, y]) => {
            const r = natTourLiveOrPlay(tour, stage, g.t[x], g.t[y], ctxBase);
            r.g = g.n;
            g.m.push([r.h, r.a, r.hg, r.ag]);
            results.push(r);
        }));
        if (stage === 'g3') natTourBuildKo(tour);
    } else {
        const pairs = tour.ko[stage] || [];
        pairs.forEach(pr => {
            const r = natTourLiveOrPlay(tour, stage, pr[0], pr[1], { ...ctxBase, knockout: true });
            const winner = r.hg > r.ag ? r.h : (r.ag > r.hg ? r.a : (r.pens === 'h' ? r.h : r.a));
            const loser = winner === r.h ? r.a : r.h;
            tour.elim[loser] = stage;
            r.w = winner;
            results.push(r);
        });
        const idx = tour.stages.indexOf(stage);
        const next = tour.stages[idx + 1];
        if (next) {
            const winners = results.map(r => r.w);
            tour.ko[next] = [];
            for (let i = 0; i + 1 < winners.length; i += 2) tour.ko[next].push([winners[i], winners[i + 1]]);
        } else {
            tour.winner = results[0] ? results[0].w : null;
        }
    }
    tour.res[stage] = results.map(r => ({ ...r }));         // v1.36: „n.V.“ bleibt für die Anzeige erhalten
    tour.stage++;
    if (tour.stage >= tour.stages.length) natFinalizeTournament(silent);
    return results;
}
function natTourLiveOrPlay(tour, stage, h, a, ctx) {
    const lr = tour.liveRes;
    // v1.29: alle Spiele der Runde, die live im Ticker liefen (deins + Konferenz)
    if (lr && lr.stage === stage && lr.map && lr.map[h + '-' + a]) {
        const res = lr.map[h + '-' + a];
        delete lr.map[h + '-' + a];
        return natFinishMatch(h, a, ctx, natLiveResultToRes(res));
    }
    return natPlayMatch(h, a, ctx);
}
function natTourBuildKo(tour) {
    const tables = tour.groups.map(g => ({ n: g.n, rows: natGroupTable(g.t, g.m, tour.comp === 'EM' ? 'uefa' : 'fifa') }));
    const nThird = tour.comp === 'EM' ? 4 : 8;
    const rank = (list) => [...list].sort((x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf);
    const winners = rank(tables.map(tb => ({ ...tb.rows[0], grp: tb.n })));
    const runners = rank(tables.map(tb => ({ ...tb.rows[1], grp: tb.n })));
    const thirds = rank(tables.map(tb => ({ ...tb.rows[2], grp: tb.n })));
    const q3 = thirds.slice(0, nThird);
    const seeds = [...winners, ...runners, ...q3];
    const qualified = new Set(seeds.map(s => s.c));
    tour.teams.forEach(c => { if (!qualified.has(c)) tour.elim[c] = 'g'; });
    const n = seeds.length;
    // Turnierbaum: Setzliste 1 gegen n, die Besten treffen sich erst spät
    let order = [1];
    while (order.length < n) { const m = order.length * 2 + 1; order = order.flatMap(s => [s, m - s]); }
    const pairs = [];
    for (let i = 0; i < order.length; i += 2) pairs.push([seeds[order[i] - 1], seeds[order[i + 1] - 1]]);
    // Gleiche Gruppe in Runde 1 vermeiden
    for (let i = 0; i < pairs.length; i++) {
        if (pairs[i][0].grp !== pairs[i][1].grp) continue;
        for (let j = 0; j < pairs.length; j++) {
            if (j === i) continue;
            if (pairs[j][1].grp !== pairs[i][0].grp && pairs[i][1].grp !== pairs[j][0].grp) { const tmp = pairs[i][1]; pairs[i][1] = pairs[j][1]; pairs[j][1] = tmp; break; }
        }
    }
    tour.ko[tour.stages[3]] = pairs.map(p => [p[0].c, p[1].c]);
}
function natSimulateRestOfTournament(silent) {
    const tour = GameState.intl && GameState.intl.tour;
    if (!tour) return;
    let guard = 0;
    while (!tour.done && guard++ < 12) natPlayTourStage(silent);
}
function natFinalizeTournament(silent) {
    const t = GameState.intl;
    const tour = t.tour;
    if (tour.done) return;
    tour.done = true;
    const finalRes = tour.res.f && tour.res.f[0];
    const runnerUp = finalRes ? (finalRes.w === finalRes.h ? finalRes.a : finalRes.h) : null;
    if (tour.winner) tour.elim[tour.winner] = 'win';
    const top = Object.entries(tour.scorers).sort((a, b) => b[1] - a[1])[0];
    const userNat = t.user ? t.user.nat : null;
    const entry = { comp: tour.comp, year: tour.year, winner: tour.winner, runnerUp, top: top ? [top[0].split('|')[0], top[0].split('|')[1], top[1]] : null };
    if (userNat && tour.teams.includes(userNat)) entry.user = [userNat, tour.elim[userNat] || 'g'];
    t.history.unshift(entry);
    if (t.history.length > 30) t.history.length = 30;
    if (tour.winner) addInternationalHeadline(`national-title:${tour.comp}:${tour.year}`,'Länderspiele',`${natName(tour.winner)} gewinnt ${tour.comp} ${tour.year}.`);
    // Eigene Spieler: Motivation nach Erfolg
    const squads = tour.squads || {};
    Object.keys(squads).forEach(c => squads[c].forEach(id => {
        const p = natPlayerById(id);
        if (!p || p.virtual || p.clubId !== GameState.activeClubId) return;
        if (c === tour.winner) adjustPlayerMotivation(p, 8);
        else if (c === runnerUp) adjustPlayerMotivation(p, 3);
    }));
    tour.squads = null;
    // Titel für den Nationaltrainer
    if (userNat && tour.winner === userNat) {
        const caps = Object.entries(tour.scorers).filter(([k]) => k.endsWith('|' + userNat)).sort((a, b) => b[1] - a[1]);
        recordCareerTitle(tour.comp === 'EM' ? 'em' : 'wm', `${tour.comp === 'EM' ? 'Europameister' : 'Weltmeister'} ${tour.year} mit ${natName(userNat)}`, { clubId: 'nat_' + userNat, club: natName(userNat), captain: caps.length ? caps[0][0].split('|')[0] : null });
        const st = natCurrentStation();
        if (st) st.titles.push(`${tour.short}`);
    }
    if (t.user && !tour.teams.includes(t.user.nat) && t.user.untilYear <= tour.year) t.user.untilYear = nextTournamentYear(tour.year + 1, t.user.nat);
    // Bewertung durch die Verbände
    const ranked = [...tour.teams].sort((a, b) => t.elo[b] - t.elo[a]);
    tour.teams.forEach(c => {
        const pos = ranked.indexOf(c);
        const expected = pos < 2 ? 4 : (pos < 4 ? 3 : (pos < 8 ? 2 : (pos < 16 ? (tour.comp === 'WM' ? 1 : 0) : 0)));
        const got = NAT_STAGE_RANK[tour.elim[c] || 'g'];
        if (userNat === c) {
            const st = natCurrentStation();
            if (st) st.best = st.best && NAT_STAGE_RANK[st.best[1]] >= got ? st.best : [tour.short, tour.elim[c] || 'g'];
            if (got <= expected - 2) intlUserLeaves('tournament', silent);
            else {
                t.user.untilYear = nextTournamentYear(tour.year + 1, c);
                if (!silent) addInbox('✍️', `Verband verlängert mit dir`, `Nach dem Abschneiden bei der ${tour.short} (${NAT_STAGE_SHORT[tour.elim[c] || 'g']}) bietet dir ${natName(c)} die Verlängerung bis zur ${intlTourComp(t.user.untilYear)} ${t.user.untilYear} an – du bleibst Nationaltrainer.`, 'board');
            }
        } else if (got <= expected - 2 || (got < expected && Math.random() < 0.4)) t.vac.push(c);
    });
    if (!silent) {
        const lines = [`🏆 ${natName(tour.winner)} gewinnt die ${tour.name}${runnerUp ? ` (Finale gegen ${natName(runnerUp)}: ${finalRes.hg}:${finalRes.ag}${natKoSuffix(finalRes)})` : ''}.`];
        if (entry.top) lines.push(`👟 Torschützenkönig: ${entry.top[0]} (${natName(entry.top[1])}) mit ${entry.top[2]} Toren`);
        const follow = userNat || intlFollowNat();
        if (tour.teams.includes(follow)) lines.push(`${natName(follow)}: ${NAT_STAGE_SHORT[tour.elim[follow] || 'g']}`);
        addInbox('🏆', `${tour.short}: ${natName(tour.winner)} holt den Titel`, lines.join('\n'), 'league');
        intlHandleVacancies(false);
    }
}
function intlReputation() {
    const career=GameState.career || {};
    const profile=careerProfile(career);
    const titles=career.titles || [];
    const international={ cl:12,el:8,ecl:5,em:12,wm:16 };
    const trophies=Math.min(32,titles.reduce((sum,t)=>sum+(international[t.type] || 0),0));
    const national=career.national || [];
    const games=national.reduce((sum,s)=>sum+(s.g || 0),0);
    const points=national.reduce((sum,s)=>sum+(s.w || 0)*3+(s.d || 0),0);
    const experience=games ? (points/games-1)*Math.min(12,games*.65) : 0;
    const club=profile.seasons ? Math.max(0,profile.rep-36)*.92 :
        Math.max(0,profile.ppg-1)*Math.min(14,profile.games*.30);
    return Math.round(natClamp(8+club+trophies+experience,0,100));
}
function intlHandleVacancies(silent) {
    const t = GameState.intl;
    if (!t.vac.length) return;
    const rep = intlReputation();
    const now = GameState.meta.currentDate || getCurrentGameDate();
    const home = getLeagueCountry(getUserLeagueId());
    const vac = [...new Set(t.vac)];
    t.vac = [];
    vac.forEach(c => {
        if (natIsBanned(c)) { t.coaches[c] = natRandomCoachName(c); return; }
        if (t.user && t.user.nat === c) return;
        const better = !t.user || natBase(c) > natBase(t.user.nat) + 0.2;
        const req = natReq(c);
        if (t.offers.some(o => o.nat === c)) return;
        const chance = (c === home ? .72 : .38) * (rep >= req ? 1 : .5) + Math.max(0,rep-req)*.005;
        if (better && rep >= req - 6 && t.offers.length < 3 && Math.random() < chance) {
            t.offers.push({ nat: c, until: toISODate(addDaysDate(fromISODate(now), 24)) });
            t.coaches[c] = null;
            if (!silent) addInbox('📨', `Angebot: Nationaltrainer von ${natName(c)}`, `Der Verband von ${natName(c)} möchte dich als Nationaltrainer – zusätzlich zu deinem Job im Verein. Die Aufgabe: ${natConf(c) === 'UEFA' ? 'die Qualifikation für EM und WM' : 'die WM-Teilnahme'} und ein gutes Turnier. Das Angebot gilt bis ${formatGameDate(toISODate(addDaysDate(fromISODate(now), 24)), true)}.`, 'board', null, { type: 'intlOffer', nat: c });
        } else {
            t.coaches[c] = natRandomCoachName(c);
        }
    });
}
function intlExpireOffers(nowISO) {
    const t = GameState.intl;
    t.offers = t.offers.filter(o => {
        if (o.until >= nowISO) return true;
        t.coaches[o.nat] = natRandomCoachName(o.nat);
        return false;
    });
}
function natCurrentStation() {
    const c = GameState.career;
    if (!c || !Array.isArray(c.national)) return null;
    const st = c.national[c.national.length - 1];
    return st && !st.to ? st : null;
}
function intlUserLeaves(reason, silent = false) {
    const t = GameState.intl;
    if (!t.user) return;
    const nat = t.user.nat;
    if (Array.isArray(t.liveQueue) && t.liveQueue.length) natLiveResolveQueue();     // offene Länderspiele noch abschließen
    const st = natCurrentStation();
    if (st) st.to = GameState.meta.season;
    t.user = null;
    t.userSquad = [];
    t.coaches[nat] = natRandomCoachName(nat);
    if (silent && reason === 'switch') return;
    const txt = {
        quali: `Nach der verpassten Qualifikation trennt sich der Verband von ${natName(nat)} von dir.`,
        tournament: `Nach dem enttäuschenden Turnier trennt sich der Verband von ${natName(nat)} von dir.`,
        contract: `Dein Vertrag als Nationaltrainer von ${natName(nat)} ist ausgelaufen.`,
        resign: `Du bist als Nationaltrainer von ${natName(nat)} zurückgetreten.`,
        switch: `Du hast ${natName(nat)} verlassen.`
    }[reason] || `Deine Zeit als Nationaltrainer von ${natName(nat)} ist beendet.`;
    addInbox('🚪', `Nicht mehr Nationaltrainer von ${natName(nat)}`, txt + ' Dein Verein ist davon nicht betroffen.', 'board');
}
function intlApplyTournamentFatigue(p) {
    if (!p.tFat) return null;
    const days = Math.round(natClamp(p.tFat * 0.8, 4, 21));
    p.tAway = toISODate(addDaysDate(getPreseasonStartDate(), days));
    p.tFatRet = p.tFat;
    delete p.tFat;
    return p.tAway;
}
function intlCheckTournamentHoliday(p, iso) {
    if (!p.tAway) return false;
    if (iso <= p.tAway) return true;
    p.fit = Math.min(getFitness(p), Math.round(100 - (p.tFatRet || 10) * 0.7));
    delete p.tAway;
    delete p.tFatRet;
    return false;
}

// natlive.js
function isNatPid(id) { return typeof id === 'string' && id.startsWith('NAT_'); }
function natLiveQueue() {
    const t = GameState.intl;
    if (!t) return [];
    if (!Array.isArray(t.liveQueue)) t.liveQueue = [];
    return t.liveQueue;
}
function natLiveHasPending() {
    const t = GameState.intl;
    if (!t) return false;
    const q = natLiveQueue();
    if (!q.length) return false;
    if (!t.user || q.some(e => e.h !== t.user.nat && e.a !== t.user.nat)) { natLiveResolveQueue(); return natLiveQueue().length > 0; }
    return true;
}
function natLivePendingLabel() {
    const q = natLiveQueue();
    return q.length ? `${natName(q[0].h)} – ${natName(q[0].a)}` : '';
}
function natApplyWindowResult(entry, r) {
    const t = GameState.intl;
    r.d = entry.d;
    r.c = entry.c;
    if (entry.c === 'Q' && t.quali) {
        t.quali.groups.forEach(g => g.m.forEach(m => { if (m[0] === entry.h && m[1] === entry.a && m[4] === entry.wi * 2 + entry.k) { m[2] = r.hg; m[3] = r.ag; } }));
    }
    delete r.et;
    t.results.push(r);
    t.liveQueue = natLiveQueue().filter(e => e.id !== entry.id);
    natCheckQualiComplete(false);
}
function natLiveResolveQueue() {
    [...natLiveQueue()].forEach(e => {
        const r = natPlayMatch(e.h, e.a, { squads: e.squads, homeAdv: true, effects: true, date:e.d, resultId:`window:${e.id.replace(/^nl_/, '')}`, k: e.kf || 25 });
        natApplyWindowResult(e, r);
    });
}
function natLiveResultToRes(lr) {
    const conv = (list) => (list || []).map(x => ({ p: natPlayerById(x.id), mins: x.mins })).filter(x => x.p);
    return { hg: lr.hg, ag: lr.ag, et: lr.et, pens: lr.pens, ps: lr.ps || null, scorers: lr.scorers, appsH: conv(lr.appsH), appsA: conv(lr.appsA) };
}
function natCtxExit() {
    const c = GameState.natCtx;
    if (!c) return;
    if (GameState.intl && GameState.tactics && GameState.activeClubId && isNatPid(GameState.activeClubId)) {
        GameState.intl.tactics = GameState.tactics;
        if (FORMATIONS[GameState.tactics.formation]) GameState.intl.userFormation = GameState.tactics.formation;
    }
    GameState.tactics = c.realTactics;
    GameState.activeClubId = c.realClubId;
    Object.keys(GameState.clubs).forEach(id => { if (isNatPid(id)) delete GameState.clubs[id]; });
    GameState.players = GameState.players.filter(p => !p.virtual);
    GameState.natCtx = null;
    natIndex(true);
    UI.selectedSwapSource = null;
}

// calendar.js
function ensurePreseasonInitialized(forceReset = false) {
    if (!forceReset && GameState.preseason && Array.isArray(GameState.preseason.weeks) && GameState.preseason.weeks.length === 4) {
        return;
    }
    const start = getPreseasonStartDate();
    const phaseNames = ["Trainingsauftakt", "Aufbauphase", "Feinschliff", "Generalprobe"];
    GameState.preseason = {
        weeks: phaseNames.map((name, idx) => ({
            week: idx + 1,
            label: `KW ${getIsoWeek(addDaysDate(start, 7 * idx))} • Vorbereitung Woche ${idx + 1} (${name})`,
            booking: null,
            completed: false,
            summary: ""
        })),
        fanBonus: 0,
        sponsorBonusMult: 1.0
    };
}
function getActiveBreak() {
    if (GameState.meta.phase === 'winter' && GameState.winterBreak) {
        ensureBreakCamps(GameState.winterBreak, 'winter');
        return {
            key: 'winter',
            data: GameState.winterBreak,
            curWeek: GameState.winterBreak.currentWeek || 1,
            total: GameState.winterBreak.totalWeeks || GameState.winterBreak.weeks.length,
            allowedCats: ['friendly', 'camp', 'event']
        };
    }
    ensurePreseasonInitialized(false);
    ensureBreakCamps(GameState.preseason, 'preseason');
    return {
        key: 'preseason',
        data: GameState.preseason,
        curWeek: GameState.meta.preseasonWeek || 1,
        total: 4,
        allowedCats: ['friendly', 'camp', 'event']
    };
}
function getBreakWeekStartISO(brk, week) {
    return brk.key === 'winter' ? getWinterWeekDate(week) : getPreseasonWeekDate(week);
}
function campAddDays(iso, n) {
    return toISODate(addDaysDate(fromISODate(iso), n));
}
function ensureBreakCamps(data, breakKey) {
    if (!data) return [];
    if (!Array.isArray(data.camps)) data.camps = [];
    if (Array.isArray(data.weeks)) {
        data.weeks.forEach(w => {
            const b = w.booking;
            if (!b || b.category !== 'camp' || w.completed) return;
            // Migration: ehemals 1 Woche gebuchtes Lager → 7-Tage-Lager ab dem gebuchten Tag (Kosten waren bereits bezahlt)
            const weekStart = breakKey === 'winter' && data.startISO
                ? toISODate(addDaysDate(fromISODate(data.startISO), 7 * (w.week - 1)))
                : getPreseasonWeekDate(w.week);
            const startISO = campAddDays(weekStart, Math.max(1, b.dow || 1));
            const lastDay = toISODate(addDaysDate(fromISODate(breakKey === 'winter' && data.startISO ? data.startISO : getPreseasonWeekDate(1)), 7 * data.weeks.length - 1));
            const days = Math.max(3, Math.min(7, Math.round((fromISODate(lastDay) - fromISODate(startISO)) / 86400000) + 1));
            data.camps.push(buildCampObject(b, startISO, days, 'kondition', 'normal', b.cost || 0, w.week));
            w.booking = null;
        });
    }
    return data.camps;
}
function buildCampObject(tpl, startISO, days, focus, intensity, totalCost, startWeek) {
    return {
        id: `camp_${Date.now().toString(36)}_${Math.floor(Math.random() * 1e4)}`,
        tplId: tpl.id, icon: tpl.icon || '🏔️', title: tpl.title, desc: tpl.desc || '',
        startISO, endISO: campAddDays(startISO, days - 1), days, startWeek,
        focus: CAMP_FOCUS[focus] ? focus : 'kondition',
        intensity: CAMP_INTENSITY[intensity] ? intensity : 'normal',
        cost: totalCost,
        devBonusWeek: tpl.devBonus || 0.12,           // Entwicklungsbonus je 7 Lagertage (wie bisher je Woche)
        motivationWeek: tpl.motivationDelta || 9,     // Motivation je 7 Lagertage
        u26Boost: Boolean(tpl.u26Boost),
        status: 'booked',                             // booked → running → done
        stats: { daysDone: 0, injuries: [], friendlies: [], fitStart: null, fitMin: null, teamStart: null, trStart: null }
    };
}
function getAllActiveCamps() {
    const out = [];
    if (GameState.preseason && Array.isArray(GameState.preseason.camps)) out.push(...GameState.preseason.camps);
    if (GameState.winterBreak && GameState.winterBreak.season === GameState.meta.season && Array.isArray(GameState.winterBreak.camps)) out.push(...GameState.winterBreak.camps);
    return out;
}
function getCampForDate(iso) {
    if (!iso) return null;
    return getAllActiveCamps().find(c => c.status !== 'cancelled' && iso >= c.startISO && iso <= c.endISO) || null;
}
function campUnitsForDay(camp, iso) {
    const idx = Math.round((fromISODate(iso) - fromISODate(camp.startISO)) / 86400000);
    const inten = CAMP_INTENSITY[camp.intensity] || CAMP_INTENSITY.normal;
    const focus = CAMP_FOCUS[camp.focus] || CAMP_FOCUS.kondition;
    if (idx === 0) return { am: 'frei', pm: focus.units[0][1] };                 // Anreise
    if (camp.days >= 4 && idx % inten.restEvery === inten.restEvery - 1) return { am: 'frische', pm: camp.focus === 'zusammenhalt' ? 'spielform' : 'frei' };
    if (idx === camp.days - 1) return { am: 'frische', pm: 'frei' };              // Abreise
    const u = focus.units[idx % focus.units.length];
    return { am: u[0], pm: u[1] };
}
function applyCampDay(camp, iso, trainedPlayers) {
    if (!camp || camp.status === 'done' || camp.status === 'cancelled') return;
    if (camp.status === 'booked') {
        camp.status = 'running';
        const sq = getClubPlayers();
        camp.stats.fitStart = getTeamFreshness();
        camp.stats.teamStart = { ...getTrainingTeam() };
        camp.stats.trStart = sq.length ? sq.reduce((s, p) => s + getWeightedTrainingState(p), 0) / sq.length : 0;
        addInbox(camp.icon, `Trainingslager beginnt: ${camp.title}`, `Die Mannschaft ist angereist. ${camp.days} Tage • Schwerpunkt ${CAMP_FOCUS[camp.focus].icon} ${CAMP_FOCUS[camp.focus].label} • Intensität ${CAMP_INTENSITY[camp.intensity].label}. Rückkehr am ${formatGameDate(camp.endISO, true)}.`, 'calendar', iso);
    }
    camp.stats.daysDone = (camp.stats.daysDone || 0) + 1;
    const inten = CAMP_INTENSITY[camp.intensity] || CAMP_INTENSITY.normal;
    const focus = CAMP_FOCUS[camp.focus] || CAMP_FOCUS.kondition;
    const devPerDay = (camp.devBonusWeek / 7) * (0.75 + 0.25 * inten.eff / 1.25);
    const motPerDay = (camp.motivationWeek / 7) * (camp.intensity === 'intensiv' ? 0.6 : 1) + (focus.mot || 0);
    trainedPlayers.forEach(p => {
        let dev = devPerDay;
        if (focus.youth && (p.age || 25) <= 21) dev *= focus.youth;
        p.campDevBonus = Math.min(0.6, (p.campDevBonus || 0) + dev);
        p.seasonMinutes = (p.seasonMinutes || 0) + Math.round(((camp.trainingMinutesWeek || 180) / 7));
        adjustPlayerMotivation(p, motPerDay);
    });
    const fresh = getTeamFreshness();
    camp.stats.fitMin = camp.stats.fitMin === null ? fresh : Math.min(camp.stats.fitMin, fresh);
}
function finalizeDueCamps(newISO) {
    getAllActiveCamps().forEach(camp => {
        if (camp.status === 'done' || camp.status === 'cancelled') return;
        if (camp.endISO >= newISO) return;
        finalizeCamp(camp);
    });
}
function finalizeCamp(camp) {
    const sq = getClubPlayers();
    const team = getTrainingTeam();
    const trEnd = sq.length ? sq.reduce((s, p) => s + getWeightedTrainingState(p), 0) / sq.length : 0;
    let boosted = 0;
    // Elite-Lager: junge Spieler mit Luft nach oben legen leicht zu – nur bei mindestens 7 Tagen, keine Sprünge
    if (camp.u26Boost && (camp.stats.daysDone || 0) >= 7) {
        sq.forEach(p => {
            if ((p.age || 25) <= 25 && p.rating < 9.5 && !isPlayerInjured(p) && Math.random() < 0.6) {
                setBaseRating(p, getBaseRating(p) + 0.1);
                boosted++;
            }
        });
    }
    camp.status = 'done';
    const st = camp.stats;
    const t0 = st.teamStart || team;
    const fmtD = (a, b) => `${Math.round(a)}% → ${Math.round(b)}%`;
    const lines = [
        `📅 ${formatGameDate(camp.startISO)} – ${formatGameDate(camp.endISO)} • ${st.daysDone || 0} von ${camp.days} Tagen absolviert`,
        `🎯 Schwerpunkt: ${CAMP_FOCUS[camp.focus].icon} ${CAMP_FOCUS[camp.focus].label} • Intensität: ${CAMP_INTENSITY[camp.intensity].label}`,
        `🔋 Fitness: ${st.fitStart !== null ? Math.round(st.fitStart) : '–'}% zu Beginn • tiefster Wert ${st.fitMin !== null ? Math.round(st.fitMin) : '–'}% • jetzt ${getTeamFreshness()}%`,
        `🧠 Taktik ${fmtD(t0.tactics, team.tactics)} • ⚡ Pressing ${fmtD(t0.pressing, team.pressing)} • 🚩 Standards ${fmtD(t0.standards, team.standards)}`,
        `📈 Trainingsstand der Mannschaft: ${st.trStart !== null ? (st.trStart >= 0 ? '+' : '') + st.trStart.toFixed(2) : '–'} → ${(trEnd >= 0 ? '+' : '') + trEnd.toFixed(2)}`,
        st.injuries.length ? `🚑 Verletzungen: ${st.injuries.join(', ')}` : '🚑 Keine Verletzungen im Lager',
        st.friendlies.length ? `⚽ Testspiele: ${st.friendlies.join(' • ')}` : '⚽ Keine Testspiele im Lager',
        `💶 Gesamtkosten: ${formatMoneyShort(camp.cost || 0)}`
    ];
    if (boosted > 0) lines.push(`🌟 Elite-Effekt: ${boosted} junge Spieler haben +0,1 Stärke zugelegt.`);
    camp.report = lines;
    addInbox(camp.icon, `Trainingslager beendet: ${camp.title}`, `ABSCHLUSSBERICHT\n${lines.join('\n')}`, 'calendar', camp.endISO);
}
function getBreakFriendlyDateISO(brk, week, b) {
    return campAddDays(getBreakWeekStartISO(brk, week), (b && b.dow) || 3);
}

// tactical.js
const TACTICAL_FIELDS = {
    passing: ['Passspiel', {short:'Kurz',mixed:'Gemischt',long:'Lang'}, 'Kurzpassspiel bindet den Gegner und braucht Technik. Lange Pässe überspielen Druck, sind aber schwieriger zu sichern.'],
    tempo: ['Spieltempo', {slow:'Langsam',normal:'Normal',fast:'Schnell'}, 'Hohes Tempo eröffnet Räume, erhöht aber Ballverluste und Ermüdung. Ruhiger Aufbau erleichtert sichere Pässe.'],
    width: ['Angriffsbreite', {narrow:'Eng',normal:'Normal',wide:'Breit'}, 'Breite Angriffe strecken die Abwehr, brauchen geeignete Außenspieler und öffnen Räume beim Ballverlust.'],
    direction: ['Angriffsrichtung', {left:'Links',middle:'Zentrum',right:'Rechts',balanced:'Ausgewogen'}, 'Konzentrierte Angriffe eignen sich für eine gut besetzte Seite. Der Gegner kann einseitige Angriffe leichter verteidigen.'],
    line: ['Defensivlinie', {deep:'Tief',normal:'Normal',high:'Hoch'}, 'Eine tiefe Linie schützt den Strafraum. Eine hohe Linie verkürzt die Wege zum Ball und braucht schnelle Verteidiger.'],
    transition: ['Umschaltspiel', {controlled:'Kontrolliert',fast:'Schnell'}, 'Schnelle Gegenangriffe nutzen offene Räume. Kontrolliertes Umschalten hält die Mannschaft kompakter.'],
    offside: ['Abseitsfalle', {off:'Aus',on:'Ein'}, 'Eine eingespielte hohe Abwehr kann Angriffe abfangen. Fehlende Abstimmung öffnet gefährliche Räume.']
};
const TACTICAL_DEFAULT = {passing:'mixed',tempo:'normal',width:'normal',direction:'balanced',line:'normal',transition:'controlled',offside:'off'};
const TACTICAL_PHILOSOPHIES = {
    balanced: ['Ausgewogen',{},'normal','mid'],
    possession: ['Ballbesitzfußball',{passing:'short',tempo:'slow',width:'narrow'},'normal','mid'],
    counter: ['Konterfußball',{passing:'long',transition:'fast',line:'deep'},'defensive','low'],
    gegenpress: ['Gegenpressing',{passing:'short',tempo:'fast',line:'high',transition:'fast'},'offensive','high'],
    defence: ['Defensivfußball',{tempo:'slow',width:'narrow',line:'deep'},'defensive','low'],
    wings: ['Flügelspiel',{width:'wide',tempo:'fast'},'normal','mid']
};
const TACTICAL_ROLES = {
    keeper:['Klassischer Torwart','gk'], sweeper:['Mitspielender Torwart','iq','tech'],
    centreback:['Innenverteidiger','duel','iq'], builder:['Spielaufbau','tech','iq'], stopper:['Abräumer','duel'],
    fullback:['Defensiver Außenverteidiger','duel','iq'], overlap:['Offensiver Außenverteidiger','speed','cond'],
    anchor:['Abräumer','duel','iq'], regista:['Tiefer Spielmacher','tech','iq'],
    runner:['Box-to-Box','cond','speed'], creator:['Spielmacher','tech','iq'], winner:['Ballgewinner','duel','cond'],
    director:['Regisseur','tech','iq'], shadow:['Schattenstürmer','speed','shoot'],
    winger:['Flügelspieler','speed','tech'], inverted:['Inverser Flügelspieler','tech','shoot'],
    finisher:['Knipser','shoot','iq'], target:['Zielspieler','duel','shoot'],
    false9:['Falsche Neun','tech','iq'], hunter:['Pressingstürmer','cond','speed']
};
const TACTICAL_ROLE_POSITIONS = {
    TW:['keeper','sweeper'], IV:['centreback','builder','stopper'],
    LV:['fullback','overlap'], RV:['fullback','overlap'], DM:['anchor','regista'],
    ZM:['runner','creator','winner'], OM:['director','shadow'],
    LM:['winger','inverted'], RM:['winger','inverted'], LA:['winger','inverted'], RA:['winger','inverted'],
    ST:['finisher','target','false9','hunter']
};
const TACTICAL_DUTIES = {balanced:'Ausgewogen',attack:'Häufiger angreifen',hold:'Defensiver bleiben',press:'Mehr pressen'};
const TACTIC_PRESET_NAMES = ['Standardtaktik','Gegen stärkere Gegner','Gegen schwächere Gegner','Führung verteidigen','Rückstand aufholen'];
function tacticalPlan(tactic = GameState.tactics) {
    return tactic.instructions || TACTICAL_DEFAULT;
}
function setTacticalField(field, value) {
    if (!Object.hasOwn(TACTICAL_FIELDS[field]?.[1] || {},value)) return;
    GameState.tactics.instructions = {...tacticalPlan(), [field]:value};
    saveGame();
}
function applyTacticalPhilosophy(id) {
    const philosophy = TACTICAL_PHILOSOPHIES[id];
    if (!philosophy) return false;
    const [,instructions,mentality,pressing] = philosophy;
    Object.assign(GameState.tactics,{philosophy:id,instructions:{...TACTICAL_DEFAULT,...instructions},mentality,pressing});
    saveGame();
    return true;
}
function tacticalRole(tactic,slot,position) {
    const role = tactic.roles?.[slot];
    const allowed = TACTICAL_ROLE_POSITIONS[position] || [];
    return role?.position === position && allowed.includes(role.id) ? role : null;
}
function roleSuitability(player,position,id) {
    if (!player || !TACTICAL_ROLE_POSITIONS[position]?.includes(id)) return null;
    const [, ...attributes] = TACTICAL_ROLES[id];
    const strength = attributes.reduce((sum,key) => sum + (getPlayerAttr(player,key) ?? 1),0) / attributes.length;
    return Math.max(10, Math.min(100, Math.round(strength*10 - (playsPosition(player,position) ? 0 : 17))));
}
function assignTacticalRoles() {
    const squad = new Map(getClubPlayers().map(player => [player.id,player]));
    GameState.tactics.roles = Object.fromEntries(getFormationSlots().flatMap((position,slot) => {
        const player = squad.get(GameState.tactics.lineup[slot]);
        const choices = TACTICAL_ROLE_POSITIONS[position];
        if (!player || !choices) return [];
        const id = choices.reduce((best,value) => roleSuitability(player,position,value) > roleSuitability(player,position,best) ? value : best);
        return [[slot,{id,position,duty:'balanced'}]];
    }));
    saveGame();
}
function tacticalLineup(tactic = GameState.tactics) {
    const squad = new Map(getClubPlayers().map(player => [player.id,player]));
    return getFormationSlots().flatMap((position,slot) => {
        const player = squad.get(tactic.lineup[slot]);
        return player ? [{player,position,slot,role:tacticalRole(tactic,slot,position)}] : [];
    });
}
function tacticalAttributes(xi) {
    const avg = (entries,key) => entries.length ? entries.reduce((sum,{player}) => sum + getPlayerAttr(player,key),0) / entries.length : 5;
    const backs = xi.filter(x=>['IV','LV','RV'].includes(x.position));
    const front = xi.filter(x=>['ST','LA','RA','OM','LM','RM'].includes(x.position));
    const wide = xi.filter(x=>['LA','RA','LM','RM','LV','RV'].includes(x.position) && playsPosition(x.player,x.position));
    const flank = marker => wide.filter(x => x.position.includes(marker)).length;
    return {tech:avg(xi,'tech'),backSpeed:avg(backs,'speed'),iq:avg(backs,'iq'),frontSpeed:avg(front,'speed'),
        width:wide.length,left:flank('L'),right:flank('R'),holding:xi.some(x=>x.position==='DM'||x.role?.duty==='hold')};
}
function tacticalAdvice(xi) {
    const plan = tacticalPlan(), attrs = tacticalAttributes(xi), notes = [];
    if (plan.line==='high' && attrs.backSpeed<6) notes.push(`Tempo der Abwehr Ø ${attrs.backSpeed.toFixed(1)}/10. Eine tiefere Linie lässt weniger Raum für Pässe in den Rücken.`);
    if (getPressing()==='high' && getTeamFreshness()<77) notes.push('Mit niedriger Fitness verliert hohes Pressing im Spiel an Wirkung. Mittleres Pressing oder frische Spieler einplanen.');
    if (plan.width==='wide' && attrs.width<3) notes.push('Nur wenige Außenspieler stehen auf vertrauten Positionen. Die Angriffsbreite reduzieren oder die Außen besetzen.');
    if (plan.passing==='short' && attrs.tech<6) notes.push(`Technik der Startelf Ø ${attrs.tech.toFixed(1)}/10. Gemischte Pässe bieten einen Ausweg unter Druck.`);
    if (plan.offside==='on' && (plan.line!=='high' || attrs.iq<6 || getChemistryBonus()<0)) notes.push('Die Abseitsfalle braucht eine abgestimmte hohe Abwehr. Linie und Abstimmung prüfen.');
    if (!attrs.holding && xi.some(x=>x.role?.id==='overlap')) notes.push('Offensive Außenverteidiger rücken auf. Ein defensiver Mittelfeldspieler kann den Rückraum sichern.');
    const event = !GameState.natCtx && getNextUserEvent();
    const opponent = event && getEventOpponent(event);
    const style = opponent && getAiCoachStyleInfo(opponent);
    if (style?.key==='konter' && plan.line==='high') notes.push('Der nächste Gegner bevorzugt Konter. Eine hohe Abwehrlinie lässt ihm Raum für Tiefenpässe.');
    if (style?.key==='ballbesitz' && getPressing()==='low') notes.push('Der nächste Gegner bevorzugt Ballbesitz. Bei tiefem Pressing längere gegnerische Ballbesitzphasen einplanen.');
    return notes;
}
function saveTacticPreset(slot) {
    const tactic = GameState.tactics;
    tactic.presets ||= {};
    tactic.presets[slot] = {
        instructions:{...tacticalPlan()}, philosophy:tactic.philosophy || 'balanced',
        mentality:tactic.mentality, pressing:getPressing(), aggression:tactic.aggression,
        formation:tactic.formation, coords:tactic.customCoords ? structuredClone(tactic.customCoords) : null,
        roles:structuredClone(tactic.roles || {})
    };
    saveGame();
}
function loadTacticPreset(slot,live = false) {
    const tactic = GameState.tactics;
    const copy = tactic.presets?.[slot];
    if (!copy) return false;
    const {instructions,philosophy,mentality,pressing,aggression,formation,coords,roles} = structuredClone(copy);
    Object.assign(tactic,{instructions,philosophy,mentality,pressing,aggression,roles});
    if (!live && (FORMATIONS[formation] || (formation==='custom' && Array.isArray(coords)))) {
        tactic.formation = formation;
        if (formation==='custom') tactic.customCoords = coords;
    }
    saveGame();
    return true;
}
const AI_TACTICAL_PLANS = {
    ballbesitz: {...TACTICAL_DEFAULT,passing:'short',tempo:'slow'},
    konter: {...TACTICAL_DEFAULT,passing:'long',transition:'fast',line:'deep'},
    defensiv: {...TACTICAL_DEFAULT,line:'deep',width:'narrow'},
    offensiv: {...TACTICAL_DEFAULT,line:'high',tempo:'fast'}
};
function isAdvancedTactic(tactic) {
    return Boolean(tactic.instructions || (tactic.roles && Object.keys(tactic.roles).length));
}
function tacticalStrengthProfile(tactic,live) {
    if (!isAdvancedTactic(tactic)) return {plan:TACTICAL_DEFAULT};
    if (live) {
        const cache = live.tacticalProfiles;
        const lineup = tactic.lineup.join();
        const key = tactic.formation + (tactic.formation==='custom' ? JSON.stringify(tactic.customCoords) : '') + lineup;
        if (cache?.key===key && cache.roles===tactic.roles && cache.plan===tactic.instructions) return cache.value;
        const value = buildTacticalStrengthProfile(tactic);
        live.tacticalProfiles = {key,roles:tactic.roles,plan:tactic.instructions,value};
        return value;
    }
    return buildTacticalStrengthProfile(tactic);
}
function buildTacticalStrengthProfile(tactic,xi = tacticalLineup(tactic)) {
    const attrs = tacticalAttributes(xi);
    const roles = {build:0,run:0,cover:0,wide:0,central:0,aggressive:0};
    for (const {player,position,role} of xi) {
        if (!role) continue;
        const suitability = roleSuitability(player,position,role.id) / 100;
        if (['sweeper','builder','regista','creator','director','false9'].includes(role.id)) roles.build += suitability;
        if (['runner','shadow','hunter'].includes(role.id)) roles.run += suitability;
        if (['centreback','fullback','anchor','stopper'].includes(role.id) || role.duty==='hold') roles.cover += suitability;
        if (['overlap','winger'].includes(role.id)) roles.wide += suitability;
        if (['inverted','finisher','target'].includes(role.id)) roles.central += suitability;
        if (role.duty==='attack') roles.run += suitability * .5;
        if (role.duty==='press') roles.aggressive += suitability;
    }
    return {plan:tacticalPlan(tactic),attrs,roles};
}
function tacticalDuel(homeId,awayId,live = null) {
    const user = GameState.activeClubId, tactic = GameState.tactics;
    const userHome = user===homeId, userAway = user===awayId;
    if (!userHome && !userAway) return null;
    if (!isAdvancedTactic(tactic)) return null;
    const opposition = userHome ? awayId : homeId;
    const style = getAiCoachStyleInfo(opposition)?.key;
    const original = AI_TACTICAL_PLANS[style] || TACTICAL_DEFAULT;
    const overrides = {wide:{width:'wide'},compact:{width:'narrow'},direct:{passing:'long',transition:'fast'},deep:{line:'deep'}};
    const response = live?.aiTac?.shapeResponse;
    const opponent = response ? {...original,...overrides[response]} : original;
    const profile = tacticalStrengthProfile(tactic,live);
    const opponentMood = live?.aiTac?.mood || 0;
    const oppLine = response==='deep' || opponentMood<0 ? 'deep' : opponentMood>0 ? 'high' : opponent.line;
    return evaluateTacticalDuel(profile,opponent,{userHome,pressing:getPressing(),opponentMood,
        oppLine,response,stamina:live?.mp?getUserRelStamina():93});
}
function evaluateTacticalDuel(profile,opponent,{userHome,pressing,opponentMood=0,oppLine=opponent.line,response,stamina=93}) {
    const {plan:own,attrs,roles} = profile;
    const pressStyle = opponent.tempo==='fast' || opponentMood>0;
    let attack = 0, risk = 0, possession = 0;
    if (own.passing==='short') {
        attack += (attrs.tech-6)*.021 + Math.min(.035,roles.build*.012) - (pressStyle && attrs.tech<6.2 ? .03 : 0);
        possession += 3+(attrs.tech-6);
    }
    if (own.passing==='long') { attack += pressStyle ? .035 : -.01; possession -= 3; }
    if (own.tempo==='fast') {
        attack += .04 - Math.max(0,68-stamina)*.002;
        risk += .018 + Math.max(0,6.4-attrs.tech)*.018;
    } else if (own.tempo==='slow') { attack -= .02; risk -= .018; }
    if (own.width==='wide') {
        attack += (attrs.width-3)*.016 + roles.wide*.018 - (response==='wide' ? .035 : 0);
        risk += attrs.holding ? .008 : .027;
    } else if (own.width==='narrow' && opponent.width==='narrow') attack -= .023;
    if (own.direction==='left' || own.direction==='right') attack += (attrs[own.direction]-1.5)*.020;
    if (own.direction==='middle') attack += roles.central*.012 - (opponent.width==='narrow' ? .027 : .009);
    if (own.line==='high') {
        risk += (6.1-attrs.backSpeed)*.022 + (opponent.transition==='fast' ? .045 : .003);
        possession += 1.6;
    } else if (own.line==='deep') { risk -= .028; attack -= .024; possession -= 2; }
    if (own.transition==='fast') attack += (attrs.frontSpeed-6)*.022 + (oppLine==='high' ? .047 : -.025);
    if (own.offside==='on') {
        risk += own.line==='high' && attrs.iq>6.1 ? -.024 : .032;
    }
    if (pressing==='high' && opponent.passing==='short' && stamina>70) attack += .018;
    if (response==='direct' && own.line==='high') risk += .021;
    attack += roles.run*.010 + roles.central*.008;
    risk += roles.wide*.012 + roles.aggressive*.007 - roles.cover*.012;
    return {
        home:1+clampNum(userHome ? attack : risk,-.16,.16),
        away:1+clampNum(userHome ? risk : attack,-.16,.16),
        possession:clampNum((userHome?1:-1)*possession,-7,7),
        homePlan:userHome?own:opponent,awayPlan:userHome?opponent:own
    };
}

// league.js
function ensureAllSchedulesInitialized(forceRegenerate = false) {
    Object.keys(GameState.leagues).forEach(leagueId => {
        ensureLeagueSchedule(leagueId, forceRegenerate);
        ensureScheduleDates(leagueId);
    });
    ensureAiCoachWorld();
}
function ensureLeagueSchedule(leagueId, forceRegenerate = false) {
    // v1.23: zuerst prüfen, ob der Spielplan schon existiert (wird sehr oft aufgerufen) – erst dann die Vereine filtern
    const existing = GameState.schedule[leagueId];
    if (!forceRegenerate && existing && Array.isArray(existing.matchdays) && existing.matchdays.length > 0) {
        return;
    }
    const clubsInLeague = Object.values(GameState.clubs).filter(c => c.leagueId === leagueId);
    if (clubsInLeague.length < 2) return;

    const teamIds = clubsInLeague.map(c => c.id);
    for (let i = teamIds.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [teamIds[i], teamIds[j]] = [teamIds[j], teamIds[i]];
    }
    if (teamIds.length % 2 !== 0) {
        teamIds.push("BYE");
    }

    const n = teamIds.length;
    const halfRounds = n - 1;
    const matchesPerRound = n / 2;
    const rotation = [...teamIds];
    const firstHalf = [];

    for (let round = 0; round < halfRounds; round++) {
        const roundMatches = [];
        for (let i = 0; i < matchesPerRound; i++) {
            const t1 = rotation[i];
            const t2 = rotation[n - 1 - i];
            if (t1 === "BYE" || t2 === "BYE") continue;

            const isEvenRound = round % 2 === 0;
            const homeId = (i === 0) ? (isEvenRound ? t1 : t2) : (isEvenRound ? t2 : t1);
            const awayId = (homeId === t1) ? t2 : t1;

            roundMatches.push({
                homeId,
                awayId,
                homeGoals: null,
                awayGoals: null,
                events: []
            });
        }
        firstHalf.push({
            matchday: round + 1,
            played: false,
            matches: roundMatches
        });

        const fixed = rotation[0];
        const rest = rotation.slice(1);
        rest.unshift(rest.pop());
        rotation.splice(0, n, fixed, ...rest);
    }

    const secondHalf = firstHalf.map((mdObj, idx) => ({
        matchday: halfRounds + idx + 1,
        played: false,
        matches: mdObj.matches.map(m => ({
            homeId: m.awayId,
            awayId: m.homeId,
            homeGoals: null,
            awayGoals: null,
            events: []
        }))
    }));

    const allMatchdays = [...firstHalf, ...secondHalf];
    GameState.schedule[leagueId] = {
        totalMatchdays: allMatchdays.length,
        matchdays: allMatchdays
    };
}
function getLeagueTotalMatchdays(leagueId) {
    ensureLeagueSchedule(leagueId, false);
    const sched = GameState.schedule[leagueId];
    return sched ? sched.totalMatchdays : 34;
}
function computeLeagueStandings(leagueId, extraMatches = null) {
    ensureLeagueSchedule(leagueId, false);
    const rows = {};
    Object.values(GameState.clubs).forEach(c => { if (c.leagueId === leagueId) rows[c.id] = newTableRow(c.id, c.name); });
    const sched = GameState.schedule[leagueId];
    if (sched && Array.isArray(sched.matchdays)) {
        sched.matchdays.forEach(md => {
            if (md.played) md.matches.forEach(m => tableAddResult(rows, m.homeId, m.awayId, m.homeGoals, m.awayGoals));
        });
    }
    // Live-Blitztabelle: laufende Spiele zusätzlich einrechnen
    if (extraMatches) extraMatches.forEach(m => tableAddResult(rows, m.homeId, m.awayId, m.homeGoals, m.awayGoals));
    return finishTable(rows);
}
function getGoalRates(diff) {
    const safeDiff = Number.isFinite(diff) ? diff : 0;
    const d = 2.8 * Math.tanh(safeDiff / 2.8);
    // Moderate strength sensitivity; home advantage is also applied in club strength.
    return { lh: 1.40 * Math.exp(0.28 * d), la: 1.18 * Math.exp(-0.28 * d) };
}
function matchMentalityFactors(mentality, userHome) {
    const pair = {
        ultra_def: [0.70, 0.65], defensive: [0.88, 0.82],
        normal: [1, 1], offensive: [1.15, 1.18], all_out: [1.30, 1.47]
    }[mentality] || [1, 1];
    return userHome ? { home: pair[0], away: pair[1] } : { home: pair[1], away: pair[0] };
}
function matchUserMentalityFactors(homeId, awayId) {
    const uid = GameState.activeClubId;
    if (homeId !== uid && awayId !== uid) return { home: 1, away: 1 };
    return matchMentalityFactors(GameState.tactics.mentality, homeId === uid);
}
function getTacticalGoalRates(diff, homeId, awayId, duel) {
    const rates = getGoalRates(diff);
    const mentality = matchUserMentalityFactors(homeId, awayId);
    if (duel === undefined && (GameState.tactics.instructions || GameState.tactics.roles)) {
        duel = tacticalDuel(homeId,awayId);
    }
    const home = rates.lh * mentality.home, away = rates.la * mentality.away;
    return duel ? {lh:home*duel.home,la:away*duel.away} : {lh:home,la:away};
}
function getUserTeamStrengthMods(squad) {
    let s = 0;
    const lineupIds = new Set(GameState.tactics.lineup.filter(Boolean));
    const starters = squad.filter(p => lineupIds.has(p.id));
    if (starters.length > 0) {
        const avgMot = starters.reduce((sum, p) => sum + (p.motivation || 78), 0) / starters.length;
        s += (avgMot - 75) * 0.008;      // leichter Motivations-Einfluss auf die Tagesform
    }
    s += getStaffQuality('co') * 0.04;
    s += getLeaderStrengthBonus();
    s += getTrainingTeamBonus();          // Taktik & Pressing aus dem Training
    s += getSkillTeamBonus();             // Spielmacher in der Startelf
    s += getDifficulty().str;
    s += getChemistryBonus();             // v1.34: Eingespieltheit & Eingewöhnung
    return s;
}
function calculateClubMatchStrength(clubId, isHome) {
    const ext = getExtClub(clubId);
    if (ext) return Math.max(1.0, ext.strength + (isHome ? 0.25 : 0));
    if (clubId === GameState.activeClubId) {
        ensureValidSquadAssignment();
        let str = parseFloat(calculateTeamStrength()) || 6.5;
        str += getUserTeamStrengthMods(getClubPlayers(clubId));
        if (isHome) str += 0.25 + getFanHomeBonus();
        return Math.max(1.0, str);
    }
    let avg = getAiFormationStrength(clubId);
    if (isHome) avg += 0.25;
    return Math.max(1.0, avg);
}
const aiStrCache = new Map();
const aiFormationPick = new Map();
let aiStrCacheTick = null;
function getAiLineup(clubId) {
    const tick = (GameState.meta.tick || 0) + ':' + (GameState.meta.currentDate || '');
    if (aiStrCacheTick !== tick) { aiStrCache.clear(); aiStrCacheTick = tick; }
    const vsKey = aiCounterTarget(clubId);
    const cKey = vsKey ? clubId + '|' + vsKey.join(',') : clubId;
    if (aiStrCache.has(cKey)) return aiStrCache.get(cKey);
    const avail = getClubPlayers(clubId).filter(p => !isPlayerUnavailable(p));
    if (avail.length === 0) { const empty = { str: 1.0, formation: '4-4-2', xi: [], bench: [] }; aiStrCache.set(cKey, empty); return empty; }
    // v1.31: Rotation – müde Spieler (Englische Wochen) werden bei der AUSWAHL zurückgestellt;
    // die Spielstärke wird danach mit der echten Fitness berechnet (kein künstlicher Stärkeverlust).
    const prep = prepLineupSquad(avail, p => p.rating - fitnessPenalty(p) - aiRotationPenalty(p));
    // Formation nur alle paar Runden neu wählen (Rechenzeit bei vielen Ligen), dazwischen nur die Elf neu besetzen
    const t0 = GameState.meta.tick || 0;
    const pick = aiFormationPick.get(clubId);
    // v1.28: Gegen DICH stellt der Computer sein System gezielt ein (einmal je Spiel, danach bleibt es)
    const vs = vsKey;
    let best;
    if (vs) {
        const lock = liveMatchState && liveMatchState.aiFormLock && liveMatchState.aiFormLock[clubId];
        if (lock && FORMATIONS[lock]) best = { formation: lock, xi: assignFormationXI(prep, FORMATIONS[lock]) };
        else {
            const prefer = getAiPreferredFormations(clubId);
            best = pickBestFormation(prep, prefer, vs);
            if (liveMatchState) { liveMatchState.aiFormLock = liveMatchState.aiFormLock || {}; liveMatchState.aiFormLock[clubId] = best.formation; }
        }
    } else if (pick && t0 - pick.tick < 4 && t0 >= pick.tick) {
        const xi = assignFormationXI(prep, FORMATIONS[pick.formation]);
        best = { formation: pick.formation, xi };
    } else {
        const prefer = getAiPreferredFormations(clubId);
        best = pickBestFormation(prep, prefer);
        aiFormationPick.set(clubId, { formation: best.formation, tick: t0 });
    }
    const xiPlayers = best.xi.filter(x => x.p).map(x => x.p);
    if (xiPlayers.some(p => aiRotationPenalty(p) > 0)) {
        const truePrep = new Map(prepLineupSquad(xiPlayers, p => p.rating - fitnessPenalty(p)).map(e => [e.id, e]));
        best = { ...best, xi: best.xi.map(x => x.p ? { ...x, eff: prepSlotRating(truePrep.get(x.p.id), x.pos) } : x) };
    }
    let str = best.xi.reduce((s, x) => s + x.eff, 0) / 11;
    str += Math.min(0.06, xiPlayers.filter(p => hasSkill(p, 'stratege')).length * 0.03);   // Spielmacher
    // Systemduell mit deiner Formation (wirkt live: stellst du um, ändert sich der Effekt)
    if (vs) str += formationMatchup(FORMATIONS[best.formation], vs);
    const inXi = new Set(xiPlayers.map(p => p.id));
    const bench = avail.filter(p => !inXi.has(p.id)).sort((a, b) => (b.pos === 'TW') - (a.pos === 'TW') || b.rating - a.rating);
    // Bank: ein Ersatztorwart + die 6 Stärksten
    const gk2 = bench.find(p => p.pos === 'TW');
    const benchList = (gk2 ? [gk2] : []).concat(bench.filter(p => p !== gk2).sort((a, b) => b.rating - a.rating)).slice(0, MAX_BENCH_SIZE);
    const res = { str, formation: best.formation, xi: best.xi, bench: benchList, counter: Boolean(vs) };
    aiStrCache.set(cKey, res);
    return res;
}
function aiCounterTarget(clubId) {
    const um = liveMatchState && liveMatchState.userMatch;
    if (!um || clubId === GameState.activeClubId) return null;
    if (um.homeId !== clubId && um.awayId !== clubId) return null;
    if (um.homeId !== GameState.activeClubId && um.awayId !== GameState.activeClubId) return null;
    // Nicht jeder Trainer reagiert: rund 70 % der Vereine stellen sich auf dich ein (fest je Verein & Saison)
    if (hashString(String(clubId) + ':cnt:' + (GameState.meta.season || '')) % 10 >= 7) return null;
    return getFormationSlots();
}
function getAiCoachStyle(clubId) {
    if (!clubId || clubId === GameState.activeClubId) return null;
    const coach=getAiCareerCoach(clubId);
    if(coach&&AI_COACH_STYLES[coach.style])return coach.style;
    const keys = Object.keys(AI_COACH_STYLES);
    // Ein Trainerwechsel (neue Saison) kann die Philosophie ändern – etwa jeder fünfte Verein pro Saison
    const season = GameState.meta.season || '';
    const changed = hashString(String(clubId) + ':chg:' + season) % 5 === 0;
    return keys[hashString(String(clubId) + ':coach' + (changed ? season : '')) % keys.length];
}
function getAiCoachStyleInfo(clubId) {
    const k = getAiCoachStyle(clubId);
    return k ? { key: k, ...AI_COACH_STYLES[k] } : null;
}
function getAiPreferredFormations(clubId) {
    const st = getAiCoachStyleInfo(clubId);
    const list = st ? st.forms.filter(f => FORMATIONS[f]) : [];
    if (list.length) {
        const first = list[hashString(String(clubId) + ':form') % list.length];
        return [first, ...list.filter(f => f !== first)];
    }
    return Object.keys(FORMATIONS)[hashString(String(clubId) + ':form') % Object.keys(FORMATIONS).length];
}
function aiRotationPenalty(p) {
    const f = getFitness(p);
    return f < 90 ? (90 - f) * 0.035 : 0;
}
function recoverAiFitness(oldISO, newISO) {
    const days = Math.round((fromISODate(newISO) - fromISODate(oldISO)) / 86400000);
    if (days <= 0) return;
    const keep = Math.pow(0.82, days);
    const uid = GameState.activeClubId;
    GameState.players.forEach(p => {
        if (typeof p.fit !== 'number' || p.fit >= 100 || p.clubId === uid || p.clubId === 'free') return;
        const nf = 100 - (100 - p.fit) * keep + 0.5 * days;
        if (nf >= 99.5) delete p.fit; else p.fit = parseFloat(nf.toFixed(1));
    });
}
function getAiFormationStrength(clubId) {
    return getAiLineup(clubId).str - aiNewcomerPenalty(clubId);     // v1.34: Neuzugänge müssen sich einspielen
}
function pickScorerForClub(clubId) {
    if (isExtClub(clubId)) return { id: null, name: randomForeignScorerName() };
    let candidates = [];
    let slotPosOf = null;
    let rolesById = null;
    if (clubId === GameState.activeClubId) {
        const benchSet = new Set(GameState.tactics.bench.filter(Boolean));
        const onPitchIds = new Set(
            GameState.tactics.lineup.filter(id => id && !benchSet.has(id))
        );
        candidates = getClubPlayers(clubId).filter(p => {
            if (!onPitchIds.has(p.id)) return false;
            if (benchSet.has(p.id)) return false;
            if (isPlayerUnavailable(p)) return false;
            if (liveMatchState) {
                if (liveMatchState.sentOffIds.includes(p.id)) return false;
                if (liveMatchState.injuredIds.includes(p.id)) return false;
                if (liveMatchState.subbedOutIds.includes(p.id)) return false;
            }
            return true;
        });
        if (candidates.length === 0) return null;
        if (GameState.tactics.roles) {
            rolesById = new Map(tacticalLineup().filter(row=>row.role).map(row=>[row.player.id,row]));
        }
    } else {
        // v1.27: nur wer in der KI-Aufstellung steht (keine Verletzten), gewichtet nach der Position, auf der er spielt
        slotPosOf = new Map();
        getAiLineup(clubId).xi.forEach(x => { if (x.p) slotPosOf.set(x.p.id, x.pos); });
        candidates = getClubPlayers(clubId).filter(p => slotPosOf.has(p.id));
    }
    if (candidates.length === 0) return null;

    const weighted = [];
    let total = 0;
    candidates.forEach(p => {
        const pos = (slotPosOf && slotPosOf.get(p.id)) || p.pos;
        let w = 2;
        if (pos === "ST") w = 14;
        else if (["LA", "RA", "OM"].includes(pos)) w = 9;
        else if (["ZM", "LM", "RM"].includes(pos)) w = 5;
        else if (["DM", "IV", "LV", "RV"].includes(pos)) w = 2;
        else if (pos === "TW") w = 0;
        if (w > 0 && hasTrait(p, 'clutch')) w = Math.round(w * 1.7);
        const row = rolesById?.get(p.id);
        if (w > 0 && row) {
            const attack = ['finisher','target','shadow','inverted'].includes(row.role.id) || row.role.duty==='attack';
            const restraint = row.role.duty==='hold';
            const fit = roleSuitability(p,row.position,row.role.id) / 100;
            w = Math.max(1,Math.round(w*(attack ? 1+.28*fit : restraint ? .80 : 1)));
        }
        if (w>0) { total += w; weighted.push([total,p]); }
    });

    if (!total) return candidates[0];
    const index = Math.floor(Math.random()*total);
    return weighted.find(([limit])=>index<limit)?.[1] || candidates[0];
}

// liveticker_engine.js
const ATTACK_WEIGHTS = { ST: 5, LA: 4, RA: 4, OM: 4, LM: 3, RM: 3, ZM: 3, DM: 1.5, LV: 1.2, RV: 1.2, IV: 1 };

// texts.js
const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];
const BIRTHDAY_TEXTS = [
    (p, d) => `${p.name} (${p.pos}) hat am ${d} seinen ${p.age}. Geburtstag gefeiert. Die Mannschaft hat in der Kabine gratuliert – Kuchen inklusive.`,
    (p, d) => `Happy Birthday! ${p.name} wurde am ${d} ${p.age}. Die Kollegen haben ihm ein Ständchen gesungen – schief, aber herzlich.`,
    (p, d) => `${p.name} ist seit dem ${d} ${p.age} Jahre alt. Er hat für die ganze Mannschaft Brezen und Kaffee mitgebracht.`,
    (p, d) => `Am ${d} feierte ${p.name} seinen ${p.age}. Geburtstag. Der Zeugwart hat ihm ein Trikot mit der Nummer ${p.age} überreicht.`,
    (p, d) => `${p.name} hat Geburtstag (${p.age})! Traditionsgemäß musste er im Training den Ballsack tragen – mit einem Grinsen.`,
    (p, d) => `${p.age} Kerzen für ${p.name}: Die Torte war größer als der Strafraum. Die Ernährungsberaterin schaute weg.`,
    (p, d) => `Glückwunsch an ${p.name} zum ${p.age}.! Seine Familie hat ihn am ${d} mit einem Plakat am Trainingsgelände überrascht.`,
    (p, d) => `${p.name} wurde am ${d} ${p.age}. Er wünscht sich laut eigener Aussage nur eines: ein Tor im nächsten Spiel.`
];
function buildBirthdayText(p, dateLabel) {
    let t = pickOne(BIRTHDAY_TEXTS)(p, dateLabel);
    if (p.age === 18) t += ' Endlich volljährig – der Führerschein ist schon beantragt.';
    else if (p.age === 30) t += ' Die 30 ist erreicht – die Kollegen haben ihm eine Gehhilfe geschenkt. Als Scherz, versteht sich.';
    else if (p.age >= 35) t += ' Er ist damit einer der Routiniers der Liga.';
    return t + ' (+3% Motivation)';
}

// agenda.js
const AGENDA_TYPES = {
    contract: { group: 'talks', pick: 'own', icon: '✍️', label: 'Vertragsgespräch', cost: 0, desc: 'Gespräch mit einem eigenen Spieler vorbereiten. Am Termin ist er gut eingestimmt: Seine Forderung sinkt in den folgenden Tagen (✍️ VERTRÄGE).', needsPlayer: true },
    transfertalk: { group: 'talks', pick: 'market', icon: '💼', label: 'Transfergespräch', cost: 0, desc: 'Persönliches Treffen mit einem Wunschspieler. Am Termin ist er offener (Forderung −5 %), und du kannst direkt verhandeln.', needsPlayer: true },
    stafftalk: { group: 'talks', pick: 'staff', icon: '🧑‍🏫', label: 'Vorstellungsgespräch (Stab)', cost: 0, desc: 'Ein Kandidat für deinen Trainerstab stellt sich vor. Danach ist er günstiger (Gehalt −10 %) und du kannst ihn einstellen.' },
    coachtalk: { group: 'talks', icon: '🎓', label: 'Gespräch mit dem Präsidium', cost: 0, cooldownDays: 21, desc: 'Termin zu deinem Trainervertrag: bessere Stimmung im Präsidium, die nächsten Vertragsgespräche laufen leichter.' },
    sponsortalk: { group: 'talks', icon: '💶', label: 'Verhandlungstermin Sponsoren', cost: 0, cooldownDays: 28, desc: 'Persönlicher Termin mit den Sponsoren: Ihre offenen Angebote steigen um 6 %. Danach kannst du direkt abschließen.' },
    teamevent: { group: 'team', icon: '🍻', label: 'Teamabend', cost: 30000, cooldownDays: 14, desc: 'Gemeinsamer Abend der Mannschaft: +4% Motivation für alle, stärkt den Zusammenhalt.' },
    special: { group: 'team', icon: '🧠', label: 'Taktik-Sondereinheit', cost: 15000, desc: 'Videoanalyse & Laufwege: Mannschafts-Taktik +3, kostet etwas Frische.' },
    medical: { group: 'team', icon: '🩺', label: 'Medizincheck', cost: 25000, cooldownDays: 14, desc: 'Gründlicher Check beim Teamarzt: Verletzte kehren etwas schneller zurück, müde Spieler erholen sich.' },
    staffmeet: { group: 'team', icon: '📋', label: 'Stabsbesprechung', cost: 0, cooldownDays: 14, desc: 'Trainerstab und Ärzte stimmen sich ab: Die nächsten 7 Trainingstage wirken 8 % besser.' },
    fanday: { group: 'fans', icon: '🎪', label: 'Fan-Tag am Trainingsgelände', cost: 40000, cooldownDays: 21, fan: 4, desc: 'Autogramme & offenes Training: +4 Fan-Stimmung, etwas Fanartikel-Umsatz.' },
    fan_signing: { group: 'fans', icon: '✍️', label: 'Autogrammstunde in der Innenstadt', cost: 25000, revenue: 40000, fan: 4, mot: 2, cooldownDays: 28, desc: '+4 Fan-Stimmung, +2 % Motivation, Fanartikel-Verkauf.' },
    fan_clubs: { group: 'fans', icon: '🚌', label: 'Mannschaft besucht Fanclubs', cost: 15000, revenue: 0, fan: 5, mot: 3, cooldownDays: 35, desc: 'Die Spieler besuchen Fanclubs in der Region: +5 Fan-Stimmung, +3 % Motivation.' },
    fan_opentraining: { group: 'fans', icon: '👀', label: 'Öffentliches Training mit Fan-Fest', cost: 40000, revenue: 30000, fan: 6, mot: 1, cooldownDays: 42, desc: 'Training vor Publikum mit Bratwurst und Hüpfburg: +6 Fan-Stimmung.' },
    fan_xmas: { group: 'fans', icon: '🎄', label: 'Weihnachtsfeier mit Fans', cost: 120000, revenue: 60000, fan: 8, mot: 6, oncePerSeason: true, months: [12, 1], desc: 'Nur im Dezember/Januar: +8 Fan-Stimmung, +6 % Motivation.' },
    fan_seasonparty: { group: 'fans', icon: '🏆', label: 'Saisonabschlussfeier', cost: 250000, revenue: 150000, fan: 6, mot: 5, oncePerSeason: true, afterSeason: true, desc: 'Nach dem letzten Spieltag. Mit Titel wird daraus eine Meisterfeier (+10 Fan-Stimmung extra).' },
    sponsor: { group: 'club', icon: '🤝', label: 'Sponsorentreffen', cost: 0, cooldownDays: 14, desc: 'Pflege der Partner: kleine Zusatzzahlung und besseres Verhältnis zum Präsidium.' },
    press: { group: 'club', icon: '🎙️', label: 'Pressetag', cost: 0, cooldownDays: 14, desc: 'Offene Gesprächsrunde mit Journalisten: bessere Stimmung in den Medien.' },
    scouting: { group: 'club', icon: '🔍', label: 'Talentsichtung', cost: 90000, cooldownDays: 28, desc: 'Sichtungstag für Jugendspieler: Ein zusätzliches Talent kommt ins Nachwuchs-Camp.' }
};
const WEEKDAY_SHORT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
let pendingDayRun = null;
function ensureAgenda() {
    if (!Array.isArray(GameState.agenda)) GameState.agenda = [];
    return GameState.agenda;
}
function getUserMatchDates(fromISO, toISO) {
    const out = {};
    const uid = GameState.activeClubId;
    const club = GameState.clubs[uid];
    if (!club) return out;
    const lid = club.leagueId;
    const total = getLeagueTotalMatchdays(lid);
    for (let md = Math.max(1, GameState.meta.matchday || 1); md <= total; md++) {
        const iso = getMatchdayDate(lid, md);
        if (iso > toISO) break;
        if (iso < fromISO) continue;
        const d = describeUserEvent({ type: 'league', slot: md, date: iso, user: true });
        if (d && d.opp) out[iso] = { icon: '⚽', text: `${d.title}: ${d.isHome ? 'vs.' : 'bei'} ${d.opp}` };
    }
    (getPendingEvents() || []).filter(e => e.user && e.date >= fromISO && e.date <= toISO).forEach(e => {
        const d = describeUserEvent(e);
        if (d) out[e.date] = { icon: e.type === 'cup' ? '🏆' : '⚽', text: `${d.title}${d.opp ? `: ${d.isHome ? 'vs.' : 'bei'} ${d.opp}` : ''}` };
    });
    return out;
}
function getIntlWindowOn(iso) {
    const t = GameState.intl;
    if (!t || !Array.isArray(t.windows)) return null;
    return t.windows.find(w => w.d && iso >= w.d[0] && iso <= w.d[1]) || null;
}
function getBreakBookingOn(iso) {
    const ph = GameState.meta.phase;
    if (ph !== 'preseason' && ph !== 'winter') return null;
    const brk = getActiveBreak();
    if (!brk || !brk.data || !Array.isArray(brk.data.weeks)) return null;
    for (const w of brk.data.weeks) {
        if (!w.booking) continue;
        const start = brk.key === 'winter' ? getWinterWeekDate(w.week) : getPreseasonWeekDate(w.week);
        const day = toISODate(addDaysDate(fromISODate(start), w.booking.dow || 3));
        if (day === iso) return { week: w, booking: w.booking };
    }
    return null;
}
function processAgenda(fromISO, toISO) {
    const club = GameState.clubs[GameState.activeClubId];
    if (!club) return;
    const due = ensureAgenda().filter(a => !a.done && a.iso > fromISO && a.iso <= toISO);
    due.forEach(a => {
        a.done = true;
        const T = AGENDA_TYPES[a.type];
        if (!T) return;
        if (T.cost > 0 && club.budget < T.cost) {
            a.result = 'abgesagt – Budget reichte nicht';
            addInbox('📅', `Termin abgesagt: ${T.label}`, `Für den Termin am ${formatGameDate(a.iso, true)} fehlte das Geld (${formatMoneyShort(T.cost)}).`, 'calendar', a.iso);
            return;
        }
        if (T.cost > 0) bookMoney(a.type === 'scouting' ? 'youth' : 'operations', -T.cost);
        const squad = getClubPlayers();
        let text = '';
        let action = null;
        if (a.type === 'contract') {
            const p = GameState.players.find(x => x.id === a.playerId);
            if (!p || p.clubId !== GameState.activeClubId) { a.result = 'Spieler nicht mehr im Verein'; return; }
            p.talkPrepUntil = (GameState.meta.tick || 0) + 2;
            adjustPlayerMotivation(p, 2);
            text = `Gutes Gespräch mit ${p.name}: Er fühlt sich wertgeschätzt (+2% Motivation). In den nächsten 2 Spielen/Wochen ist er bei Vertragsverhandlungen kompromissbereiter (✍️ VERTRÄGE).`;
        } else if (a.type === 'teamevent') {
            squad.forEach(p => adjustPlayerMotivation(p, 4));
            text = pickOne(['Grillabend mit Karaoke – der Kapitän hat erstaunlich gut gesungen.', 'Bowling-Abend: Der Torwart hat gewonnen und lässt sich feiern.', 'Gemeinsames Kochen – nur einer hat sich in den Finger geschnitten.', 'Escape-Room-Abend: Die Abwehr hat den Ausgang zuerst gefunden.']) + ' (+4% Motivation)';
        } else if (a.type === 'sponsor') {
            const amount = Math.round((25000 + Math.random() * 50000) / 5000) * 5000;
            bookMoney('sponsors', amount);
            changeBoardMood(2, 'Sponsorentreffen');
            text = `Gelungenes Treffen mit den Partnern. Zusatzzahlung +${formatMoneyShort(amount)}, das Präsidium ist zufrieden.`;
        } else if (a.type === 'special') {
            const t = ensureTrainingInitialized();
            t.team.tactics = Math.min(100, t.team.tactics + 3);
            squad.forEach(p => { p.fit = Math.max(20, getFitness(p) - 3); });
            text = 'Videoanalyse und Laufwege: Die Mannschaft versteht das System besser (Taktik +3, −3% Frische).';
        } else if (a.type === 'press') {
            changePressMood(4, 'Pressetag');
            text = 'Offene Runde mit den Journalisten – die Berichterstattung wird freundlicher.';
        } else if (a.type === 'scouting') {
            const [y] = addYouthTalentsToAcademy(1);
            text = y ? `Beim Sichtungstag ist ${y.name} (${y.pos}, ${y.age} J., Stärke ${y.rating.toFixed(1)}) aufgefallen. Er ergänzt die U19.` :
                'Der U19-Kader ist voll. Beim Sichtungstag wurde kein weiteres Talent aufgenommen.';
        } else if (a.type === 'transfertalk') {
            const p = GameState.players.find(x => x.id === a.playerId);
            if (!p || p.clubId === GameState.activeClubId) { a.result = 'Spieler nicht mehr verfügbar'; text = `Das Treffen mit ${p ? p.name : 'dem Spieler'} entfällt – er ist schon bei uns oder nicht mehr zu haben.`; }
            else {
                p.talkPrepUntil = (GameState.meta.tick || 0) + 2;
                text = `Gutes Kennenlernen mit ${p.name} (${p.pos}, ${p.rating.toFixed(1)}, ${getAnyClubName(p.clubId)}). Er ist offen für einen Wechsel – in den nächsten 2 Spielen/Wochen sinkt seine Forderung um ca. 5 %.`;
                action = { type: 'agendaGo', kind: 'bid', pid: p.id };
            }
        } else if (a.type === 'stafftalk') {
            const o = (GameState.staffOffers || []).find(x => x.id === a.playerId);
            if (!o) { text = 'Der Kandidat hat inzwischen abgesagt.'; }
            else {
                if (!o.interviewed) { o.salary = Math.round(o.salary * 0.9 / 10000) * 10000; o.interviewed = true; }
                text = `${o.name} hat sich als ${(STAFF_ROLES[o.role] || {}).title || o.role} vorgestellt (${'★'.repeat(o.quality)}). Er würde jetzt für ${formatMoneyShort(o.salary)}/Jahr kommen (−10 %).`;
                action = { type: 'agendaGo', kind: 'staff' };
            }
        } else if (a.type === 'coachtalk') {
            changeBoardMood(2, 'Gespräch mit dem Präsidium');
            const c = ensureCoachInitialized();
            c.talkPrepUntil = (GameState.meta.tick || 0) + 3;
            text = 'Konstruktives Gespräch mit dem Präsidium über deine Arbeit und deinen Vertrag. Die Stimmung ist besser (+2), Vertragsgespräche laufen in den nächsten Wochen leichter.';
            action = { type: 'agendaGo', kind: 'coach' };
        } else if (a.type === 'sponsortalk') {
            let n = 0;
            ['offersMain', 'offersBoards', 'offersKit', 'offersNaming'].forEach(k => (GameState.sponsors[k] || []).forEach(o => {
                if (!o || o.talked) return;
                Object.keys(o).forEach(f => { if (typeof o[f] === 'number' && /perMatch|winBonus|signOn|perSeason|amount|bonus|fee/i.test(f)) o[f] = Math.round(o[f] * 1.06 / 1000) * 1000; });
                o.talked = true; n++;
            }));
            text = n ? `Gute Gespräche mit den Sponsoren: ${n} offene Angebote wurden um 6 % verbessert.` : 'Alle Sponsorplätze sind vergeben – die Partner haben sich trotzdem über den Termin gefreut.';
            if (n) action = { type: 'agendaGo', kind: 'sponsors' };
            changeBoardMood(1, 'Sponsorentermin');
        } else if (a.type === 'staffmeet') {
            const t = ensureTrainingInitialized();
            t.boostUntil = toISODate(addDaysDate(fromISODate(a.iso), 7));
            text = 'Stabsbesprechung: Trainer, Ärzte und Analysten sind auf einer Linie. Die nächsten 7 Trainingstage wirken 8 % besser.';
        } else if (T.fan) {
            let fan = T.fan, mot = T.mot || 0, title = T.label;
            if (a.type === 'fan_seasonparty' && GameState.meta.lastSeasonTitles && GameState.meta.lastSeasonTitlesSeason === a.season) {
                fan += 10; mot += 5; title = `🏆 Meisterfeier: ${GameState.meta.lastSeasonTitles}`;
            }
            if (mot) squad.forEach(p => adjustPlayerMotivation(p, mot));
            changeFanMood(fan, T.label);
            const rev = T.revenue || (a.type === 'fanday' ? Math.round(15000 + Math.random() * 25000) : 0);
            if (rev) bookMoney('merch', rev);
            markFanEventHeld();
            text = `${title}: Fans und Mannschaft hatten einen tollen Tag. Fan-Stimmung +${fan}${mot ? `, Motivation +${mot} %` : ''}${rev ? `, Einnahmen +${formatMoneyShort(rev)}` : ''}.`;
        } else if (a.type === 'medical') {
            let healed = 0;
            squad.forEach(p => {
                if ((p.injuredMatches || 0) > 1 && Math.random() < 0.5) { p.injuredMatches--; healed++; }
                p.fit = Math.min(100, getFitness(p) + 4);
            });
            text = `Der Teamarzt hat alle durchgecheckt. ${healed ? `${healed} Verletzte kommen schneller zurück. ` : ''}Alle Spieler erholen sich etwas (+4% Frische).`;
        }
        a.result = text;
        addInbox(T.icon, `${T.label} (${formatGameDate(a.iso, true)})`, text, 'calendar', a.iso, action);
    });
    // Alte Termine aufräumen
    GameState.agenda = ensureAgenda().filter(a => !a.done || a.iso >= toISODate(addDaysDate(fromISODate(toISO), -30)));
}
function buildDayRun(fromISO, toISO) {
    const total = Math.round((fromISODate(toISO) - fromISODate(fromISO)) / 86400000);
    if (total < 1 || total > 21) return null;
    const t = GameState.training || {};
    const trainDays = (t.lastReport && Array.isArray(t.lastReport.days)) ? t.lastReport.days : [];
    const matches = getUserMatchDates(fromISO, toISO);
    const days = [];
    for (let i = 1; i <= total; i++) {
        const iso = toISODate(addDaysDate(fromISODate(fromISO), i));
        const d = fromISODate(iso);
        const items = [];
        const tr = trainDays.find(x => x.iso === iso);
        if (tr && TRAINING_UNITS[tr.am] && TRAINING_UNITS[tr.pm]) {
            const a = TRAINING_UNITS[tr.am], b = TRAINING_UNITS[tr.pm];
            items.push({ icon: '🏋️', text: tr.am === 'frei' && tr.pm === 'frei' ? 'Trainingsfrei' : `${a.icon} ${a.short} / ${b.icon} ${b.short}` });
        }
        ensureAgenda().filter(a => a.iso === iso).forEach(a => items.push({ icon: (AGENDA_TYPES[a.type] || {}).icon || '📅', text: a.title, strong: true }));
        const bb = getBreakBookingOn(iso);
        if (bb) items.push({ icon: bb.booking.icon || '📅', text: bb.booking.title, strong: true });
        const campI = getCampForDate(iso);
        if (campI) items.push({ icon: campI.icon || '🏔️', text: `Trainingslager (${campI.title})`, strong: true });
        (GameState.inbox || []).filter(m => m.date === iso && ['birthday', 'injury', 'training', 'squad'].includes(m.cat)).slice(0, 3)
            .forEach(m => items.push({ icon: m.icon, text: m.title }));
        const w = getIntlWindowOn(iso);
        if (w && iso === w.d[0]) items.push({ icon: '🌍', text: 'Länderspielpause beginnt' });
        if (matches[iso]) items.push({ icon: matches[iso].icon, text: matches[iso].text, match: true });
        days.push({ iso, dow: WEEKDAY_SHORT[d.getDay()], label: `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.`, items });
    }
    return { from: fromISO, to: toISO, days };
}

// squad.js
function getCurrentSeasonEndYear() {
    const parts = (GameState.meta.season || "2026/27").split("/");
    if (parts.length === 2) {
        return parseInt("20" + parts[1], 10) || 2027;
    }
    return 2027;
}
function ensureFreeAgentsInitialized() {
    if (GameState.meta.freeAgentsSeeded) return; // nur einmal pro Datenbank (sonst kehren Karriereenden zurück)
    GameState.meta.freeAgentsSeeded = true;
    const existingIds = new Set(GameState.players.map(p => p.id));
    let added = false;
    (GameState.referenceData?.FREE_AGENT_POOL || []).forEach(fa => {
        if (!existingIds.has(fa.id)) {
            GameState.players.push({
                ...fa,
                seasonApps: 0,
                seasonMinutes: 0,
                seasonGoals: 0,
                seasonCleanSheets: 0,
                motivation: 78,
                talent: 1,
                campDevBonus: 0
            });
            added = true;
        }
    });
    if (added) saveGame();
}
function calculateMarketValue(player) {
    if (!player) return 0;
    const r = Math.max(0.0, Math.min(10.0, player.rating || 5.0));
    let base = Math.pow(r / 10, 9) * 150000000;
    const age = player.age || 25;
    if (age <= 20) base *= 1.30;
    else if (age <= 23) base *= 1.15;
    else if (age >= 34) base *= 0.40;
    else if (age >= 31) base *= 0.62;
    else if (age >= 28) base *= 0.85;
    if (base < 100000) base = 100000;
    if (base >= 10000000) return Math.round(base / 500000) * 500000;
    if (base >= 1000000) return Math.round(base / 100000) * 100000;
    return Math.round(base / 50000) * 50000;
}
function calculateTransferFee(player) {
    if (!player) return 0;
    if (!player.clubId || player.clubId === "free") return 0;
    const seasonEnd = getCurrentSeasonEndYear();
    let val = calculateMarketValue(player);
    if ((player.contractUntil || seasonEnd + 1) <= seasonEnd) {
        // Vertrag läuft zum Saisonende aus: Verein gibt ihn günstig ab (sonst geht er im Sommer ablösefrei)
        return Math.max(50000, Math.round((val * 0.4) / 50000) * 50000);
    }
    if (player.contractUntil === seasonEnd + 1) {
        val = Math.round((val * 0.75) / 50000) * 50000;
    }
    return val;
}
function rawExpectedSalary(player) {
    const r = Math.max(0.0, Math.min(10.0, player.rating || 5.0));
    let sal = Math.pow(r / 10, 8.5) * 40000000;
    const age = player.age || 25;
    if (age >= 34) sal *= 0.72;
    else if (age >= 31) sal *= 0.86;
    return sal;
}
function ensureSalaryCalibration() {
    if (typeof GameState.meta.salaryCalib === 'number') return;
    const ratios = GameState.players
        .filter(p => p.clubId && p.clubId !== 'free' && (p.salary || 0) > 0 && !String(p.id).startsWith('gen_') && !String(p.id).startsWith('pro_'))
        .map(p => p.salary / Math.max(1, rawExpectedSalary(p)))
        .sort((a, b) => a - b);
    let calib = 1;
    if (ratios.length >= 5) calib = ratios[Math.floor(ratios.length / 2)];
    GameState.meta.salaryCalib = Math.max(0.3, Math.min(3, calib));
}
function calculateExpectedSalary(player) {
    const calib = typeof GameState.meta.salaryCalib === 'number' ? GameState.meta.salaryCalib : 1;
    let sal = rawExpectedSalary(player) * calib;
    if (sal < 120000) sal = 120000;
    if (sal >= 1000000) return Math.round(sal / 50000) * 50000;
    return Math.round(sal / 10000) * 10000;
}
function generateYouthTalent(usedNames = new Set(), intakeAge = null, position = null) {
    const club = GameState.clubs[GameState.activeClubId];
    const league = club ? GameState.leagues[club.leagueId] : null;
    const isTopTier = !league || (league.tier || 1) === 1;
    const country = club ? getLeagueCountry(club.leagueId) : 'DE';
    const positions = ["TW", "IV", "LV", "RV", "DM", "ZM", "OM", "LM", "RM", "LA", "RA", "ST"];
    let fullName = "";
    let guard = 0;
    do {
        fullName = randomPlayerName(country);
    } while (usedNames.has(fullName) && guard++ < 30);
    usedNames.add(fullName);
    const pos = position || positions[Math.floor(Math.random() * positions.length)];
    const age = intakeAge ?? (16 + Math.floor(Math.random() * 4));
    const minR = isTopTier ? 5.2 : 4.4;
    const maxR = isTopTier ? 6.8 : 5.9;
    const youthCoachBonus = getStaffQuality('youth') * 0.12;
    const nlz = typeof getNlzInfo === 'function' ? getNlzInfo() : { quality: 0, potBonus: 0 };     // v1.35: NLZ-Stufe
    const rating = parseFloat(Math.min(9.0, minR + Math.random() * (maxR - minR) + youthCoachBonus + nlz.quality).toFixed(1));
    const potY = parseFloat(Math.min(9.4, rating + 0.35 + Math.random() * Math.random() * 1.9 + (19 - age) * 0.2 + nlz.potBonus * 0.6 + getStaffQuality('youth') * 0.05).toFixed(1));
    const fee = Math.round(((rating - 4.0) * 220000 + 120000) / 25000) * 25000;
    const salary = Math.round(((rating - 4.0) * 90000 + 120000) / 10000) * 10000;
    const potential = potY >= (isTopTier ? 8.6 : 7.8) ? "Jahrhundert-Talent" : (potY >= (isTopTier ? 7.7 : 6.9) ? "Hohes Potenzial" : "Entwicklungsfähig");
    const sequence = (GameState.meta.youthProspectSequence || 0) + 1;
    GameState.meta.youthProspectSequence = sequence;
    return prepareYouthProspect({
        id: `yth27_${club.id}_${sequence}`,
        pos,
        name: fullName,
        age,
        rating,
        fee: Math.max(100000, fee),
        salary: Math.max(100000, salary),
        potential,
        pot: potY
    });
}
function ensureYouthPool(scout = false) {
    if (!GameState.activeClubId) return [];
    if (GameState.youthAcademy?.clubId !== GameState.activeClubId) {
        GameState.youthAcademy = { clubId: GameState.activeClubId, players: [] };
    }
    const academy = GameState.youthAcademy;
    if (!academy.rosterVersion) {
        academy.players = (academy.players || []).map(prepareYouthProspect);
        populateYouthRoster(Math.max(0, YOUTH_TEAM_MIN - academy.players.length));
        academy.rosterVersion = 1;
    }
    return scout ? populateYouthRoster(2) : [];
}
function populateYouthRoster(count, intakeAge = null) {
    const roster = GameState.youthAcademy.players;
    const used = new Set(roster.map(y => y.name));
    const added = [];
    const need = { TW: 2, DEF: 5, MID: 5, FWD: 4 };
    const positionByGroup = { TW: ['TW'], DEF: ['IV', 'LV', 'RV'], MID: ['DM', 'ZM', 'OM', 'LM', 'RM'], FWD: ['ST', 'LA', 'RA'] };
    while (added.length < count && roster.length < YOUTH_TEAM_MAX) {
        const group = Object.keys(need).find(g => roster.filter(y => POS_GROUP_OF[y.pos] === g).length < need[g]);
        const positions = positionByGroup[group];
        const player = generateYouthTalent(used, intakeAge, positions ? pickOne(positions) : null);
        roster.push(player);
        added.push(player);
    }
    roster.sort((a, b) => b.rating - a.rating);
    return added;
}
function addYouthTalentsToAcademy(count) {
    ensureYouthPool();
    return populateYouthRoster(count);
}
function matchesPosGroup(pos, filter) {
    if (filter === 'ALL') return true;
    if (filter === 'TW') return pos === 'TW';
    if (filter === 'DEF') return ['LV', 'IV', 'RV'].includes(pos);
    if (filter === 'MID') return ['DM', 'ZM', 'LM', 'RM', 'OM'].includes(pos);
    if (filter === 'FWD') return ['LA', 'RA', 'ST'].includes(pos);
    return pos === filter;
}

// international.js
function ensureInternationalWorld() {
    return GameState.internationalWorld ??= { leagues: {}, countries: {}, news: [] };
}
function initialLeagueReputation(leagueId) {
    const league = GameState.leagues[leagueId];
    const country = league && getLeagueCountry(leagueId);
    const base = { EN: 76, ES: 74, DE: 73, IT: 73, FR: 69, PT: 64, NL: 63, BR: 63 }[country] || 56;
    return base - 9 * ((league?.tier || 1) - 1);
}
function ensureInternationalLeagues() {
    const state = ensureInternationalWorld();
    for (const league of Object.values(GameState.leagues)) {
        const country = getLeagueCountry(league.id);
        state.leagues[league.id] ??= { value: initialLeagueReputation(league.id), history: [] };
        state.countries[country] ??= {
            value: Math.max(...Object.values(GameState.leagues).filter(l=>getLeagueCountry(l.id)===country)
                .map(l=>initialLeagueReputation(l.id))), history: []
        };
    }
    return state;
}
function addInternationalHeadline(key, kind, text) {
    const news = ensureInternationalWorld().news;
    if (news.some(entry=>entry.key===key)) return;
    news.unshift({key,kind,text,season:GameState.meta.season,date:GameState.meta.currentDate || null});
    if (news.length > 60) news.length = 60;
}
function getInternationalClubCountry(id) {
    const club = GameState.clubs[id];
    return club ? getLeagueCountry(club.leagueId) : GameState.cups?.extClubs?.[id]?.country || null;
}
function recordInternationalTransfer(t, playerId) {
    const from = getInternationalClubCountry(t.fromId), to = getInternationalClubCountry(t.toId);
    if (!from || !to || from===to || !t.fee) return;
    const dest = GameState.clubs[t.toId], tier = GameState.leagues[dest?.leagueId]?.tier || 1;
    if (t.fee < (tier===1 ? 6000000 : 1400000)) return;
    addInternationalHeadline(`transfer:${t.date}:${playerId}:${t.fromId}:${t.toId}`,'Transfer',
        `${t.name} wechselt von ${t.from} zu ${t.to} für ${formatMoneyShort(t.fee)}.`);
}
function recordNationalTeamResult(h,a,ctx,res) {
    if (!ctx.resultId) return;
    const intl = GameState.intl;
    const ledger = intl.worldResults ??= { season:GameState.meta.season, done:{}, nations:{} };
    if (ledger.season !== GameState.meta.season) {
        ledger.season=GameState.meta.season;
        ledger.done={};
    }
    const key = JSON.stringify([ctx.resultId,h,a]);
    if (ledger.done[key]) return;
    ledger.done[key]=true;
    const scores=[[h,a,res.hg,res.ag,res.appsH,'h'],[a,h,res.ag,res.hg,res.appsA,'a']];
    for (const [code,opponent,gf,ga,apps,side] of scores) {
        const row=ledger.nations[code] ??= { g:0,w:0,d:0,l:0,gf:0,ga:0 };
        row.g++;
        row.gf+=gf;
        row.ga+=ga;
        if (gf>ga) row.w++;
        else if (gf===ga) row.d++;
        else row.l++;
        const diff=gf-ga;
        const kind=diff>0 ? 'win' : 'loss';
        const prev=row[kind];
        if (diff && (!prev || Math.abs(diff)>Math.abs(prev[1]-prev[2]))) {
            row[kind]=[opponent,gf,ga,ctx.date || null];
            if (prev && diff>=6) addInternationalHeadline(`national-record:${key}:${code}`,'Länderspielrekord',
                `${natName(code)} erzielt mit ${gf}:${ga} gegen ${natName(opponent)} seinen höchsten erfassten Sieg.`);
        }
        for (const { p,mins } of apps || []) {
            if (mins>0 && !p.virtual && p.caps>(row.apps?.[1] || 0)) row.apps=[p.name,p.caps];
        }
        for (const scorer of res.scorers || []) {
            if (scorer[0]!==side) continue;
            const p=natPlayerById(scorer[3]);
            if (p && !p.virtual && p.intlGoals>(row.scorer?.[1] || 0)) row.scorer=[p.name,p.intlGoals];
        }
    }
}

// statistics.js
function ensureStatistics() {
    return GameState.statistics ??= { seasons: {}, clubs: {}, transfers: [] };
}
function getStatisticsSeason() {
    const stats = ensureStatistics();
    if (stats.current?.season !== GameState.meta.season || !stats.current.players) {
        const partial = Object.values(GameState.schedule).some(schedule => (schedule.matchdays || []).some(day =>
            day.matches.some(m => Number.isInteger(m.homeGoals) && Number.isInteger(m.awayGoals))));
        if (!stats.initialized) {
            (GameState.transferNews || []).forEach(updateStatisticsTransfer);
            stats.initialized = true;
        }
        stats.current = { season: GameState.meta.season, partial, players: {} };
    }
    return stats.current;
}
function clubStatisticsRecord(clubId) {
    return ensureStatistics().clubs[clubId] ??= { wins: 0, unbeaten: 0, bestWins: 0, bestUnbeaten: 0 };
}
function updateStatisticsTransfer(t) {
    if (!Number.isSafeInteger(t.fee) || t.fee <= 0) return;
    const stats = ensureStatistics();
    const entry = [t.name, t.fee, t.fromId, t.toId, t.season, t.date];
    if (stats.transfers.length < 20 || t.fee > stats.transfers.at(-1)[1]) {
        if (!stats.transfers.some(row => row.every((value, i) => value === entry[i]))) {
            stats.transfers.push(entry);
            stats.transfers.sort((a, b) => b[1] - a[1]);
            stats.transfers.length = Math.min(20, stats.transfers.length);
        }
    }
    for (const [clubId, key] of [[t.fromId, 'sale'], [t.toId, 'buy']]) {
        if (!GameState.clubs[clubId]) continue;
        const record = clubStatisticsRecord(clubId);
        if (t.fee > (record[key]?.[1] || 0)) record[key] = entry;
    }
}

// chronicle.js
const CHRON_STORY_LIMIT = 150;
const CHEM_DEFAULT = 85, CHEM_YOUTH = 72;
function ensureChronicle(clubId = GameState.activeClubId) {
    if (!GameState.chronicles || typeof GameState.chronicles !== 'object') GameState.chronicles = {};
    if (!clubId) return null;
    let c = GameState.chronicles[clubId];
    if (!c) {
        c = GameState.chronicles[clubId] = {
            clubId, since: GameState.meta.season, seasons: [], players: {}, stories: [], records: {},
            streak: { w: 0, u: 0 }, best: { w: 0, u: 0 }, matches: 0
        };
        // Bestehenden Kader übernehmen (Einsätze/Tore für den Verein, soweit bekannt)
        getClubPlayers(clubId).forEach(p => chronPlayer(c, p, true));
    }
    if (!c.records) c.records = {};
    if (!c.best) c.best = { w: 0, u: 0 };
    if (!c.streak) c.streak = { w: 0, u: 0 };
    return c;
}
function chronPlayer(c, p, seed = false) {
    let e = c.players[p.id];
    if (!e) {
        e = c.players[p.id] = { n: p.name, pos: p.pos, a: seed ? (p.clubApps || 0) : 0, g: seed ? (p.clubGoals || 0) : 0, s: GameState.meta.season, l: GameState.meta.season, y: p.isYouthProduct ? 1 : 0 };
    }
    e.n = p.name; e.pos = p.pos; e.l = GameState.meta.season;
    if (p.isYouthProduct) e.y = 1;
    return e;
}
function addStory(icon, title, text, opts = {}) {
    const c = ensureChronicle();
    if (!c) return;
    c.stories.unshift({ date: GameState.meta.currentDate || null, season: GameState.meta.season, icon, title, text, big: Boolean(opts.big) });
    if (c.stories.length > CHRON_STORY_LIMIT) c.stories.length = CHRON_STORY_LIMIT;
    if (opts.inbox !== false) addInbox(icon, title, text, 'press');
}
function chronicleTransfer(entry) {
    const uid = GameState.activeClubId;
    if (!uid || !entry || !entry.fee) return;
    const c = ensureChronicle();
    const R = c.records;
    if (entry.toId === uid && (!R.buy || entry.fee > R.buy.fee)) {
        if (R.buy) addStory('💶', `Rekordeinkauf: ${entry.name}`, `${entry.name} ist mit ${formatMoneyShort(entry.fee)} der teuerste Einkauf der Vereinsgeschichte (bisher: ${R.buy.name}, ${formatMoneyShort(R.buy.fee)}).`);
        R.buy = { name: entry.name, fee: entry.fee, from: entry.from, season: entry.season };
    }
    if (entry.fromId === uid && (!R.sell || entry.fee > R.sell.fee)) {
        if (R.sell) addStory('💰', `Rekordverkauf: ${entry.name}`, `${entry.name} bringt ${formatMoneyShort(entry.fee)} – Rekordverkauf der Vereinsgeschichte.`);
        R.sell = { name: entry.name, fee: entry.fee, to: entry.to, season: entry.season };
    }
}
function ensureChemistry() {
    if (!GameState.chemistry || typeof GameState.chemistry !== 'object') GameState.chemistry = { cohesion: 65, lastXI: [] };
    return GameState.chemistry;
}
function getPlayerChem(p) {
    if (!p) return CHEM_DEFAULT;
    if (typeof p.chem === 'number') return p.chem;
    return p.isYouthProduct ? CHEM_YOUTH : CHEM_DEFAULT;
}
function chemOnJoin(p) {
    const club = GameState.clubs[GameState.activeClubId];
    const country = club ? getLeagueCountry(club.leagueId) : 'DE';
    let v = 30;
    if (getPlayerNat(p) === country) v += 10;                      // spricht die Sprache, kennt die Liga
    if (hasTrait(p, 'pro')) v += 5;
    if ((p.age || 25) >= 29) v += 5;                               // Routiniers finden sich schneller zurecht
    p.chem = v;
}
function chemGain(p, amount) {
    let f = 1;
    if (hasTrait(p, 'pro') || hasTrait(p, 'leader')) f = 1.2;
    if (hasTrait(p, 'diva')) f = 0.8;
    p.chem = Math.min(100, parseFloat((getPlayerChem(p) + amount * f * (1 - getPlayerChem(p) / 130)).toFixed(1)));
}
function chemTrainDay(p, inCamp) {
    if (getPlayerChem(p) >= 100) return;
    chemGain(p, inCamp ? 0.9 : 0.45);
    if (inCamp) { const ch = ensureChemistry(); ch.cohesion = Math.min(100, ch.cohesion + 0.15); }
}
function getXIChemAvg() {
    const squad = getClubPlayers();
    const xi = GameState.tactics.lineup.map(id => squad.find(p => p.id === id)).filter(Boolean);
    return xi.length ? xi.reduce((s, p) => s + getPlayerChem(p), 0) / xi.length : CHEM_DEFAULT;
}
function getChemistryBonus() {
    if (GameState.natCtx) return 0;
    const ch = ensureChemistry();
    // Eingewöhnung kostet nur (Neuzugänge), die Eingespieltheit der Elf kann auch helfen
    const v = Math.min(0, (getXIChemAvg() - CHEM_DEFAULT) * 0.006) + (ch.cohesion - 65) * 0.002;
    return clampNum(v, -0.25, 0.06);
}
function aiNewcomerPenalty(clubId) {
    const lu = getAiLineup(clubId);
    const tick = GameState.meta.tick || 0;
    const n = lu.xi.filter(x => x.p && typeof x.p.joinedTick === 'number' && tick - x.p.joinedTick < 8 && x.p.joinedTick > 0).length;
    return Math.min(0.12, n * 0.02);
}

// academy.js
function acMonthKey(iso) { return String(iso || '').slice(0, 7); }
function acMonthsBetween(oldISO, newISO) {
    const out = [];
    if (!oldISO || !newISO || newISO <= oldISO) return out;
    let d = fromISODate(oldISO.slice(0, 7) + '-01');
    const end = acMonthKey(newISO);
    for (let g = 0; g < 40; g++) {
        d = new Date(d.getFullYear(), d.getMonth() + 1, 1);
        const k = toISODate(d).slice(0, 7);
        if (k > end) break;
        out.push(k);
    }
    return out;
}
function acTier() {
    const club = GameState.clubs[GameState.activeClubId];
    return (club && GameState.leagues[club.leagueId] && GameState.leagues[club.leagueId].tier) || 1;
}
const SCOUT_SPREAD = [0.8, 0.45, 0.18, 0];
function ensureScouting() {
    if (!GameState.scouting || typeof GameState.scouting !== 'object') GameState.scouting = {};
    const s = GameState.scouting;
    if (!s.known || typeof s.known !== 'object') s.known = {};
    if (!Array.isArray(s.jobs)) s.jobs = [];
    if (!s.reports || typeof s.reports !== 'object') s.reports = {};
    if (!Array.isArray(s.results)) s.results = [];
    if (!s.shortlists || typeof s.shortlists!=='object' || Array.isArray(s.shortlists)) s.shortlists={};
    return s;
}
function scoutSquadFit(p,squad=getClubPlayers()) {
    const group=POS_GROUP_OF[p.pos]||'MID',need=GROUP_STARTERS[group]||2;
    const groupPlayers=squad.filter(x=>(POS_GROUP_OF[x.pos]||'MID')===group).sort((a,b)=>b.rating-a.rating);
    const bar=groupPlayers[need-1]?.rating;
    const missing=Math.max(0,need+1-groupPlayers.length);
    return Math.max(-1,Math.min(1.5,(bar===undefined?0.5:(p.rating-bar)*0.35)+missing*0.35));
}
function getScoutLevel(p) {
    if (!p) return 0;
    const uid = GameState.activeClubId;
    if (p.clubId === uid || p.loanFrom === uid) return 3;
    const ch = GameState.chronicles && GameState.chronicles[uid];
    if (ch && ch.players && ch.players[p.id]) return 3;                 // ehemaliger eigener Spieler
    const s = ensureScouting();
    const k = s.known[p.id] || 0;
    const club = GameState.clubs[uid];
    const sameLeague = club && GameState.clubs[p.clubId] && GameState.clubs[p.clubId].leagueId === club.leagueId;
    return Math.max(k, sameLeague ? 1 : 0);
}
function setScoutLevel(pid, lvl) {
    const s = ensureScouting();
    s.known[pid] = Math.max(s.known[pid] || 0, lvl);
}
function getScoutedPotential(p) {
    const pot = getPotential(p);
    const lvl = getScoutLevel(p);
    if (lvl >= 3) return { lo: pot, hi: pot, lvl };
    const spread = SCOUT_SPREAD[lvl];
    const off = (((hashString(p.id + 'pot' + lvl) % 9) - 4) / 4) * spread * 0.6;   // je Spieler und Stufe fest
    const mid = clampNum(pot + off, 1, 9.9);
    return { lo: Math.max(getBaseRating(p), mid - spread), hi: Math.min(9.9, mid + spread), lvl };
}
function scoutQuality() { return getStaffQuality('scout'); }
function describeScoutCrit(c) {
    return `${c.pos === 'ALL' ? 'alle Positionen' : c.pos} • bis ${c.maxAge} J. • Ablöse bis ${c.maxFee > 0 ? formatMoneyShort(c.maxFee) : 'egal'} • ${c.region === 'ALL' ? 'weltweit' : (COUNTRY_LABELS[c.region] || c.region)}`;
}
function buildScoutReport(p) {
    const uid = GameState.activeClubId;
    const pe = getScoutedPotential(p);
    const trait = PLAYER_TRAITS[getPlayerTrait(p)] || {};
    const mySq = getClubPlayers(uid);
    const g = POS_GROUP_OF[p.pos] || 'MID';
    const inG = mySq.filter(x => (POS_GROUP_OF[x.pos] || 'MID') === g).sort((a, b) => b.rating - a.rating);
    const need = GROUP_STARTERS[g] || 2;
    const starterBar = (inG[need - 1] || {}).rating || 0;
    const fit = p.rating > starterBar + 0.1 ? 'wäre sofort Stammspieler' : (pe.hi > starterBar + 0.3 && (p.age || 25) <= 23 ? 'Perspektivspieler – kann Stammspieler werden' : 'eher Ergänzungsspieler');
    const club = GameState.clubs[uid];
    const tierMe = (GameState.leagues[club.leagueId] || {}).tier || 1;
    const tierHim = p.clubId === 'free' ? 9 : ((GameState.leagues[(GameState.clubs[p.clubId] || {}).leagueId] || {}).tier || 1);
    const avgMe = getClubAverageRating(uid), avgHim = p.clubId === 'free' ? 0 : getClubAverageRating(p.clubId);
    let will = 'offen für Gespräche';
    if (p.clubId === 'free') will = 'vereinslos – sofort verfügbar';
    else if (tierMe < tierHim || avgMe > avgHim + 0.3) will = 'würde gern zu einem größeren Verein wechseln';
    else if (tierMe > tierHim || avgMe < avgHim - 0.4) will = 'Wechsel wäre ein Rückschritt – schwer zu überzeugen';
    const fee = calculateTransferFee(p);
    const outlook=getTransferOutlook(p,uid),priority=getTransferPriority(p);
    return {
        date: GameState.meta.currentDate || null,
        lines: [
            `📈 Potenzial: ${pe.lo.toFixed(1)}–${pe.hi.toFixed(1)} (Talent ${'★'.repeat(p.talent || 3)})`,
            `${trait.icon || '🙂'} Charakter: ${trait.label || 'normal'}${trait.desc ? ' – ' + trait.desc : ''}`,
            `🧩 Rolle bei uns: ${fit}`,
            `🤝 Wechselbereitschaft: ${will}`,
            `🎯 Wechselpriorität: ${priority.label} • ${outlook.playtime>0?'gute Chancen auf Einsatzzeiten':outlook.playtime<0?'starke Konkurrenz auf der Position':'offene Rollenverteilung'}`,
            `💼 Budget: ${getSigningTotalCost(fee,0)<=club.budget?'Ablöse inkl. Beraterhonorar derzeit finanzierbar':'Ablöse inkl. Beraterhonorar über aktuellem Budget'} (Gehalt separat)`,
            `💶 Gehaltsforderung ca. ${formatMoneyShort(calculateExpectedSalary(p))}/J.${fee > 0 ? ` • Ablöse ca. ${formatMoneyShort(fee)}` : ''}`
        ],
        rec: p.rating > starterBar + 0.1 || (pe.hi > starterBar + 0.4 && (p.age || 25) <= 22) ? 'Empfehlung: verpflichten' : (getPlayerTrait(p) === 'lazy' || getPlayerTrait(p) === 'diva' ? 'Vorsicht: schwieriger Charakter' : 'Beobachten')
    };
}
function runScoutSearch(job) {
    const c = job.crit;
    const uid = GameState.activeClubId;
    const q = scoutQuality();
    const cands = [],squad=getClubPlayers(uid);
    GameState.players.forEach(p => {
        if (!p.clubId || p.clubId === uid || p.virtual || p.pendingMove || p.loanFrom) return;
        if (c.pos !== 'ALL' && p.pos !== c.pos) return;
        if ((p.age || 25) > c.maxAge) return;
        if (c.region !== 'ALL') {
            const cl = GameState.clubs[p.clubId];
            const land = cl ? getLeagueCountry(cl.leagueId) : getPlayerNat(p);
            if (land !== c.region) return;
        }
        const fee = calculateTransferFee(p);
        if (c.maxFee > 0 && fee > c.maxFee) return;
        // Bewertung: echtes Potenzial + aktuelle Stärke – je schlechter der Scout, desto mehr Zufall
        const score = getPotential(p) * 0.55 + p.rating * 0.35 + scoutSquadFit(p,squad)*0.35 + gaussRandom() * (0.55 - q * 0.08) - fee / 60000000;
        cands.push({ p, score, fee });
    });
    cands.sort((a, b) => b.score - a.score);
    const picks = cands.slice(0, Math.min(5, cands.length));
    picks.forEach((x, i) => {
        setScoutLevel(x.p.id, i === 0 && q >= 3 ? 2 : 1);
        if (i === 0 && q >= 3) ensureScouting().reports[x.p.id] = buildScoutReport(x.p);
    });
    return picks.map(x => x.p.id);
}
function processScoutJobs(newISO) {
    const s = ensureScouting();
    const done = s.jobs.filter(j => j.doneISO <= newISO);
    if (!done.length) return;
    s.jobs = s.jobs.filter(j => j.doneISO > newISO);
    done.forEach(j => {
        if (j.type === 'player') {
            const p = GameState.players.find(x => x.id === j.pid);
            if (!p) return;
            setScoutLevel(p.id, 2);
            const rep = buildScoutReport(p);
            s.reports[p.id] = rep;
            addInbox('🔭', `Scout-Bericht: ${p.name}`, `${p.name} (${p.pos}, ${p.age} J., ${p.rating.toFixed(1)}, ${p.clubId === 'free' ? 'vereinslos' : getAnyClubName(p.clubId)})\n${rep.lines.join('\n')}\n➡️ ${rep.rec}`, 'transfer', newISO, { type: 'player', pid: p.id });
        } else {
            const ids = runScoutSearch(j);
            s.results.unshift({ id: j.id, date: newISO, crit: j.crit, ids });
            if (s.results.length > 12) s.results.length = 12;
            const ps = ids.map(id => GameState.players.find(x => x.id === id)).filter(Boolean);
            addInbox('🔭', `Suchauftrag erledigt: ${ps.length} Kandidaten`, `Suche: ${describeScoutCrit(j.crit)}\n${ps.length ? ps.map(p => `• ${p.name} (${p.pos}, ${p.age} J., ${p.rating.toFixed(1)}) – ${p.clubId === 'free' ? 'vereinslos' : getAnyClubName(p.clubId)}`).join('\n') : 'Leider niemand gefunden, der passt. Kriterien lockern?'}\nZu finden unter 👥 KADER → 🔭 SCOUTING.`, 'transfer', newISO);
        }
    });
}
const NLZ_LEVELS = [
    null,
    { label: 'Jugendabteilung', intake: 4, quality: 0.0, dev: 0.00, potBonus: 0.0, cost: 0, monthly: 15000, days: 0 },
    { label: 'Nachwuchsbereich', intake: 5, quality: 0.15, dev: 0.02, potBonus: 0.15, cost: 1500000, monthly: 35000, days: 90 },
    { label: 'Nachwuchsleistungszentrum', intake: 6, quality: 0.30, dev: 0.04, potBonus: 0.30, cost: 4000000, monthly: 70000, days: 120 },
    { label: 'NLZ Premium', intake: 7, quality: 0.45, dev: 0.06, potBonus: 0.45, cost: 9000000, monthly: 120000, days: 150 },
    { label: 'Elite-Akademie', intake: 8, quality: 0.60, dev: 0.08, potBonus: 0.60, cost: 18000000, monthly: 200000, days: 180 }
];
function ensureNlz() {
    if (!GameState.nlz || typeof GameState.nlz !== 'object' || GameState.nlz.clubId !== GameState.activeClubId) {
        const tier = acTier();
        GameState.nlz = { clubId: GameState.activeClubId, level: tier === 1 ? 3 : (tier === 2 ? 2 : 1), build: null, lastMonth: null };
    }
    return GameState.nlz;
}
function getNlzLevel() { return ensureNlz().level || 1; }
function getNlzInfo(l = getNlzLevel()) { return NLZ_LEVELS[Math.max(1, Math.min(5, l))]; }
function processNlz(oldISO, newISO) {
    const n = ensureNlz();
    if (n.build && n.build.doneISO <= newISO) {
        n.level = n.build.to;
        n.build = null;
        const info = getNlzInfo();
        addInbox('🌱', `NLZ fertig: ${info.label}`, `Dein Nachwuchsleistungszentrum hat jetzt Stufe ${n.level}. Jahrgang ab der nächsten Saison: ${info.intake} Talente, bessere Qualität und schnellere Entwicklung der Eigengewächse.`, 'youth', newISO);
        if (typeof addStory === 'function') addStory('🌱', `Neues NLZ: ${info.label}`, `Der Verein investiert in die Zukunft – das Nachwuchsleistungszentrum erreicht Stufe ${n.level}.`, { inbox: false });
        changeFanMood(3, 'Investition in den Nachwuchs');
    }
    // Laufende Kosten: monatlich
    acMonthsBetween(oldISO, newISO).forEach(m => {
        if (n.lastMonth === m) return;
        n.lastMonth = m;
        bookMoney('youth', -getNlzInfo().monthly);
    });
}
const AI_POS_CAP = { TW: 3, IV: 5, LV: 3, RV: 3, DM: 3, ZM: 4, OM: 3, LM: 3, RM: 3, LA: 3, RA: 3, ST: 4 };
function aiIsSurplus(squad, p) {
    const same = squad.filter(x => x.pos === p.pos).sort((a, b) => b.rating - a.rating);
    return same.length > (AI_POS_CAP[p.pos] || 4) && same.indexOf(p) >= (AI_POS_CAP[p.pos] || 4);
}
function ensureCredit() {
    if (!GameState.credit || typeof GameState.credit !== 'object') GameState.credit = { active: null, history: [] };
    if (!Array.isArray(GameState.credit.history)) GameState.credit.history = [];
    return GameState.credit;
}
function processCredit(oldISO, newISO) {
    const c = ensureCredit();
    const a = c.active;
    if (!a) return;
    acMonthsBetween(oldISO, newISO).forEach(m => {
        if (!c.active || m <= a.lastMonth) return;
        a.lastMonth = m;
        const interest = Math.round(a.remaining * a.rate / 12);
        const principal = Math.min(a.remaining, a.inst - interest);
        bookMoney('interest', -interest);
        bookMoney('credit', -principal);
        a.remaining = Math.max(0, a.remaining - principal);
        a.interestPaid += interest;
        a.paidMonths++;
        if (a.remaining <= 0 || a.paidMonths >= a.months) {
            if (a.remaining > 0) { bookMoney('credit', -a.remaining); a.remaining = 0; }
            c.history.unshift({ amount: a.amount, start: a.startISO, end: newISO, interest: a.interestPaid });
            c.active = null;
            addInbox('🏦', 'Kredit abbezahlt', `Die letzte Rate ist bezahlt. Zinsen insgesamt: ${formatMoneyShort(a.interestPaid)}.`, 'board', newISO);
        }
    });
}
function getSeasonNetTransferSpend() {
    const it = ensureFinanceLedger().items || {};
    return -((it.transfersOut || 0) + (it.agents || 0) + (it.transfersIn || 0));
}
function setBoardBudgetForSeason(force = false) {
    const club = GameState.clubs[GameState.activeClubId];
    if (!club) return null;
    if (!force && GameState.boardBudget && GameState.boardBudget.season === GameState.meta.season && GameState.boardBudget.clubId === club.id) return GameState.boardBudget;
    const bm = (GameState.board && typeof GameState.board.mood === 'number') ? GameState.board.mood : 60;
    const share = clampNum(0.35 + (bm - 50) / 400, 0.2, 0.5);
    const tier = acTier();
    const minT = tier === 1 ? 3000000 : (tier === 2 ? 600000 : 150000);
    const transfer = Math.round(Math.max(minT, Math.max(0, club.budget) * share) / 100000) * 100000;
    const payroll = getUserPayroll();
    const cap = Math.round(payroll * (club.budget > 0 ? 1.10 : 1.03) / 100000) * 100000;
    GameState.boardBudget = { season: GameState.meta.season, clubId: club.id, transfer, payrollCap: cap, warnedT: 0, warnedP: false };
    addInbox('📋', `Budgetvorgabe ${GameState.meta.season}`, `Das Präsidium gibt für die Saison vor:\n• Transferbudget (Einkäufe minus Verkäufe): ${formatMoneyShort(transfer)}\n• Gehaltsobergrenze Kader: ${formatMoneyShort(cap)}/Jahr (aktuell ${formatMoneyShort(payroll)})\nWer sich daran hält, gewinnt Vertrauen – Überschreitungen kosten Rückhalt. Verkäufe erhöhen den Spielraum.`, 'board');
    return GameState.boardBudget;
}
function getBoardBudgetStatus() {
    const b = GameState.boardBudget;
    if (!b || b.season !== GameState.meta.season) return null;
    const spent = getSeasonNetTransferSpend();
    const payroll = getUserPayroll();
    return { ...b, spent, left: b.transfer - spent, payroll, overT: spent > b.transfer, overP: payroll > b.payrollCap };
}
function processBoardBudget(newISO) {
    const s = getBoardBudgetStatus();
    if (!s) return;
    const b = GameState.boardBudget;
    if (s.spent > s.transfer && b.warnedT < 1) {
        b.warnedT = 1;
        changeBoardMood(-2, 'Transferbudget überschritten');
        addInbox('⚠️', 'Transferbudget überschritten', `Netto-Transferausgaben ${formatMoneyShort(s.spent)} – erlaubt waren ${formatMoneyShort(s.transfer)}. Das Präsidium ist verärgert. Verkäufe können das ausgleichen.`, 'board', newISO);
    } else if (s.spent > s.transfer * 1.3 + 500000 && b.warnedT < 2) {
        b.warnedT = 2;
        changeBoardMood(-4, 'Transferbudget deutlich überschritten');
        addInbox('🚨', 'Präsidium stellt dich zur Rede', `Mit ${formatMoneyShort(s.spent)} hast du das Transferbudget (${formatMoneyShort(s.transfer)}) um mehr als 30 % überzogen. So geht es nicht weiter!`, 'board', newISO);
    }
    if (s.overP && !b.warnedP) {
        b.warnedP = true;
        changeBoardMood(-2, 'Gehaltsobergrenze überschritten');
        addInbox('⚠️', 'Gehaltsobergrenze überschritten', `Die Kadergehälter (${formatMoneyShort(s.payroll)}/J.) liegen über der Vorgabe von ${formatMoneyShort(s.payrollCap)}. Abgänge oder Leihen schaffen Luft.`, 'board', newISO);
    } else if (!s.overP && b.warnedP) b.warnedP = false;
}
function processAcademyDaily(oldISO, newISO) {
    if (!GameState.activeClubId) return;
    processScoutJobs(newISO);
    processNlz(oldISO, newISO);
    advanceYouthLeague(newISO, oldISO);
    processCredit(oldISO, newISO);
    if (GameState.meta.phase === 'season' || GameState.meta.phase === 'winter') processBoardBudget(newISO);
}
const YOUTH_TEAM_MIN = 16;
const YOUTH_TEAM_MAX = 20;
const YOUTH_PLAN_LABELS = {
    team: 'Mannschaftstraining',
    minutes: 'Mehr Spielpraxis',
    firstTeam: 'Anschluss an die Profis'
};
function prepareYouthProspect(y) {
    y.pot = Math.max(y.rating, Number.isFinite(y.pot) ? y.pot : Math.min(9.4, y.rating + 0.6));
    if (!Object.hasOwn(YOUTH_PLAN_LABELS, y.plan)) y.plan = 'team';
    if (!Array.isArray(y.history)) y.history = [];
    if (!Number.isFinite(y.minutes)) y.minutes = 0;
    if (!Number.isFinite(y.apps)) y.apps = 0;
    if (!Number.isFinite(y.startRating)) y.startRating = y.rating;
    return y;
}
function ensureYouthLeague(today = GameState.meta.currentDate || getCurrentGameDate()) {
    const academy = GameState.youthAcademy;
    const uid = GameState.activeClubId;
    if (academy.league?.season === GameState.meta.season) return academy.league;
    const club = GameState.clubs[uid];
    const country = getLeagueCountry(club.leagueId);
    const tier = GameState.leagues[club.leagueId]?.tier || 1;
    const candidates = Object.values(GameState.clubs).filter(c => c.id !== uid);
    const proximity = c => (getLeagueCountry(c.leagueId) === country ? 0 : 10) +
        Math.abs((GameState.leagues[c.leagueId]?.tier || 1) - tier);
    candidates.sort((a, b) => proximity(a) - proximity(b) || a.id.localeCompare(b.id));
    const opponents = candidates.slice(0, 7);
    const teams = [club, ...opponents];
    const ratings = Object.fromEntries(opponents.map(c => [
        c.id, Math.max(4.0, Math.min(6.7, getClubTop11Strength(c.id) - 0.9))
    ]));
    const rotation = teams.map(c => c.id);
    if (rotation.length % 2) rotation.push(null);
    const rounds = [];
    for (let i = 0; i < rotation.length - 1; i++) {
        const games = [];
        for (let j = 0; j < rotation.length / 2; j++) {
            const a = rotation[j], b = rotation[rotation.length - 1 - j];
            if (a && b) games.push({ home: i % 2 ? b : a, away: i % 2 ? a : b });
        }
        rounds.push(games);
        rotation.splice(1, 0, rotation.pop());
    }
    const start = fromISODate(`${getCurrentSeasonEndYear() - 1}-08-15`);
    const matchdays = [...rounds, ...rounds.map(games => games.map(m => ({ home: m.away, away: m.home })))]
        .map((games, i) => ({ date: toISODate(addDaysDate(start, i * 14)), games }));
    academy.league = { season: GameState.meta.season, country, teams: teams.map(c => c.id), ratings, matchdays, played: 0, developmentFrom: today };
    return academy.league;
}
function getYouthMatchSelection(players) {
    const priority = y => y.rating - y.apps * 0.17 + (y.plan === 'minutes' ? 0.50 : 0);
    const ordered = [...players].sort((a, b) => priority(b) - priority(a) || a.id.localeCompare(b.id));
    const starters = [];
    const positions = [['TW', 1], ['DEF', 4], ['MID', 4], ['FWD', 2]];
    positions.forEach(([group, count]) => {
        starters.push(...ordered.filter(y => (POS_GROUP_OF[y.pos] || 'MID') === group).slice(0, count));
    });
    starters.push(...ordered.filter(y => !starters.includes(y)).slice(0, 11 - starters.length));
    const reserves = ordered.filter(y => !starters.includes(y));
    const bench = reserves.filter(y => y.pos !== 'TW').concat(reserves.filter(y => y.pos === 'TW')).slice(0, MAX_BENCH_SIZE);
    return { starters, bench };
}
function advanceYouthLeague(today, startDate = today) {
    const uid = GameState.activeClubId;
    if (!uid || !today) return;
    const league = ensureYouthLeague(startDate);
    const roster = GameState.youthAcademy.players;
    while (league.played < league.matchdays.length && league.matchdays[league.played].date <= today) {
        const round = league.matchdays[league.played];
        const userMatch = round.games.some(m => m.home === uid || m.away === uid);
        const { starters, bench } = getYouthMatchSelection(roster);
        const userRating = starters.reduce((sum, p) => sum + p.rating, 0) / Math.max(1, starters.length) -
            Math.max(0, 11 - starters.length) * 0.35 - (starters.some(y => y.pos === 'TW') ? 0 : 0.30);
        const seed = `${league.season}|${uid}|${round.date}`.split('').reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) | 0, 0);
        const rng = seededRng(seed >>> 0);
        const goals = (attack, defence, home) => {
            const chance = Math.max(0.06, Math.min(0.52, 0.19 + (attack - defence) * 0.083 + (home ? 0.035 : 0)));
            return Array.from({ length: 8 }, () => rng() < chance ? 1 : 0).reduce((a, b) => a + b, 0);
        };
        round.games.forEach(match => {
            const home = match.home === uid ? userRating : league.ratings[match.home];
            const away = match.away === uid ? userRating : league.ratings[match.away];
            match.hg = goals(home, away, true);
            match.ag = goals(away, home, false);
        });
        if (userMatch && round.date >= league.developmentFrom) {
            const quality = getStaffQuality('youth');
            const development = getNlzInfo().dev;
            const professionals = getClubPlayers();
            // Die Jugend-Simulation berechnet weiterhin höchstens vier Wechsel.
            const introduced = bench.filter(y => y.pos !== 'TW').slice(0, 4);
            const replaced = [...starters].reverse().filter(y => y.pos !== 'TW').slice(0, introduced.length);
            roster.forEach(y => {
                const minutes = introduced.includes(y) ? 25 : replaced.includes(y) ? 65 : starters.includes(y) ? 90 : 0;
                y.minutes += minutes;
                y.apps += Number(minutes > 0);
                const mentor = y.plan === 'firstTeam' && professionals.some(p => p.pos === y.pos && p.age >= 26);
                const growth = (0.008 + quality * 0.004 + development * 0.15 + minutes / 5000 + (mentor ? 0.007 : 0)) *
                    (y.age <= 17 ? 1.1 : 1);
                y.rating = Math.min(y.pot, Math.round((y.rating + growth) * 1000) / 1000);
            });
        }
        league.played++;
    }
}

// matchplan.js
const PRESSING_LEVELS = {
    low:  { label: 'Niedrig', short: 'TIEF', icon: '🧱', drain: 0.80, ballWin: 0.05, poss: -4, desc: 'Tief stehen, Räume eng machen – spart Kraft, weniger eigene Chancen' },
    mid:  { label: 'Mittel',  short: 'MITTE', icon: '⚖️', drain: 1.00, ballWin: 0.09, poss: 0, desc: 'Ausgewogen – Standard' },
    high: { label: 'Hoch',    short: 'HOCH', icon: '⚡', drain: 1.38, ballWin: 0.17, poss: 4, desc: 'Gegner früh stören: mehr Ballgewinne und Chancen – kostet viel Kraft, ab ca. 70. Minute riskant' }
};
function getPressing() {
    const p = GameState.tactics && GameState.tactics.pressing;
    return PRESSING_LEVELS[p] ? p : 'mid';
}
function onPitchUserIds() {
    const st = liveMatchState;
    const out = new Set([...(st.sentOffIds || []), ...(st.injuredIds || []), ...(st.subbedOutIds || [])]);
    return (GameState.tactics.lineup || []).filter(id => id && !out.has(id));
}
function getUserRelStamina() {
    const st = liveMatchState;
    const mp = st && st.mp;
    if (!mp) return 100;
    const ids = onPitchUserIds();
    if (!ids.length) return 100;
    return ids.reduce((s, id) => s + (100 - Math.max(0, (mp.start[id] ?? 100) - (mp.fit[id] ?? 100))), 0) / ids.length;
}
function getEventOpponent(ev) {
    try { return getEventOpponentId(ev); } catch (e) { return null; }
}

// captain.js
const CAPTAIN_TRAIT_SCORE = { leader: 3.0, pro: 1.4, loyal: 1.1, clutch: 0.4, normal: 0, fragile: -0.2, lazy: -1.6, hothead: -1.4, diva: -1.2 };
function ensureCaptain() {
    if (!GameState.captain || typeof GameState.captain !== 'object') {
        GameState.captain = { mode: 'team', captainId: null, viceId: null, vote: null, since: null, history: [] };
    }
    const c = GameState.captain;
    if (!Array.isArray(c.history)) c.history = [];
    const ids = new Set(getClubPlayers().map(p => p.id));
    // Kapitän oder Stellvertreter nicht mehr im Verein (Verkauf, Vertragsende, Leihe beendet)
    if (c.captainId && !ids.has(c.captainId)) captainLeft('captain');
    if (c.viceId && !ids.has(c.viceId)) c.viceId = null;
    if (!c.captainId && getClubPlayers().length >= 11) {
        // Neuer Spielstand oder Verein: Die Mannschaft wählt still einen Kapitän
        const res = runCaptainVote(true);
        c.captainId = res.ranking[0] ? res.ranking[0].id : null;
        c.viceId = res.ranking[1] ? res.ranking[1].id : null;
        c.vote = res;
        c.since = GameState.meta.season;
    }
    return c;
}
function getCaptain() {
    const c = ensureCaptain();
    return c.captainId ? GameState.players.find(p => p.id === c.captainId) || null : null;
}
function getArmbandId(lineup = GameState.tactics.lineup) {
    if (GameState.natCtx) return null;
    const c = GameState.captain || {};
    const on = new Set((lineup || []).filter(Boolean));
    if (c.captainId && on.has(c.captainId)) return c.captainId;
    if (c.viceId && on.has(c.viceId)) return c.viceId;
    const xi = getClubPlayers().filter(p => on.has(p.id));
    if (!xi.length) return null;
    return [...xi].sort((a, b) => captainCandidateScore(b) - captainCandidateScore(a))[0].id;
}
function captainCandidateScore(p) {
    let s = 0;
    s += CAPTAIN_TRAIT_SCORE[getPlayerTrait(p)] || 0;
    s += clampNum(((p.age || 25) - 21) * 0.22, -0.8, 2.4);                 // Erfahrung
    s += Math.min(2.0, (p.clubApps || 0) * 0.025);                         // Spiele für den Verein
    const since = parseInt(String(p.clubSince || '').slice(0, 4), 10);
    const nowY = parseInt(String(GameState.meta.season || '').slice(0, 4), 10);
    if (since && nowY) s += Math.min(1.6, Math.max(0, nowY - since) * 0.4); // Vereinszugehörigkeit
    s += Math.min(1.2, (p.seasonApps || 0) * 0.05);                         // Stammspieler
    s += (p.rating - 6.5) * 0.5;                                            // sportlicher Stellenwert
    s += ((p.motivation || 78) - 75) * 0.02;
    if (p.pos === 'TW') s -= 0.3;
    if (p.loanFrom) s -= 3;                                                 // Leihspieler werden selten Kapitän
    if (p.wantsOut) s -= 2;
    return s;
}
function runCaptainVote(silent = false) {
    const squad = getClubPlayers().filter(p => !p.loanFrom || getClubPlayers().length < 14);
    const base = new Map(squad.map(p => [p.id, captainCandidateScore(p)]));
    const votes = {};
    squad.forEach(voter => {
        let best = null, bestS = -Infinity;
        squad.forEach(c => {
            if (c.id === voter.id) return;
            let s = base.get(c.id) + gaussRandom() * (silent ? 0.6 : 0.9);
            if (c.pos && voter.pos && POS_GROUP_OF && POS_GROUP_OF[c.pos] === POS_GROUP_OF[voter.pos]) s += 0.35;   // Nebenleute kennen sich
            if (hasTrait(voter, 'diva') && hasTrait(c, 'leader')) s -= 0.6;
            if (s > bestS) { bestS = s; best = c.id; }
        });
        if (best) votes[best] = (votes[best] || 0) + 1;
    });
    const ranking = Object.keys(votes).map(id => ({ id, votes: votes[id], name: (squad.find(p => p.id === id) || {}).name || '?' }))
        .sort((a, b) => b.votes - a.votes || base.get(b.id) - base.get(a.id));
    return { season: GameState.meta.season, date: GameState.meta.currentDate || null, total: squad.length, ranking };
}
function setCaptain(pid, role = 'captain', opts = {}) {
    const c = ensureCaptain();
    const squad = getClubPlayers();
    const p = squad.find(x => x.id === pid);
    if (!p) return false;
    const voteWinner = c.vote && c.vote.ranking && c.vote.ranking[0] ? c.vote.ranking[0].id : null;
    const lines = [];
    if (role === 'vice') {
        if (pid === c.captainId) return false;
        c.viceId = pid;
        adjustPlayerMotivation(p, 3);
        addInbox('🎗️', `Neuer Vize-Kapitän: ${p.name}`, `${p.name} ist ab sofort Stellvertreter von ${(getCaptain() || {}).name || 'unserem Kapitän'}. (+3 % Motivation)`, 'squad');
        saveGame();
        return true;
    }
    const old = getCaptain();
    if (old && old.id === pid) return false;
    if (old) {
        // Absetzen eines Kapitäns: Enttäuschung, Diven und Führungsspieler trifft es besonders
        const hit = opts.fromVote ? -3 : (hasTrait(old, 'diva') ? -12 : (hasTrait(old, 'leader') ? -9 : -7));
        adjustPlayerMotivation(old, hit);
        lines.push(`${old.name} gibt die Binde ab (${hit} % Motivation).`);
        if (!opts.fromVote && hasTrait(old, 'leader')) getClubPlayers().forEach(x => { if (x.id !== old.id) adjustPlayerMotivation(x, -1); });
        c.history.unshift({ id: old.id, name: old.name, until: GameState.meta.season });
        if (c.history.length > 10) c.history.length = 10;
    }
    if (c.viceId === pid) c.viceId = old ? old.id : null;
    c.captainId = pid;
    c.since = GameState.meta.season;
    adjustPlayerMotivation(p, 6);
    lines.push(`${p.name} ist neuer Kapitän (+6 % Motivation).`);
    // Eigene Wahl gegen das Votum der Mannschaft
    if (!opts.fromVote && voteWinner && voteWinner !== pid && c.vote && c.vote.season === GameState.meta.season) {
        const w = squad.find(x => x.id === voteWinner);
        squad.forEach(x => adjustPlayerMotivation(x, -2));
        if (w) adjustPlayerMotivation(w, -5);
        c.overrode = { capName: p.name, winnerName: w ? w.name : 'einen anderen Spieler', tick: GameState.meta.tick || 0, asked: false };
        lines.push(`Die Mannschaft hatte ${w ? w.name : 'einen anderen Spieler'} gewählt – dein Alleingang kostet Stimmung (−2 % für alle${w ? `, ${w.name} −5 %` : ''}).`);
    } else if (opts.fromVote) {
        squad.forEach(x => adjustPlayerMotivation(x, 1));
        lines.push('Die Mannschaft freut sich, dass ihr Votum zählt (+1 % für alle).');
    }
    c.mode = opts.fromVote ? 'team' : 'own';
    addInbox('©️', `Neuer Kapitän: ${p.name}`, lines.join('\n'), 'squad');
    saveGame();
    return true;
}
function captainLeft() {
    const c = GameState.captain;
    if (!c) return;
    const goneName = (GameState.players.find(p => p.id === c.captainId) || {}).name || 'Der Kapitän';
    c.history.unshift({ id: c.captainId, name: goneName, until: GameState.meta.season });
    if (c.history.length > 10) c.history.length = 10;
    const ids = new Set(getClubPlayers().map(p => p.id));
    if (c.viceId && ids.has(c.viceId) && c.mode === 'own') {
        c.captainId = c.viceId;
        c.viceId = null;
        const p = GameState.players.find(x => x.id === c.captainId);
        if (p) adjustPlayerMotivation(p, 5);
        addInbox('©️', `${p ? p.name : 'Der Vize'} übernimmt die Binde`, `${goneName} hat den Verein verlassen. Vize-Kapitän ${p ? p.name : ''} ist jetzt Kapitän. Bestimme unter 📋 TAKTIK einen neuen Stellvertreter.`, 'squad');
    } else if (getClubPlayers().length >= 11) {
        const res = runCaptainVote(false);
        c.vote = res;
        c.captainId = res.ranking[0] ? res.ranking[0].id : null;
        c.viceId = res.ranking[1] ? res.ranking[1].id : null;
        c.since = GameState.meta.season;
        addInbox('🗳️', 'Mannschaft wählt neuen Kapitän', `${goneName} hat den Verein verlassen. Die Mannschaft hat abgestimmt:\n${res.ranking.slice(0, 4).map((r, i) => `${i + 1}. ${r.name} – ${r.votes} ${r.votes === 1 ? 'Stimme' : 'Stimmen'}`).join('\n')}\nNeuer Kapitän: ${res.ranking[0] ? res.ranking[0].name : '–'}.`, 'squad');
    } else {
        c.captainId = null;
    }
}
function getCaptainStrengthBonus() {
    if (GameState.natCtx) return 0;
    const id = getArmbandId();
    if (!id) return 0;
    const c = GameState.captain || {};
    const p = GameState.players.find(x => x.id === id);
    if (!p) return 0;
    let b = id === c.captainId ? 0.03 : (id === c.viceId ? 0.02 : 0.01);
    if (hasTrait(p, 'leader')) b += 0.03;
    if (hasTrait(p, 'diva') || hasTrait(p, 'hothead')) b -= 0.015;
    return b;
}

// tactics.js
let CLUB_PLAYER_INDEX = null;
function buildClubIndex() {
    const m = new Map();
    for (const p of GameState.players) {
        let arr = m.get(p.clubId);
        if (!arr) { arr = []; m.set(p.clubId, arr); }
        arr.push(p);
    }
    return { map: m, src: GameState.players, len: GameState.players.length };
}
function getClubPlayers(clubId = GameState.activeClubId) {
    const ix = CLUB_PLAYER_INDEX;
    if (ix) {
        if (ix.src !== GameState.players || ix.len !== GameState.players.length) CLUB_PLAYER_INDEX = buildClubIndex();
        return CLUB_PLAYER_INDEX.map.get(clubId) || [];
    }
    return GameState.players.filter(p => p.clubId === clubId);
}
function clubIndexMove(p, fromId, toId) {
    const ix = CLUB_PLAYER_INDEX;
    if (!ix || !p || fromId === toId) return;
    const from = ix.map.get(fromId);
    if (from) ix.map.set(fromId, from.filter(x => x !== p));
    const to = ix.map.get(toId) || [];
    if (!to.includes(p)) ix.map.set(toId, [...to, p]);
}
function appendIndexedPlayer(player) {
    const index = CLUB_PLAYER_INDEX;
    const valid = index?.src === GameState.players && index.len === GameState.players.length;
    GameState.players.push(player);
    if (!valid) return;
    index.len++;
    const squad = index.map.get(player.clubId) || [];
    index.map.set(player.clubId, [...squad, player]);
}
function withClubIndex(fn) {
    if (CLUB_PLAYER_INDEX) return fn();
    CLUB_PLAYER_INDEX = buildClubIndex();
    try {
        return fn();
    } finally {
        CLUB_PLAYER_INDEX = null;
    }
}
const NAME_PARTICLES = ['de', 'der', 'den', 'van', 'von', 'ter', 'ten', 'da', 'das', 'do', 'dos', 'di', 'del', 'della', 'le', 'la', 'du', 'mac', 'el', 'al', 'ben', 'bin', 'st.', 'dal', 'van der', 'van de'];
function getShortName(fullName) {
    if (!fullName) return "-";
    const parts = String(fullName).trim().split(/\s+/);
    if (parts.length === 1) return parts[0];
    if (parts.length === 2 && parts[1].includes('-') && parts[0].length <= 4) return parts[0];   // Son Heung-min
    let i = parts.length - 1;
    while (i > 1 && NAME_PARTICLES.includes(parts[i - 1].toLowerCase())) i--;
    return parts.slice(i).join(' ');
}
function roleFromCoord(c, idx) {
    if (idx === 0) return 'TW';
    const x = c.x, y = c.y;
    if (y >= 63) return x < 28 ? 'LV' : (x > 72 ? 'RV' : 'IV');
    if (y >= 50) return x < 22 ? 'LM' : (x > 78 ? 'RM' : 'DM');
    if (y >= 36) return x < 25 ? 'LM' : (x > 75 ? 'RM' : 'ZM');
    if (y >= 24) return x < 25 ? 'LA' : (x > 75 ? 'RA' : 'OM');
    return x < 28 ? 'LA' : (x > 72 ? 'RA' : 'ST');
}
function hasCustomFormation() {
    return Array.isArray(GameState.tactics.customCoords) && GameState.tactics.customCoords.length === 11;
}
function isValidFormation(f) {
    return f === 'custom' ? hasCustomFormation() : Boolean(FORMATIONS[f]);
}
function getFormationCoords(f = GameState.tactics.formation) {
    if (f === 'custom' && hasCustomFormation()) return GameState.tactics.customCoords;
    return FORMATION_COORDS[f] || FORMATION_COORDS["4-4-2"];
}
function getFormationSlots(f = GameState.tactics.formation) {
    if (f === 'custom' && hasCustomFormation()) return GameState.tactics.customCoords.map((c, i) => roleFromCoord(c, i));
    return FORMATIONS[f] || FORMATIONS["4-4-2"];
}
function beginCustomFormation() {
    if (GameState.tactics.formation !== 'custom') {
        GameState.tactics.lastStandardFormation = GameState.tactics.formation;
        GameState.tactics.customCoords = getFormationCoords(GameState.tactics.formation).map(c => ({ x: c.x, y: c.y }));
        GameState.tactics.formation = 'custom';
    }
}
function resetToStandardFormation() {
    GameState.tactics.formation = GameState.tactics.lastStandardFormation || '4-4-2';
}
function isPlayerSuspended(player) {
    return Boolean(player && (player.suspendedMatches || 0) > 0);
}
function isPlayerInjured(player) {
    return Boolean(player && (player.injuredMatches || 0) > 0);
}
function isPlayerUnavailable(player) {
    return isPlayerSuspended(player) || isPlayerInjured(player);
}
function getUnavailableLabel(player) {
    if (isPlayerSuspended(player)) {
        const n = player.suspendedMatches;
        return `🟥 gesperrt (${n} ${n === 1 ? 'Spiel' : 'Spiele'}, ${player.suspensionReason || 'Rote Karte'})`;
    }
    if (isPlayerInjured(player)) {
        const n = player.injuredMatches;
        return `🚑 verletzt (${player.injuryReason || 'Verletzung'}, ca. ${n} ${n === 1 ? 'Spiel' : 'Spiele'})`;
    }
    return "";
}
const MIN_PLAYERS_ON_PITCH = 7;
function getLineupStatus() {
    const squad = getClubPlayers();
    const avail = squad.filter(p => !isPlayerUnavailable(p) && !isPlayerInjured(p)).length;
    const onPitch = (GameState.tactics.lineup || []).filter(Boolean).length;
    const required = Math.max(MIN_PLAYERS_ON_PITCH, Math.min(11, avail));
    const tooFew = avail < MIN_PLAYERS_ON_PITCH;
    return {
        onPitch, required, avail, tooFew,
        ok: !tooFew && onPitch >= required,
        reason: tooFew
            ? `Nur ${avail} einsatzfähige Spieler – mindestens ${MIN_PLAYERS_ON_PITCH} sind nötig. Verpflichte vereinslose Spieler (jederzeit möglich) oder hole Talente aus der Jugend.`
            : (onPitch < required ? `Nur ${onPitch}/${required} Spieler in der Startelf.` : '')
    };
}
function ensureValidSquadAssignment() {
    const squad = getClubPlayers();
    const squadMap = new Map(squad.map(p => [p.id, p]));

    if (!Array.isArray(GameState.tactics.lineup) || GameState.tactics.lineup.length !== 11) {
        GameState.tactics.lineup = new Array(11).fill(null);
    }
    const oldBench = Array.isArray(GameState.tactics.bench) ? GameState.tactics.bench : [];
    GameState.tactics.bench = Array.from({ length: MAX_BENCH_SIZE }, (_, i) => oldBench[i] || null);

    const seen = new Set();
    GameState.tactics.lineup = GameState.tactics.lineup.map(id => {
        const p = id ? squadMap.get(id) : null;
        if (p && !isPlayerUnavailable(p) && !seen.has(id)) {
            seen.add(id);
            return id;
        }
        return null;
    });

    GameState.tactics.bench = GameState.tactics.bench.map(id => {
        const p = id ? squadMap.get(id) : null;
        if (p && !isPlayerUnavailable(p) && !seen.has(id)) {
            seen.add(id);
            return id;
        }
        return null;
    });

    if (GameState.tactics.lineup.filter(Boolean).length === 0 && !GameState.tactics.bench.some(Boolean) && squad.some(p => !isPlayerUnavailable(p))) {
        autoPickBestLineup(false);
    }
}
function autoPickBestLineup(notify = true) {
    const squad = [...getClubPlayers()]
        .filter(p => !isPlayerUnavailable(p))
        .sort((a, b) => (b.rating - fitnessPenalty(b)) - (a.rating - fitnessPenalty(a)));
    const slots = getFormationSlots();
    // v1.27: Positionsgerechte Aufstellung – jeder Platz bekommt den Spieler mit der höchsten Stärke AUF DIESER POSITION
    // (Hauptposition voll, Nebenposition −0,3, verwandte −10 %, fremde −25 %). Knappe Positionen werden zuerst besetzt.
    const prep = prepLineupSquad(squad, p => p.rating - fitnessPenalty(p) + getTrainingAttrBonus(p));
    const assigned = assignFormationXI(prep, slots);
    const usedIds = new Set();
    const newLineup = assigned.map(x => { if (x.p) { usedIds.add(x.p.id); return x.p.id; } return null; });
    const newBench = new Array(MAX_BENCH_SIZE).fill(null);
    const remaining = squad.filter(p => !usedIds.has(p.id));
    let benchIdx = 0;

    const backupGk = remaining.find(p => p.pos === "TW");
    if (backupGk && benchIdx < MAX_BENCH_SIZE) {
        newBench[benchIdx++] = backupGk.id;
        usedIds.add(backupGk.id);
    }

    for (const p of remaining) {
        if (benchIdx >= MAX_BENCH_SIZE) break;
        if (!usedIds.has(p.id)) {
            newBench[benchIdx++] = p.id;
            usedIds.add(p.id);
        }
    }

    GameState.tactics.lineup = newLineup;
    GameState.tactics.bench = newBench;
    UI.selectedSwapSource = null;
    saveGame();
    if (notify) setStatus(`Beste Elf und Ersatzbank (${MAX_BENCH_SIZE} Plätze) aufgestellt!`);
}
function performPlayerSwap(src, tgt) {
    if (!src || !tgt) return;
    if ([src, tgt].some(slot => slot.zone === 'bench' &&
        (!Number.isInteger(slot.index) || slot.index < 0 || slot.index >= MAX_BENCH_SIZE))) return;

    if (src.zone === tgt.zone && src.index === tgt.index && src.playerId === tgt.playerId) {
        UI.selectedSwapSource = null;
        return;
    }

    if (src.zone === 'stands' && tgt.zone === 'stands') {
        UI.selectedSwapSource = tgt;
        return;
    }

    const squadAll = getClubPlayers();
    const srcPlayerObj = src.playerId ? squadAll.find(p => p.id === src.playerId) : null;
    const tgtPlayerObj = tgt.playerId ? squadAll.find(p => p.id === tgt.playerId) : null;
    if ((srcPlayerObj && isPlayerUnavailable(srcPlayerObj) && tgt.zone !== 'stands') ||
        (tgtPlayerObj && isPlayerUnavailable(tgtPlayerObj) && src.zone !== 'stands')) {
        const banP = isPlayerUnavailable(srcPlayerObj) ? srcPlayerObj : tgtPlayerObj;
        UI.selectedSwapSource = null;
        alert(`${banP.name} ist ${getUnavailableLabel(banP)} und darf nicht in den Spieltagskader!`);
        return;
    }

    const lineup = GameState.tactics.lineup;
    const bench = GameState.tactics.bench;

    if (src.zone === 'pitch' && tgt.zone === 'pitch') {
        const tmp = lineup[src.index];
        lineup[src.index] = lineup[tgt.index];
        lineup[tgt.index] = tmp;

        if (liveMatchState && Array.isArray(liveMatchState.lockedRedSlots)) {
            const srcWasRed = liveMatchState.lockedRedSlots.includes(src.index);
            const tgtWasRed = liveMatchState.lockedRedSlots.includes(tgt.index);
            if (srcWasRed !== tgtWasRed) {
                liveMatchState.lockedRedSlots = liveMatchState.lockedRedSlots.filter(i => i !== src.index && i !== tgt.index);
                liveMatchState.lockedRedSlots.push(srcWasRed ? tgt.index : src.index);
            }
        }
    } else if (src.zone === 'pitch' && tgt.zone === 'bench') {
        const tmp = lineup[src.index];
        lineup[src.index] = bench[tgt.index];
        bench[tgt.index] = tmp;
    } else if (src.zone === 'bench' && tgt.zone === 'pitch') {
        const tmp = bench[src.index];
        bench[src.index] = lineup[tgt.index];
        lineup[tgt.index] = tmp;
    } else if (src.zone === 'bench' && tgt.zone === 'bench') {
        const tmp = bench[src.index];
        bench[src.index] = bench[tgt.index];
        bench[tgt.index] = tmp;
    } else if (src.zone === 'stands' && tgt.zone === 'pitch') {
        lineup[tgt.index] = src.playerId;
    } else if (src.zone === 'pitch' && tgt.zone === 'stands') {
        lineup[src.index] = tgt.playerId;
    } else if (src.zone === 'stands' && tgt.zone === 'bench') {
        bench[tgt.index] = src.playerId;
    } else if (src.zone === 'bench' && tgt.zone === 'stands') {
        bench[src.index] = tgt.playerId;
    }

    ensureValidSquadAssignment();
    UI.selectedSwapSource = null;
    saveGame();
    setStatus("Spielerwechsel durchgeführt!");
}
function calculateSlotEffectiveRating(player, slotPos) {
    if (!player) return 0;
    const r = player.rating - fitnessPenalty(player) + getTrainingAttrBonus(player) + getSkillSlotBonus(player, slotPos);   // müde Spieler sind schwächer, Trainingsstand & Fähigkeiten zählen mit
    // v1.27: gleicher Positionsabzug für alle Teams (siehe skills.js)
    return applyPositionPenalty(r, player, slotPos);
}
function calculateTeamStrength() {
    const squad = getClubPlayers();
    const slots = getFormationSlots();
    let total = 0;
    let count = 0;

    slots.forEach((slotPos, idx) => {
        const pid = GameState.tactics.lineup[idx];
        const player = squad.find(p => p.id === pid);
        if (player) {
            total += calculateSlotEffectiveRating(player, slotPos);
            count++;
        }
    });

    if (count === 0) return "0.0";
    let avg = total / 11;

    if (GameState.tactics.aggression === "hard") avg *= 1.03;
    if (GameState.tactics.aggression === "soft") avg *= 0.97;

    return Math.min(10.0, avg).toFixed(1);
}

// menu.js
function buildActionItems() {
    const items = [];
    const club = GameState.clubs[GameState.activeClubId];
    if (!club) return items;
    const phase = GameState.meta.phase;
    const seasonEnd = getCurrentSeasonEndYear();
    const squad = getClubPlayers();
    if (natLiveHasPending()) items.push({ sev: 3, icon: '🌍', text: `Länderspiel wartet: <strong>${natLivePendingLabel()}</strong> – Aufstellung festlegen`, act: 'natlive' });
    if (phase === 'season' && isSeasonComplete() && !getNextUserEvent()) items.push({ sev: 3, icon: '🏆', text: '<strong>Saison beendet</strong> – jetzt abschließen', act: 'finishseason' });
    const ls = getLineupStatus();
    if (phase === 'season' && !ls.ok) items.push({ sev: 3, icon: '📋', text: `Startelf unvollständig (<strong>${ls.onPitch}/${ls.required}</strong>)`, goto: 'tactics' });
    const offers = (GameState.transferOffers || []).filter(o => o.status === 'open');
    if (offers.length) items.push({ sev: 2, icon: '💰', text: `<strong>${offers.length}</strong> Angebot${offers.length > 1 ? 'e' : ''} für deine Spieler offen`, goto: 'inbox', filter: 'important' });
    if (GameState.intl && GameState.intl.offers && GameState.intl.offers.length) items.push({ sev: 2, icon: '📨', text: `Angebot als <strong>Nationaltrainer</strong>`, goto: 'intl' });
    const expiring = squad.filter(p => (p.contractUntil || seasonEnd) <= seasonEnd && !p.loanFrom && !p.pendingMove).length;
    if (expiring) items.push({ sev: phase === 'season' && GameState.meta.matchday > getFirstHalfLastMatchday(club.leagueId) ? 2 : 1, icon: '✍️', text: `<strong>${expiring}</strong> Vertr${expiring > 1 ? 'äge laufen' : 'ag läuft'} zum Saisonende aus`, goto: 'contracts', cfilter: 'EXPIRING' });
    const openSp = ['main', 'boards', 'kit'].filter(k => !GameState.sponsors[k]).length;
    if (openSp) items.push({ sev: phase === 'preseason' ? 2 : 1, icon: '💼', text: `<strong>${openSp}</strong> ${openSp > 1 ? 'Sponsorplätze' : 'Sponsorplatz'} frei`, goto: 'sponsors' });
    if (!GameState.staff || !GameState.staff.co) items.push({ sev: 1, icon: '🧑‍🏫', text: 'Kein <strong>Co-Trainer</strong> – Training wirkt schwächer', goto: 'contracts', sub: 'staff' });
    if (squad.length < 18) items.push({ sev: 2, icon: '👥', text: `Kader zu klein (<strong>${squad.length}</strong> Spieler)`, goto: 'squadmarket' });
    const today = GameState.meta.currentDate || getCurrentGameDate();
    const soon = ensureAgenda().filter(a => !a.done && a.iso >= today && a.iso <= toISODate(addDaysDate(fromISODate(today), 3)));
    if (soon.length) items.push({ sev: 0, icon: '📅', text: `${soon.length === 1 ? 'Termin' : soon.length + ' Termine'}: ${soon.slice(0, 2).map(a => `${formatGameDate(a.iso)} ${escHtml(a.title)}`).join(' • ')}`, goto: 'calendar' });
    if (typeof getFanMood === 'function' && getFanMood() < 45) items.push({ sev: 1, icon: '📣', text: `Fan-Stimmung niedrig (<strong>${Math.round(getFanMood())}%</strong>) – Fan-Termin planen`, act: 'agenda', group: 'fans' });
    const unreadImp = (GameState.inbox || []).filter(m => !m.read && isInboxImportant(m) && !(m.action && m.action.type === 'transferOffer')).length;
    if (unreadImp) items.push({ sev: 1, icon: '⭐', text: `<strong>${unreadImp}</strong> wichtige Nachricht${unreadImp > 1 ? 'en' : ''} ungelesen`, goto: 'inbox', filter: 'important' });
    if (needsBackupReminder()) items.push({ sev: 0, icon: '💾', text: `Backup fällig (seit ${GameState.meta.roundsSinceBackup} Spielen)`, act: 'backup' });
    return items.sort((a, b) => b.sev - a.sev);
}
function getUpcomingOverview(days = 21, max = 5) {
    const today = GameState.meta.currentDate || getCurrentGameDate();
    const end = toISODate(addDaysDate(fromISODate(today), days));
    const list = [];
    const matches = getUserMatchDates(today, end);
    Object.keys(matches).forEach(iso => list.push({ iso, icon: matches[iso].icon, text: matches[iso].text }));
    ensureAgenda().filter(a => !a.done && a.iso >= today && a.iso <= end).forEach(a => list.push({ iso: a.iso, icon: (AGENDA_TYPES[a.type] || {}).icon || '📅', text: a.title }));
    getAllActiveCamps().filter(c => c.status !== 'done' && c.status !== 'cancelled' && c.startISO <= end && c.endISO >= today)
        .forEach(c => list.push({ iso: c.startISO < today ? today : c.startISO, icon: c.icon || '🏔️', text: `Trainingslager bis ${formatGameDate(c.endISO)}` }));
    const ph = GameState.meta.phase;
    if (ph === 'preseason' || ph === 'winter') {
        const brk = getActiveBreak();
        (brk.data.weeks || []).forEach(w => {
            if (!w.booking || w.completed || w.booking.played) return;
            const iso = toISODate(addDaysDate(fromISODate(getBreakWeekStartISO(brk, w.week)), w.booking.dow || 3));
            if (iso >= today && iso <= end) list.push({ iso, icon: w.booking.icon || '📅', text: w.booking.title });
        });
    }
    const iw = GameState.intl && Array.isArray(GameState.intl.windows) ? GameState.intl.windows.find(w => w.d && w.d[0] >= today && w.d[0] <= end) : null;
    if (iw) list.push({ iso: iw.d[0], icon: '🌍', text: 'Länderspielpause beginnt' });
    return list.sort((a, b) => a.iso.localeCompare(b.iso)).slice(0, max);
}

// setup.js
const COUNTRY_NAMES = {
    "DE": "🇩🇪 Deutschland",
    "EN": "🏴󠁧󠁢󠁥󠁮󠁧󠁿 England",
    "ES": "🇪🇸 Spanien",
    "IT": "🇮🇹 Italien",
    "FR": "🇫🇷 Frankreich",
    "AT": "🇦🇹 Österreich",
    "CH": "🇨🇭 Schweiz",
    "PT": "🇵🇹 Portugal",
    "NL": "🇳🇱 Niederlande",
    "BE": "🇧🇪 Belgien",
    "TR": "🇹🇷 Türkei",
    "GR": "🇬🇷 Griechenland",
    "NO": "🇳🇴 Norwegen",
    "CZ": "🇨🇿 Tschechien",
    "SK": "🇸🇰 Slowakei",
    "UA": "🇺🇦 Ukraine",
    "RU": "🇷🇺 Russland"
};

// Integration boundary. Only projections and commands leave this module.
const initialState = JSON.stringify(GameState);
let sessionSlot=null, activating=false, boot;
function initialize(){
    return boot ??= Promise.all([storeInit(),PackageStore.init()]).then(()=>{
        window.addEventListener('pagehide',flushPendingSaveOnHide);
        document.addEventListener('visibilitychange',()=>{
            if(document.hidden) flushPendingSaveOnHide();
        });
    });
}
function checked(ok){
    if(!ok) throw Error('Speichern fehlgeschlagen. Bitte freien Speicher prüfen.');
}
async function flush(){
    if(saveInFlight) await saveInFlight.promise;
    if(hasPendingSave()) checked(await saveGameNow());
    await storeFlush();
}
// Commit the slot and the active pointer together only after successful world initialization.
async function activate(id, draft){
    if(activating) throw Error('Ladevorgang läuft.');
    await flush();
    const previous=GameState;
    activating=true;
    try{
        let text;
        if(draft){
            GameState=JSON.parse(initialState);
            const {db,key,manager,countries,country,club}=draft;
            useCareerDatabase(deepCopy(db),key);
            Object.assign(GameState.meta,{managerName:manager,playableCountries:countries,selectedCountry:country});
            resetCareerFields(club);
            text=encodeSaveState(GameState);
        }else text=storeGet(slotKey(id));
        GameState=JSON.parse(initialState);
        generatedPlayerCounter=0;
        REV_CALIB_RAW=false;
        natIndexCache=natVirtualStarKey=natSuperMap=starPosCache=CLUB_PLAYER_INDEX=aiStrCacheTick=null;
        natDutyCache.clear();aiStrCache.clear();aiFormationPick.clear();
        if(loadGame(text)===false) throw Error('Spielstand konnte nicht geladen werden.');
        initGameWorld();
        const snapshot=dashboard();
        checked(await saveSlotAtomic(id,serializeGameState(),GameState,{activate:true}));
        sessionSlot=id;
        return snapshot;
    } catch(error){ GameState=previous; throw error; }
    finally {activating=false;}
}
function databases(){
    const choices=[{name:'Fiktive Fußballwelt',key:FICTIONAL_DB_ID,build:buildFictionalDatabase}];
    for(const p of PackageStore.all()) if(p.manifest.packageType==='database')
        choices.push({name:p.manifest.name,key:p.manifest.packageId,build:()=>p.data});
    const old=loadDatabaseSnapshot();
    if(old?.players?.length) choices.push({name:'Bisherige lokale Datenbank',key:'legacy-2026-27',build:()=>old});
    return choices;
}
function prepare(index){
    const {key,build}=databases()[index], db=build();
    const leagues=Object.values(db.leagues), clubs=Object.values(db.clubs);
    const countries=[...new Set(leagues.map(l=>l.country||'DE'))].sort((a,b)=>(TOP_COUNTRIES.indexOf(a)+1||99)-(TOP_COUNTRIES.indexOf(b)+1||99)||a.localeCompare(b));
    const ratings=new Map();
    for(const p of db.players){
        const r=ratings.get(p.clubId)||[0,0];r[0]+=p.rating;r[1]++;ratings.set(p.clubId,r);
    }
    return {
        countries:countries.map(id=>({id,label:COUNTRY_LABELS[id]||COUNTRY_NAMES[id]||id,top:TOP_COUNTRIES.includes(id)})),
        leagues:country=>leagues.filter(l=>(l.country||'DE')===country).sort((a,b)=>a.tier-b.tier).map(l=>({
            name:l.name,clubs:clubs.filter(c=>c.leagueId===l.id).map(c=>{
                const r=ratings.get(c.id);
                return {name:c.name,id:c.id,crest:clubCrestSource(c),budget:formatMoneyShort(c.budget),rating:r?(r[0]/r[1]).toFixed(1):'–'};
            })
        })),
        create(manager,allowed,country,club){
            manager=manager.replace(/[<>"'`&]/g,'').trim().slice(0,24);
            if(!manager||!allowed.includes(country)||!this.leagues(country).some(l=>l.clubs.some(c=>c.id===club)))throw Error('Bitte Manager und Verein prüfen.');
            return activate(createSlotId(),{db,key,manager,countries:allowed.length===countries.length?null:allowed,country,club});
        }
    };
}
function nextMatch(club){
    const g=GameState, id=club.id, fixtures=getUpcomingUserFixtures(1);
    if(['winter','preseason'].includes(g.meta.phase)){
        const br=getActiveBreak();
        for(const w of br.data.weeks){
            const b=w.booking;
            if(!w.completed&&b?.category==='friendly'&&!b.played)
                fixtures.push({date:getBreakFriendlyDateISO(br,w.week,b),opp:b.oppName,oppId:b.oppClubId,label:'Testspiel',isHome:true});
        }
    }
    const f=fixtures.sort((a,b)=>a.date.localeCompare(b.date))[0];
    if(!f)return null;
    const league=/^ST (\d+)$/.exec(f.label);
    const match=league?g.schedule[club.leagueId].matchdays.find(m=>m.matchday===+league[1])?.matches.find(m=>m.homeId===id||m.awayId===id):
        f.label.startsWith('Nachholspiel')?g.catchUps.find(x=>x.date===f.date&&(x.homeId===id||x.awayId===id)):
        getUserCupCalendarEntries().find(x=>x.date===f.date&&x.opp===f.opp)?.match;
    const other=g.clubs[f.oppId??(match?.homeId===id?match.awayId:match?.homeId)];
    return {...f,label:league?g.leagues[club.leagueId].name+' · '+league[1]+'. Spieltag':f.label,
        date:formatGameDate(f.date,true),time:match?.kickoffTime,crest:other?clubCrestSource(other):null};
}
function dashboard(){
    const g=GameState,c=g.clubs[g.activeClubId],cap=Number(c.stadium.capacity);
    const standings=computeLeagueStandings(c.leagueId),rank=standings.findIndex(r=>r.clubId===c.id);
    const first=Math.max(0,Math.min(rank-2,standings.length-5));
    return {
        name:c.name,manager:g.meta.managerName,league:g.leagues[c.leagueId].name,season:g.meta.season,
        day:g.meta.matchday,total:getLeagueTotalMatchdays(c.leagueId),date:formatGameDate(g.meta.currentDate,true),
        crest:clubCrestSource(c),count:getClubPlayers().length,budget:formatMoneyShort(c.budget),
        stadium:{name:getStadiumDisplayName(c),capacity:cap,rings:cap<12000?1:cap<30000?2:cap<60000?3:4,
            sides:cap<6000?1:cap<15000?2:4,image:PackageStore.image('stadiums',c.id)},
        next:nextMatch(c),rank:rank-first,table:standings.slice(first,first+5).map((r,i)=>[first+i+1,r.name,r.played,r.gf+':'+r.ga,r.points,clubCrestSource(g.clubs[r.clubId])]),
        tasks:buildActionItems().map(t=>({text:t.text.replace(/<\/?strong>/g,''),target:t.goto||t.act})),
        unread:getUnreadInboxCount(),messages:g.inbox.map(m=>({title:m.title,text:m.text,date:m.date,read:m.read,action:m.action?.type})),
        events:getUpcomingOverview().map(e=>({date:formatGameDate(e.iso,true),text:e.text}))
    };
}
export const core={
    initialize,prepare,databases:()=>databases().map(d=>d.name),
    get current(){return sessionSlot},last:getActiveSlotId,slots:getSlotIndex,
    open:id=>activate(id),save:async()=>{if(sessionSlot)checked(await saveGameNow())},
    async remove(id){await flush();checked(await deleteSlot(id));if(id===sessionSlot){sessionSlot=null;GameState=JSON.parse(initialState)}},
    async export(id){await flush();return exportSlotBackup(id)},
    async import(file){await flush();return importSlotBackup(await file.text())},
    packages:()=>PackageStore.all().map(p=>({name:p.manifest.name,key:p.key,version:p.manifest.version})),
    install:(file,type)=>PackageStore.install(file,type),removePackage:key=>PackageStore.remove(key),
    download(key){const p=PackageStore.get(key);PackageStore.download(new Blob([p.archive],{type:'application/zip'}),p.archiveName)},
    profile:getSettings, categories:PACKAGE_AUDIO_CATEGORIES, audio:PackageAudio.settings,
    async preference(key,val){
        const settings=getSettings();settings[key]=val;
        checked(await storeSet(SETTINGS_KEY,JSON.stringify(settings)));
        if(key==='sound')SoundFX.onSettingChanged(val);
    },
    snapshot:()=>sessionSlot?dashboard():null,
    read(index){if(!sessionSlot)return;GameState.inbox.forEach((m,i)=>{if(index===i||index===-1)m.read=true});saveGame()}
};

// Projections expose values, never mutable career objects.
function teamPlayer(p, numbers) {
    const t = GameState.tactics;
    const unavailable = isPlayerUnavailable(p);
    return {
        id: String(p.id), number: numbers.get(p.id), name: p.name, short: getShortName(p.name),
        pos: p.pos, posOrder:POS_ORDER[p.pos] || 99, positions: getPlayerPositions(p), age: p.age, nation: natName(getPlayerNat({...p})),
        rating: p.rating, base: getBaseRating(p), potential: getPotential({...p}), talent:p.talent,
        value: calculateMarketValue(p), contract: p.contractUntil, salary: p.salary,
        fitness: getFitness(p), form: p.form || 0, morale: p.motivation ?? 78,
        status: unavailable ? getUnavailableLabel(p) : 'Einsatzbereit',
        unavailable, injury: p.injuredMatches, suspension: p.suspendedMatches,
        selection: t.lineup.includes(p.id) ? 'Startelf' : t.bench.includes(p.id) ? 'Ersatzbank' : 'Tribüne',
        captain: GameState.captain?.captainId === p.id, armband:getArmbandId() === p.id, vice: GameState.captain?.viceId === p.id
    };
}
function ownPlayer(id) {
    const player = getClubPlayers().find(p => String(p.id) === id);
    if (!player) throw Error('Spieler gehört nicht zum aktuellen Kader.');
    return player;
}
function requireCareer() {
    if (!sessionSlot || activating) throw Error('Bitte zuerst eine Karriere öffnen.');
}
function roster() {
    requireCareer();
    const team = getClubPlayers();
    const numbers = squadShirtNumbers(team);
    return team.map(p => teamPlayer(p, numbers));
}
function playerProfile(id) {
    requireCareer();
    const p = ownPlayer(id);
    const trait = PLAYER_TRAITS[getPlayerTrait(p)];
    return {
        ...teamPlayer(p, squadShirtNumbers(getClubPlayers())),
        crest: clubCrestSource(GameState.clubs[p.clubId]),
        club: GameState.clubs[p.clubId].name, trait: [trait.label, trait.desc],
        attributes: Object.fromEntries(TRAIN_ATTR_KEYS.map(k=>[TRAIN_ATTRS[k].label,getPlayerAttr(p,k)])),
        skills: getPlayerSkills(p).filter(k=>Object.hasOwn(PLAYER_SKILLS,k)).map(k=>[PLAYER_SKILLS[k].label,PLAYER_SKILLS[k].desc]),
        progress: Object.entries(p.posProg || {}).map(([pos,value])=>[pos,value,positionLearnTarget(p,pos)]),
        apps:p.seasonApps||0, minutes:p.seasonMinutes||0, goals:p.seasonGoals||0, cupGoals:p.cupGoals||0,
        caps:p.caps||0, intlGoals:p.intlGoals||0, clubApps:p.clubApps||0, clubGoals:p.clubGoals||0,
        yellows:p.seasonYellows||0, cleanSheets:p.seasonCleanSheets||0,
        grade:p.gradeCount ? gradeAvgLabel(p.gradeSum/p.gradeCount) : '–',
        development:getAgePhaseLabel(p),
        expectedSalary:calculateExpectedSalary(p), birthday:p.birthday, clubSince:p.clubSince,
        injuryReason:p.injuryReason, suspensionReason:p.suspensionReason,
        chemistry:getPlayerChem(p), statusTalk:structuredClone(playerTalkStatus(p)),
        choices:getPlayerTalkChoices(p).map(({key,label})=>[key,label])
    };
}
const mentalities = {ultra_def:'Abwehrriegel',defensive:'Defensiv',normal:'Normal',offensive:'Offensiv',all_out:'Brechstange'};
const aggressionLevels = {soft:'Schonen',normal:'Normal',hard:'Hart'};
function tacticView() {
    requireCareer();
    const t = GameState.tactics;
    const squad = roster();
    const ids = list => list.map(id => id == null ? null : String(id));
    const lineup = ids(t.lineup), bench = ids(t.bench);
    const c = GameState.clubs[GameState.activeClubId];
    return {
        squad, lineup, bench, stands: squad.filter(p=>p.selection==='Tribüne'),
        coords:structuredClone(getFormationCoords()), positions:getFormationSlots().slice(),
        kits:[kitPalette(c),kitPalette(c,{goalkeeper:true})], status:getLineupStatus(),
        formation:t.formation, formations:[...Object.keys(FORMATIONS), ...(hasCustomFormation()?['custom']:[])],
        mentality:t.mentality, mentalities, aggression:t.aggression, aggressionLevels,
        pressing:getPressing(), pressingLevels:Object.fromEntries(Object.entries(PRESSING_LEVELS).map(([k,v])=>[k,v.label])),
        plan:{...TACTICAL_DEFAULT,...tacticalPlan()}, fields:structuredClone(TACTICAL_FIELDS), philosophy:t.philosophy||'balanced',
        philosophies:Object.fromEntries(Object.entries(TACTICAL_PHILOSOPHIES).map(([k,v])=>[k,v[0]])),
        advice:tacticalAdvice(tacticalLineup()), presets:TACTIC_PRESET_NAMES.slice(), storedPresets:Object.keys(t.presets||{}),
        delegateRoles:getSetting('coRoles')||false, delegateLineup:getSetting('coLineup')||false,
        roles:tacticalLineup().map(({player,slot,position,role})=>({
            slot, position, name:player.name, role:role?.id||'', duty:role?.duty||'balanced',
            options:Object.fromEntries((TACTICAL_ROLE_POSITIONS[position]||[]).map(id=>[id,TACTICAL_ROLES[id][0]+' ('+roleSuitability(player,position,id)+' %)']))
        })),
        duties:{...TACTICAL_DUTIES},
        standards:Object.entries(SET_PIECE_KINDS).map(([key,v])=>[key,v.label,t.setPieces?.[key],(t.setPieces?getSetPieceTaker(key):getAutoSetPieceTaker(key))?.name]),
        captain: structuredClone(ensureCaptain()), chemistry:Math.round(getXIChemAvg()), cohesion:Math.round(ensureChemistry().cohesion),
        strength:calculateTeamStrength()
    };
}
function selection(zone, slot) {
    const bounds = {pitch:11,bench:MAX_BENCH_SIZE};
    if (zone === 'stands') {
        if (slot === '') return {zone,index:-1,playerId:null};
        const p = ownPlayer(slot);
        if (GameState.tactics.lineup.includes(p.id) || GameState.tactics.bench.includes(p.id)) throw Error('Spieler ist bereits nominiert.');
        return {zone,index:-1,playerId:p.id};
    }
    const index = Number(slot);
    if (!slot || !Number.isInteger(index) || index<0 || index>=bounds[zone] || !Object.hasOwn(bounds,zone)) throw Error('Ungültiger Platz.');
    return {zone,index,playerId:GameState.tactics[zone==='pitch'?'lineup':'bench'][index]};
}
function voteForCaptain() {
    const captain = ensureCaptain();
    const half = GameState.meta.phase==='preseason' || GameState.meta.matchday<=getFirstHalfLastMatchday(getUserLeagueId()) ? 'A':'B';
    const key = GameState.meta.season+':'+half;
    if (captain.lastVoteKey===key && captain.vote?.date) throw Error('Die Mannschaft hat in dieser Saisonhälfte bereits gewählt.');
    const result = runCaptainVote(false);
    result.date = GameState.meta.currentDate || null;
    captain.vote = result;
    captain.lastVoteKey = key;
    const [winner,vice] = result.ranking;
    if (winner) setCaptain(winner.id,'captain',{fromVote:true});
    if (vice && vice.id!==captain.captainId) captain.viceId = vice.id;
    captain.mode = 'team';
    const lines = result.ranking.slice(0,5).map((p,i)=>`${i+1}. ${p.name} – ${p.votes} ${p.votes===1?'Stimme':'Stimmen'}`);
    addInbox('🗳️',`Kapitänswahl: ${winner?.name||'–'}`,`Ergebnis der Abstimmung (${result.total} Spieler):\n${lines.join('\n')}\n\nKapitän: ${winner?.name||'–'} • Vize: ${vice?.name||'–'}`,'squad');
}
function tacticCommand(command, key, value) {
    requireCareer();
    const t = GameState.tactics;
    switch (command) {
        case 'auto': autoPickBestLineup(false); break;
        case 'formation':
            if (!isValidFormation(key)) return;
            t.formation = key;
            if (key !== 'custom') t.lastStandardFormation = key;
            break;
        case 'custom': beginCustomFormation(); break;
        case 'reset': resetToStandardFormation(); break;
        case 'coordinate': {
            if (t.formation!=='custom' || !Number.isInteger(key) || key<1 || key>10 || ![value.x,value.y].every(Number.isFinite)) return;
            t.customCoords[key]={x:Math.round(Math.max(6,Math.min(94,value.x))), y:Math.round(Math.max(10,Math.min(80,value.y)))};
            break;
        }
        case 'mentality': if (Object.hasOwn(mentalities,key)) t.mentality=key; break;
        case 'aggression': if (Object.hasOwn(aggressionLevels,key)) t.aggression=key; break;
        case 'pressing': if (Object.hasOwn(PRESSING_LEVELS,key)) t.pressing=key; break;
        case 'field': setTacticalField(key,value); break;
        case 'philosophy': if (Object.hasOwn(TACTICAL_PHILOSOPHIES,key)) applyTacticalPhilosophy(key); break;
        case 'autoRoles': assignTacticalRoles(); break;
        case 'role': {
            const position = getFormationSlots()[key];
            if (!position || !t.lineup[key]) return;
            t.roles = {...t.roles};
            if (TACTICAL_ROLE_POSITIONS[position]?.includes(value)) t.roles[key]={id:value,position,duty:'balanced'};
            else if (!value) delete t.roles[key];
            break;
        }
        case 'duty':
            if (t.roles?.[key] && Object.hasOwn(TACTICAL_DUTIES,value)) t.roles[key]={...t.roles[key],duty:value};
            break;
        case 'presetSave': if (Object.hasOwn(TACTIC_PRESET_NAMES,key)) saveTacticPreset(Number(key)); break;
        case 'presetLoad': if (Object.hasOwn(TACTIC_PRESET_NAMES,key)) loadTacticPreset(Number(key)); break;
        case 'standard':
            if (Object.hasOwn(SET_PIECE_KINDS,key)) ensureSetPieces()[key]=value?ownPlayer(value).id:null;
            break;
        case 'captain': case 'vice':
            if (!setCaptain(ownPlayer(key).id,command)) throw Error('Diese Mannschaftsrolle ist bereits vergeben.');
            break;
        case 'vote': voteForCaptain(); break;
        default: throw Error('Unbekannte Taktikaktion.');
    }
    saveGame();
}
function trainingView() {
    requireCareer();
    const t = ensureTrainingInitialized();
    return {
        mode:t.mode, plan:structuredClone(t.plan), team:{...t.team}, report:structuredClone(t.lastReport),
        upcoming:getUpcomingTrainingDays(10).map(d=>({...d,date:formatGameDate(d.iso)})),
        units:TRAINING_UNIT_ORDER.map(k=>[k,TRAINING_UNITS[k].label,TRAINING_UNITS[k].desc,TRAINING_UNITS[k].drain]),
        weekdays:WEEKDAY_LONG.slice(), efficiency:getTrainingEfficiency(), fitness:getTeamFreshness(),
        attributes:TRAIN_ATTR_KEYS.map(k=>[k,TRAIN_ATTRS[k].label]),
        players:getClubPlayers().map(p=>({
            id:String(p.id), name:p.name, pos:p.pos, posOrder:POS_ORDER[p.pos] || 99, fitness:getFitness(p),
            bonus:getTrainingAttrBonus(p), values:Object.fromEntries(TRAIN_ATTR_KEYS.map(k=>[k,getPlayerAttr(p,k)]))
        }))
    };
}
function trainingCommand(command,key,value) {
    requireCareer();
    const t = ensureTrainingInitialized();
    switch (command) {
        case 'mode': if (['co','manual'].includes(key)) t.mode=key; break;
        case 'unit': {
            const [day,half] = key.split('-');
            if (!/^[0-6]$/.test(day) || !['am','pm'].includes(half) || !Object.hasOwn(TRAINING_UNITS,value)) return;
            t.plan[day] ||= {am:'frei',pm:'frei'};
            t.plan[day][half]=value;
            break;
        }
        case 'default': t.plan=defaultTrainingPlan(); break;
        case 'copy': {
            const prior = t.mode;
            const from = GameState.meta.currentDate || getCurrentGameDate();
            try {
                t.mode='co';
                const days=buildTrainingSchedule(from,toISODate(addDaysDate(fromISODate(from),8)),true);
                days.forEach(d=>{t.plan[fromISODate(d.iso).getDay()]={am:d.am,pm:d.pm}});
            } finally {t.mode=prior}
            break;
        }
        default: throw Error('Unbekannte Trainingsaktion.');
    }
    saveGame();
}
export const team = {
    roster, profile:playerProfile, tactics:tacticView, training:trainingView, positionMatches:matchesPosGroup,
    tactic:tacticCommand, train:trainingCommand,
    swap(from,to) {
        requireCareer();
        performPlayerSwap(selection(...from),selection(...to));
    },
    talk(id,key) {
        requireCareer();
        const result = resolvePlayerTalk(ownPlayer(id).id,key);
        if (!result.ok) throw Error(result.reason);
        saveGame();
        return result;
    }
};
