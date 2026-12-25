// Run from repository root with acorn and eslint-scope from the existing audit tools.
const fs=require('fs'), acorn=require('acorn'), scope=require('eslint-scope');
const source='candidates/v2.3.3-release/', target='candidates/v4.0.0/';
const read=f=>fs.readFileSync(source+f,'utf8');
const files=[...read('index.html').matchAll(/src="(\w+\.js)\?/g)].map(m=>m[1]).filter(x=>!['appearance.js','pwa.js','layout.js','navigation.js'].includes(x)).concat('setup.js');
const decls=[], byName=new Map(), initializers=[];
for(const f of files){
 const src=read(f);
 const program=acorn.parse(src,{ecmaVersion:2024,ranges:true});
 for(const node of program.body){
  const initializer=node.type==='ExpressionStatement'&&['interview.js','texts.js'].includes(f);
  if(!initializer&&!['VariableDeclaration','FunctionDeclaration'].includes(node.type))continue;
  const text=src.slice(node.start,node.end);
  const names=initializer?[]:node.id?[node.id.name]:node.declarations.map(d=>d.id.name);
  const deps=scope.analyze({...program,body:[node]},{ecmaVersion:2024}).globalScope.through.map(x=>x.identifier.name);
  const decl={f,names,text,deps};
  decls.push(decl);
  if(initializer)initializers.push(decl);
  for(const name of names) if(!byName.has(name))byName.set(name,decl);
 }
}
const replaced=new Set(['renderHeader','renderView','renderLiveAfterTick','switchToView','setStatus','showPendingCelebration']);
const roots=(`startLiveMatchday getLiveClockInfo getTickerClubLabel startFromMatchPreparation finishSeasonAndAdvance toggleLivePause setLiveSpeed skipLiveToNextBreak applyPreMatchTalk applyHalfTimeTeamTalk PRE_TALK_OPTIONS TEAM_TALK_OPTIONS chooseInterviewAnswer nextInterviewStep finishInterview getRecentResultsOf getPrepWarnings getRotationSuggestions applyRotationSuggestions getUserMatchDates getMatchdayDate getLiveStamina getConfScore getConfCurrentMinute getPastResultsByDate getBreakBookingOn computeEuroTable natCtxKickoff dismissLiveInAppAlert ET_TALKS applyEtTalk getUserPenaltyCandidates classicMatchStatisticsHtml matchReportDecisionHtml matchReportScorersHtml `+ ` getAgePhaseLabel calculateExpectedSalary processTrainingDays squadShirtNumbers matchesPosGroup getArmbandId getShortName getPlayerPositions getPotential getBaseRating gradeAvgLabel getPlayerSkills PLAYER_SKILLS positionLearnTarget getPlayerTrait PLAYER_TRAITS playerTalkStatus getPlayerTalkChoices resolvePlayerTalk getXIChemAvg ensureChemistry calculateTeamStrength FORMATIONS hasCustomFormation getFormationCoords isValidFormation beginCustomFormation resetToStandardFormation performPlayerSwap setTacticalField applyTacticalPhilosophy tacticalAdvice tacticalLineup TACTICAL_FIELDS TACTICAL_ROLE_POSITIONS TACTICAL_ROLES TACTICAL_DUTIES TACTIC_PRESET_NAMES assignTacticalRoles saveTacticPreset loadTacticPreset roleSuitability SET_PIECE_KINDS ensureSetPieces getSetPieceTaker getAutoSetPieceTaker setCaptain runCaptainVote getUpcomingTrainingDays TRAINING_UNITS TRAINING_UNIT_ORDER TRAIN_ATTRS TRAIN_ATTR_KEYS getTrainingAttrBonus getTrainingEfficiency getTeamFreshness WEEKDAY_LONG COUNTRY_LABELS getUserCupCalendarEntries serializeGameState SoundFX GameState getSettings SETTINGS_KEY PACKAGE_AUDIO_CATEGORIES PackageAudio PackageStore storeInit storeFlush storeSet storeGet saveGame saveGameNow hasPendingSave saveInFlight flushPendingSaveOnHide getActiveSlotId setActiveSlotId getSlotIndex deleteSlot createSlotId importSlotBackup exportSlotBackup saveSlotAtomic loadGame initGameWorld buildFictionalDatabase FICTIONAL_DB_ID useCareerDatabase loadDatabaseSnapshot TOP_COUNTRIES COUNTRY_NAMES resetCareerFields deepCopy encodeSaveState getClubPlayers getLeagueTotalMatchdays computeLeagueStandings getUnreadInboxCount getStadiumDisplayName clubCrestSource getUpcomingUserFixtures getUpcomingOverview buildActionItems formatMoneyShort formatGameDate kitPalette getPendingEvents describeUserEvent getActiveBreak getBreakFriendlyDateISO`).trim().split(/\s+/);
const used=new Set(), external=new Set();
function visit(name){
 if(replaced.has(name))return;
 const d=byName.get(name);
 if(!d){external.add(name);return}
 if(used.has(d))return;
 used.add(d);
 d.deps.forEach(visit);
}
roots.forEach(visit);
// The original scripts extend action and injury tables and replace interview callbacks at load time.
for(const statement of initializers){used.add(statement);statement.deps.forEach(visit)}
const bridges=['bridge.js','team-bridge.js','match-bridge.js','club-bridge.js','rest-bridge.js','statistics-bridge.js'].map(file=>fs.readFileSync('reports/v4.0.0/'+file,'utf8'));
bridges.push(require('./club-callbacks.cjs')(read,acorn));
for(const code of bridges){
 const ast=acorn.parse(code,{ecmaVersion:2024,sourceType:'module',ranges:true});
 scope.analyze(ast,{ecmaVersion:2024,sourceType:'module'}).globalScope.through
   .map(r=>r.identifier.name).filter(name=>byName.has(name)).forEach(visit);
}
let out="// Generated from FCM-TEST 91237f8 by reports/v4.0.0/extract.cjs\nconst FCM_TEST_MODE=true, FCM_TEST_BUILD='4000';\nfunction setStatus(message){window.dispatchEvent(new CustomEvent('fcm-status',{detail:message}))}\n";
let last='';
for(const d of decls.filter(d=>used.has(d))){
 // The old timestamp + Math.random ID can repeat in seeded tests and concurrent sessions.
 if(d.names.includes('createSlotId'))d.text=d.text.replace('return ', 'const base = ').replace('; }', '; let id=base; while(storeGet(slotKey(id))!=null || getSlotIndex().some(s=>s.id===id)) id=base+crypto.getRandomValues(new Uint32Array(2)).join(""); return id; }');
 if(d.names.includes('setStatus'))continue;
 if(d.names.includes('addInbox'))d.text=d.text.replace('function addInbox(', 'function appendInbox(')
   +'\nfunction addInbox(...args){const result=appendInbox(...args); if(!activating)queueMicrotask(()=>window.dispatchEvent(new Event(\"fcm-inbox\"))); return result;}';

 if(d.names.includes('packageSoundRoute'))d.text=d.text.replace(
   '    const categoryToken=',
   "    if (PackageAudio.sound242(sound)) return {category:'ambience',event:'stadium.loop',hint:'',size:null,side:null};\n    const categoryToken=");
 if(d.names.includes('saveSlotAtomic'))d.text=d.text.replace(
   'const meta = { id, ...buildSlotMeta(gs) };',
   'const meta = { id, ...buildSlotMeta(gs), ...(opts.origin ? { origin: opts.origin } : {}) };');
 if(d.names.includes('importSlotBackup'))d.text=d.text.replace('{ db: useDb }',"{ db: useDb, origin: 'copy' }");
 if(d.names.includes('createGeneratedPlayer')){
   const original='    const id = `gen_${Date.now().toString(36)}_${(generatedPlayerCounter++).toString(36)}_${Math.floor(Math.random() * 1e4)}`;';
   if(!d.text.includes(original))throw Error('Generated player ID source changed');
   d.text=d.text.replace(original,[
     '    const stamp = Date.now().toString(36);',
     '    const serial = generatedPlayerCounter++;',
     '    const salt = Math.floor(Math.random() * 1e4);',
     '    let id = `gen_${stamp}_${serial.toString(36)}_${salt}`;',
     '    while (GameState.players.some(player => player.id === id)) {',
     '        id = `gen_${stamp}_${(generatedPlayerCounter++).toString(36)}_${salt}`;',
     '    }'
   ].join('\n'));
 }
 if(d.names.includes('setCaptain'))d.text=d.text
   .replace('if (pid === c.captainId) return false;', 'if (pid === c.captainId || pid === c.viceId) return false;')
   .replace('name: old.name, until: GameState.meta.season','name: old.name, from: c.sinceDate || c.since, until: GameState.meta.currentDate || GameState.meta.season')
   .replace('c.since = GameState.meta.season;', 'c.since = GameState.meta.season;\n    c.sinceDate = GameState.meta.currentDate || null;');
 if(d.names.includes('applyHalfTimeTeamTalk'))d.text=d.text.replace("|| liveMatchState.halfAudioWaiting","|| liveMatchState.teamTalkApplied || liveMatchState.halfAudioWaiting");
 if(d.names.includes('clubCrestSource'))d.text=require('./crests.cjs')(d.text);
 if(d.names.includes('PackageAudio'))d.text=d.text
   .replace("        if (!event || !['home','away'].includes(side)) return false;",
     "        if (side==='user') side=context(null).side;\n        if (!event || !['home','away'].includes(side)) return false;")
   .replace("current.priority>=choice.priority) return false;", "current.priority>=choice.priority) return category==='events';");
 if(d.names.includes('PackageAudio'))d.text=require('./audio-loop.cjs')(d.text);
 if(d.names.includes('startLiveSessionInner'))d.text=d.text.replace(
   "if (userMatchRef) SoundFX.playWhistle('kickoff');",
   "if (userMatchRef && liveMatchState.phase!=='PREMATCH') SoundFX.playWhistle('kickoff');");
 if(d.names.includes('natCtxSimulate'))d.text=d.text.replace(
   'Das Spiel ohne Live-Ticker berechnen? Gespielt wird mit deiner Aufstellung.',
   'Das Spiel ohne Live-Ticker mit automatisch gewählter Aufstellung berechnen?');
 if(d.names.includes('SNAP_FIELDS'))d.text=d.text.replace("'contractUntil']", "'contractUntil', 'nat']");
 if(d.names.includes('getMarketFilteredPlayers'))d.text=d.text.replace('getMarketFilteredPlayers()', 'getMarketFilteredPlayers(view)').replace(/\bUI\./g,'view.').replace('getPlayerNat(p) !== view.marketNat','p.nat !== view.marketNat');
 if(d.names.includes('ensureIntlInitialized'))d.text=d.text.replace(
   'if (!t.coaches[c]) t.coaches[c] = natRandomCoachName(c);',
   'if (!t.coaches[c] && !(activating && (t.offers?.some(o=>o.nat===c) || t.vac?.includes(c)))) t.coaches[c] = natRandomCoachName(c);');
 if(d.names.includes('loadGame'))d.text=d.text.replace('loadGame()', 'loadGame(saved)').replace(/    const id = getActiveSlotId.*\n    const saved = .*\n/,'');
 if(d.names.includes('saveGameNow'))d.text=d.text.replace('getActiveSlotId()', 'sessionSlot').replace('function saveGameNow() {','function saveGameNow() {\n    if (liveMatchState || GameState.natCtx) return Promise.resolve(false);');
 if(d.names.includes('saveGame'))d.text=d.text.replace('saveDirty = true;', 'if (activating || liveMatchState || GameState.natCtx) return;\n    saveDirty = true;');
 if(d.f==='texts.js')d.text=d.text.replace("if (typeof renderInterviewView === 'function' && document.getElementById('main-viewport')) renderView('interview');","renderView('interview');");
 if(last!==d.f)out+='\n// '+(last=d.f)+'\n';
 out+=d.text.replace('const GAME_VERSION = "2.3.3"','const GAME_VERSION = "4.0.0"').replace("|| compatible(manifest.compatibleGameVersions,'2.3.2')","|| compatible(manifest.compatibleGameVersions,'3.6.3') || compatible(manifest.compatibleGameVersions,'3.6.2') || compatible(manifest.compatibleGameVersions,'3.6.1') || compatible(manifest.compatibleGameVersions,'3.6.0') || compatible(manifest.compatibleGameVersions,'3.5.0') || compatible(manifest.compatibleGameVersions,'3.4.0') || compatible(manifest.compatibleGameVersions,'3.3.0') || compatible(manifest.compatibleGameVersions,'3.2.0') || compatible(manifest.compatibleGameVersions,'3.1.0') || compatible(manifest.compatibleGameVersions,'2.3.3') || compatible(manifest.compatibleGameVersions,'2.3.2')")+'\n';
}
console.log(used.size,out.length,[...external].filter(x=>!(x in globalThis)).join(' '));
fs.writeFileSync(target+'kernel.js',out+'\n'+bridges.join('\n'));
