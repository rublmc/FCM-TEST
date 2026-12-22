// Projections expose values, never mutable career objects.
function teamPlayer(p, numbers) {
    const t = GameState.tactics;
    const unavailable = isPlayerUnavailable(p);
    return {
        id: String(p.id), number: numbers.get(p.id), name: p.name, short: getShortName(p.name),
        pos: p.pos, posOrder:POS_ORDER[p.pos] || 99, positions: getPlayerPositions(p), age: p.age, nation: nationality(p.nat).name, nationCode:p.nat,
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
        crest: clubCrestById(p.clubId),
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
        effective:t.lineup.map((id,i)=>calculateSlotEffectiveRating(getClubPlayers().find(p=>p.id===id),getFormationSlots()[i])),
        national:Boolean(GameState.natCtx),squad, lineup, bench, stands: squad.filter(p=>p.selection==='Tribüne'),
        coords:structuredClone(getFormationCoords()), positions:getFormationSlots().slice(),
        kits:[kitPalette(c),kitPalette(c,{goalkeeper:true})], status:getLineupStatus(),
        formation:t.formation,customName:t.customName, formations:[...Object.keys(FORMATIONS), ...(hasCustomFormation()?['custom']:[])],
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
        captain: GameState.natCtx?{}:structuredClone(ensureCaptain()), chemistry:Math.round(getXIChemAvg()), cohesion:Math.round(ensureChemistry().cohesion),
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
        today:fromISODate(GameState.meta.currentDate||getCurrentGameDate()).getDay(),
        weekdays:WEEKDAY_LONG.slice(), efficiency:getTrainingEfficiency(), fitness:getTeamFreshness(),
        attributes:TRAIN_ATTR_KEYS.map(k=>[k,TRAIN_ATTRS[k].label,TRAIN_ATTRS[k].short]),
        players:getClubPlayers().map(p=>({
            id:String(p.id), name:p.name, nationCode:p.nat, pos:p.pos, posOrder:POS_ORDER[p.pos] || 99, fitness:getFitness(p),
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
    date() { requireCareer(); return GameState.meta.currentDate; },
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

export const formationEditor = {
    read() {
        requireCareer();
        const t=GameState.tactics, saved=hasCustomFormation();
        return {name:t.customName||'Eigene Formation',coords:structuredClone(getFormationCoords(saved?'custom':t.formation))};
    },
    position(x,y,index) {
        const coord={x:Math.round(Math.max(6,Math.min(94,x))),y:Math.round(Math.max(10,Math.min(80,y)))};
        return {...coord,role:roleFromCoord(coord,index)};
    },
    save(name,coords) {
        requireCareer();
        if(matchBusy()||coords.length!==11||!coords.every(c=>Number.isFinite(c.x)&&Number.isFinite(c.y)))return;
        const t=GameState.tactics;
        const original=formationEditor.read().coords;
        if(t.formation!=='custom')t.lastStandardFormation=t.formation;
        t.customCoords=coords.map(({x,y},i)=>{
            if(i===0||x===original[i].x&&y===original[i].y)return original[i];
            const next=formationEditor.position(x,y,i);
            return {x:next.x,y:next.y};
        });
        t.customName=name.trim().slice(0,40)||'Eigene Formation';
        t.formation='custom';
        saveGame();
    }
};

export function nationality(code) {
    const known=typeof code==='string'&&Object.hasOwn(NATIONS,code);
    return {name:known?natName(code):'Nationalität unbekannt',flag:known&&Object.hasOwn(NAT_FLAGS,code)?natFlagSvg(code,14):''};
}
