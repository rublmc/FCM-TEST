// Run from repository root with acorn and eslint-scope from the existing audit tools.
const fs=require('fs'), acorn=require('acorn'), scope=require('eslint-scope');
const source='candidates/v2.3.3-release/', target='candidates/v3.1.0/';
const read=f=>fs.readFileSync(source+f,'utf8');
const files=[...read('index.html').matchAll(/src="(\w+\.js)\?/g)].map(m=>m[1]).filter(x=>!['appearance.js','pwa.js','layout.js','navigation.js'].includes(x)).concat('setup.js');
const decls=[], byName=new Map();
for(const f of files){
 const src=read(f);
 const program=acorn.parse(src,{ecmaVersion:2024,ranges:true});
 for(const node of program.body){
  if(!['VariableDeclaration','FunctionDeclaration'].includes(node.type))continue;
  const text=src.slice(node.start,node.end);
  const names=node.id?[node.id.name]:node.declarations.map(d=>d.id.name);
  const deps=scope.analyze({...program,body:[node]},{ecmaVersion:2024}).globalScope.through.map(x=>x.identifier.name);
  const decl={f,names,text,deps};
  decls.push(decl);
  for(const name of names) if(!byName.has(name))byName.set(name,decl);
 }
}
const roots=`COUNTRY_LABELS getUserCupCalendarEntries serializeGameState SoundFX GameState getSettings SETTINGS_KEY PACKAGE_AUDIO_CATEGORIES PackageAudio PackageStore storeInit storeFlush storeSet storeGet saveGame saveGameNow hasPendingSave saveInFlight flushPendingSaveOnHide getActiveSlotId setActiveSlotId getSlotIndex deleteSlot createSlotId importSlotBackup exportSlotBackup saveSlotAtomic loadGame initGameWorld buildFictionalDatabase FICTIONAL_DB_ID useCareerDatabase loadDatabaseSnapshot TOP_COUNTRIES COUNTRY_NAMES resetCareerFields deepCopy encodeSaveState getClubPlayers getLeagueTotalMatchdays computeLeagueStandings getUnreadInboxCount getStadiumDisplayName clubCrestSource getUpcomingUserFixtures getUpcomingOverview buildActionItems formatMoneyShort formatGameDate kitPalette getPendingEvents describeUserEvent getActiveBreak getBreakFriendlyDateISO`.split(' ');
const used=new Set(), external=new Set();
function visit(name){
 const d=byName.get(name);
 if(!d){external.add(name);return}
 if(used.has(d))return;
 used.add(d);
 d.deps.forEach(visit);
}
roots.forEach(visit);
let out="// Generated from FCM-TEST 91237f8 by reports/v3.1.0/extract.cjs\nconst FCM_TEST_MODE=true, FCM_TEST_BUILD='3100';\nfunction setStatus(message){window.dispatchEvent(new CustomEvent('fcm-status',{detail:message}))}\n";
let last='';
for(const d of decls.filter(d=>used.has(d))){
 // The old timestamp + Math.random ID can repeat in seeded tests and concurrent sessions.
 if(d.names.includes('createSlotId'))d.text=d.text.replace('return ', 'const base = ').replace('; }', '; let id=base; while(storeGet(slotKey(id))!=null || getSlotIndex().some(s=>s.id===id)) id=base+crypto.getRandomValues(new Uint32Array(2)).join(""); return id; }');
 if(d.names.includes('setStatus'))continue;
 if(d.names.includes('loadGame'))d.text=d.text.replace('loadGame()', 'loadGame(saved)').replace(/    const id = getActiveSlotId.*\n    const saved = .*\n/,'');
 if(d.names.includes('saveGameNow'))d.text=d.text.replace('getActiveSlotId()', 'sessionSlot');
 if(d.names.includes('saveGame'))d.text=d.text.replace('saveDirty = true;', 'if (activating) return;\n    saveDirty = true;');
 if(last!==d.f)out+='\n// '+(last=d.f)+'\n';
 out+=d.text.replace('const GAME_VERSION = "2.3.3"','const GAME_VERSION = "3.1.0"').replace("|| compatible(manifest.compatibleGameVersions,'2.3.2')","|| compatible(manifest.compatibleGameVersions,'2.3.3') || compatible(manifest.compatibleGameVersions,'2.3.2')")+'\n';
}
console.log(used.size,out.length,[...external].filter(x=>!(x in globalThis)).join(' '));
fs.writeFileSync(target+'kernel.js',out+'\n'+fs.readFileSync('reports/v3.1.0/bridge.js','utf8'));
