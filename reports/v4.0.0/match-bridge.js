// Display callbacks used by the original core. The rendering module subscribes to their events.
function renderHeader() { queueMatchUpdate(); }
function renderView() { queueMatchUpdate(); }
function renderLiveAfterTick() { queueMatchUpdate(); }
function switchToView(viewName) {
    UI.currentView=viewName;
    queueMatchUpdate(viewName);
}
let pendingRoute, queuedUpdate=false;
function queueMatchUpdate(viewName) {
    if (viewName) pendingRoute=viewName;
    if (queuedUpdate) return;
    queuedUpdate=true;
    queueMicrotask(()=>{
        queuedUpdate=false;
        const route=pendingRoute;
        pendingRoute=null;
        window.dispatchEvent(new CustomEvent('fcm-match',{detail:{route}}));
    });
}

let advancing=false, lastAdvance=0;
function matchBusy(){return Boolean(liveMatchState||interviewState||GameState.natCtx||advancing)}
function preparationIsCurrent(){
    if(UI.currentView!=='matchprep'||!UI.prepEv)return false;
    return getEventKey(UI.prepEv)===getEventKey(getNextUserEvent());
}
async function advanceCareer() {
    requireCareer();
    const now=performance.now();
    if(advancing||now-lastAdvance<400||liveMatchState||interviewState) {
        setStatus('Der Spielbetrieb wird bereits fortgesetzt.');return;
    }
    advancing=true;
    lastAdvance=now;
    try {
        if(!GameState.natCtx) await flush();
        if(GameState.natCtx) natCtxKickoff();
        else if(natLiveHasPending()) natLiveOpenNext();
        else if(preparationIsCurrent()) startFromMatchPreparation();
        else startLiveMatchday();
        if(!liveMatchState&&!GameState.natCtx&&!interviewState) await flush();
    } finally {advancing=false;queueMatchUpdate()}
}
function fixtureProjection(m) {
    if(!m)return null;
    return {
        homeId:m.homeId,awayId:m.awayId,homeName:m.homeName||getAnyClubName(m.homeId),awayName:m.awayName||getAnyClubName(m.awayId),
        homeCrest:clubCrestById(m.homeId,m.homeName),awayCrest:clubCrestById(m.awayId,m.awayName),
        homeGoals:m.homeGoals,awayGoals:m.awayGoals,pens:m.pens,et:m.et,neutral:m.neutral,
        kickoffTime:m.kickoffTime
    };
}
function careerAdvanceLabel() {
    if(GameState.natCtx)return 'Länderspiel starten';
    if(UI.currentView==='weekplan')return 'Wochenplanung abschließen';
    if(preparationIsCurrent())return 'Zur Begegnung';
    if(GameState.meta.phase==='preseason')return 'Vorbereitung fortsetzen';
    if(GameState.meta.phase==='winter')return 'Winterpause fortsetzen';
    return isSeasonComplete()?'Saison abschließen':'Fortsetzen';
}
function preparation() {
    if(!sessionSlot)return null;
    const club=GameState.clubs[GameState.activeClubId];
    const ev=getNextUserEvent();
    const other=ev&&getEventOpponentId(ev);
    const opponent=GameState.clubs[other];
    const table=computeLeagueStandings(club.leagueId);
    // The original preview uses the same deterministic opponent lineup helper.
    // Restore both caches to keep opening this view independent of match execution.
    let prediction;
    if(opponent&&!isExtClub(other)&&!GameState.natCtx&&!liveMatchState){
        const index=new Map(aiStrCache), formations=new Map(aiFormationPick), tick=aiStrCacheTick;
        try{
            const lineup=getAiLineup(other);
            prediction={formation:lineup.formation,strength:calculateClubMatchStrength(other,false),
                players:lineup.xi.filter(v=>v.p).map(v=>({name:v.p.name,pos:v.pos}))};
        }finally{
            aiStrCache.clear();for(const [k,v] of index)aiStrCache.set(k,v);
            aiFormationPick.clear();for(const [k,v] of formations)aiFormationPick.set(k,v);
            aiStrCacheTick=tick;
        }
    }
    return {
        fixture:nextMatch(club), week:UI.currentView==='weekplan',
        phase:GameState.meta.phase, status:getLineupStatus(), prediction, rotations:getRotationSuggestions(), warnings:getPrepWarnings().map(w=>w.t),
        prepMode:getSetting('matchPrep'), rank:table.findIndex(row=>row.clubId===club.id)+1,
        form:getRecentResultsOf(club.id), opponent:opponent?{
            name:opponent.name,rank:computeLeagueStandings(opponent.leagueId).findIndex(row=>row.clubId===other)+1,
            form:getRecentResultsOf(other),style:getAiCoachStyleInfo(other)?.label,
            stadium:getStadiumDisplayName(opponent)
        }:null,
        date:GameState.meta.currentDate, venue:getStadiumDisplayName(club),
        confirmPrep:preparationIsCurrent(),
        nextAction:careerAdvanceLabel()
    };
}
function currentLive(section='') {
    const st=liveMatchState;
    if(!st)return null;
    const match=st.userMatch;
    const tactics=!section||section==='Aufstellungen';
    const statistics=!section||section==='Statistik';
    const events=!section||section==='Spielverlauf'?100:section==='Live-Ticker'?8:0;
    const begun=statistics&&st.minute>0&&st.phase!=='PREMATCH';
    const stats=begun?st.stats:null;
    const ownLineup=GameState.tactics.lineup;
    const positions=tactics?getFormationSlots():[];
    // The original rating method draws and stores grade noise on first use.
    // Reading the panel must never draw from the simulation RNG.
    const liveGrade=p=>{
        if(Object.hasOwn(st.gradeSnap||{},p.id))return st.gradeSnap[p.id];
        const slot=ownLineup.indexOf(p.id);
        // Preview the formula with zero noise until the simulation draws the real value.
        const preview=Object.hasOwn(st.gradeNoise||{},p.id)?st:{...st,gradeNoise:{[p.id]:0}};
        return slot>=0?computeLiveGradeFor(p,positions[slot],st.minutesPlayedMap[p.id]||0,preview):null;
    };
    return {
        match:fixtureProjection(match), phase:st.phase, label:st.label, date:st.dateISO, minute:getLiveClockInfo(st).clockDisplay,
        pause:st.isPaused, reason:st.pauseReason, speed:st.speed, halfWaiting:st.halfAudioWaiting,
        extraTime:Boolean(st.etStage), extraHalfDone:Boolean(st.etHalfDone), extraBreak:st.etBreak, penalties:Boolean(st.penState),
        playerStatus:(tactics?getClubPlayers():[]).map(p=>[p.id,{
            fitness:getLiveStamina(p.id),grade:liveGrade(p),yellow:st.yellowCardIds?.includes(p.id),red:st.sentOffIds?.includes(p.id),
            injured:st.injuredIds?.includes(p.id),subbed:st.subbedOutIds?.includes(p.id),
            unavailable:isPlayerUnavailable(p)
        }]),
        kickHeading:Boolean(st.teamTalkApplied), subUsed:st.subsUsed, maxSubs:st.maxSubs, autoPause:st.autoPause,
        alert:st.inAppAlert?{title:st.inAppAlert.title,minute:st.inAppAlert.minute,headline:st.inAppAlert.headline,detail:st.inAppAlert.detail}:null,
        penaltyPick:structuredClone(st.penState?.userPick||[]), talk:st.phase==='PREMATCH'?PRE_TALK_OPTIONS:st.phase==='HALFTIME'?TEAM_TALK_OPTIONS:st.etBreak?ET_TALKS:[],
        opponent:tactics&&match?((st.xiCache?.[match.homeId===GameState.activeClubId?match.awayId:match.homeId])||[]).map(p=>[p.pos,p.name]):[],
        selected:st.phase==='PREMATCH'?st.preTalk?.id:st.teamTalkId,
        events:st.tickerLog.slice(0,events).map(row=>({...row,club:getTickerClubLabel(row,st)?.name})),
        stats:classicMatchStatisticsHtml(stats,begun?st.metrics:null),
        scorers:match?matchReportScorersHtml(match,st.tickerLog):'',
        decision:match?matchReportDecisionHtml(match):'',
        conference:(tactics?Object.values(st.leaguesMatches).flat().filter(m=>m!==match).slice(0,40):[]).map(m=>{
            const score=getConfScore(m,getConfCurrentMinute(st));
            return [m.homeName,m.awayName,score.h,score.a];
        }),
        penalty:st.etBreak==='pens'?getUserPenaltyCandidates().map(p=>({id:p.id,name:p.name})):null
    };
}
function liveChoice(action, value) {
    if(!liveMatchState)return;
    const st=liveMatchState;
    switch(action){
        case 'toggle': if(!st.halfAudioWaiting)toggleLivePause(); break;
        case 'speed': if([1,2,4].includes(+value)&&!st.halfAudioWaiting&&!st.etBreak)setLiveSpeed(+value); break;
        case 'skip': if(!st.halfAudioWaiting&&!st.etBreak)skipLiveToNextBreak(); break;
        case 'pre': applyPreMatchTalk(value); break;
        case 'half': applyHalfTimeTeamTalk(value); break;
        case 'ex': applyEtTalk(value); break;
        case 'stop-audio': PackageAudio.skipHalf(); break;
        case 'alert': dismissLiveInAppAlert(); break;
        case 'auto-pause': st.autoPause=!st.autoPause; break;
    }
    SoundFX.syncAmbience();
    queueMatchUpdate();
}
function liveTacticControl(field,value) {
    const st=liveMatchState;
    if(!st||st.phase==='FULLTIME')return;
    if(field==='pressing'&&Object.hasOwn(PRESSING_LEVELS,value)){
        tacticCommand('pressing',value);
        addLiveTickerEntry(`${st.minute||0}'`,'system','coach',`📋 Umstellung: ${PRESSING_LEVELS[getPressing()].icon} Pressing ${PRESSING_LEVELS[getPressing()].label}.`);
    }else if(field==='tempo'&&Object.hasOwn(TACTICAL_FIELDS.tempo[1],value)){
        tacticCommand('field','tempo',value);
        addLiveTickerEntry(`${st.minute||0}'`,'system','coach',`Spieltempo geändert: ${TACTICAL_FIELDS.tempo[1][value]}.`);
    }else if(field==='preset'&&value!==''&&loadTacticPreset(Number(value),true)) {
        addLiveTickerEntry(`${st.minute||0}'`,'system','coach',`Taktikvorlage übernommen: ${TACTIC_PRESET_NAMES[value]}.`);
    }else if(['mentality','aggression','formation'].includes(field)) tacticCommand(field,value);
    queueMatchUpdate();
}
function liveSub(pitch,bench) {
    const st=liveMatchState;
    if(!st||st.phase==='FULLTIME'||!st.userMatch||!/^\d+$/.test(pitch)||!/^\d+$/.test(bench)||Number(pitch)>10||Number(bench)>=MAX_BENCH_SIZE)return;
    const player=getClubPlayers().find(p=>p.id===GameState.tactics.bench[Number(bench)]);
    if(!player||isPlayerUnavailable(player))throw Error('Dieser Spieler ist nicht einsatzberechtigt.');
    performManualLiveSub(Number(pitch),Number(bench));
    queueMatchUpdate();
}
function historyReports(){
    return (GameState.matchReports||[]).slice().reverse().map(r=>{
        const m=r.match;
        return {match:fixtureProjection(m), label:r.label||'Spieltag '+(r.matchday||''), date:r.date,
            cancelled:r.cancelled?.line, stats:classicMatchStatisticsHtml(r.stats,r.analysis?.metrics),
            decision:m?matchReportDecisionHtml(m):'', scorers:m?matchReportScorersHtml(m,r.highlights):'',
            events:(r.highlights||[]).map(h=>({minute:h.min,text:h.text,type:h.type})),grades:(r.grades||[]).map(row=>({...row,label:gradeLabel(row.grade)})),
            netBalance:r.netBalance};
    });
}
function cupScorers(comp){
    const totals=new Map();
    for(const round of comp.rounds)for(const match of round.matches){
        if(!match.played)continue;
        for(const event of match.events||[]){
            if(event.type!=='goal'||!event.playerName)continue;
            const club=event.side==='home'?match.homeId:match.awayId;
            // Stored live results only retain the scorer's name and side.
            const key=JSON.stringify([club,event.playerName]);
            if(!totals.has(key))totals.set(key,[event.playerName,getAnyClubName(club),0]);
            totals.get(key)[2]++;
        }
    }
    return [...totals.values()].sort((a,b)=>b[2]-a[2]);
}
function competitionChoices(){
    const leagues=Object.values(GameState.leagues).filter(l=>l.id!==NAT_LEAGUE_KEY);
    const counts=new Map();
    for(const l of leagues)counts.set(l.name,(counts.get(l.name)||0)+1);
    const labels=leagues.map(l=>{
        if(counts.get(l.name)===1)return l.name;
        const suffix=l.group||l.region||l.staffel||l.id;
        const same=leagues.filter(other=>other.name===l.name&&(other.group||other.region||other.staffel||other.id)===suffix);
        return l.name+' · '+suffix+(same.length>1?' ('+l.id+')':'');
    });
    return [...leagues.map((l,i)=>[l.id,labels[i]]),...Object.values(GameState.cups?.comps||{}).map(c=>['cup:'+c.id,c.name])];
}
function competitionDays(id){
    const cup=id.startsWith('cup:');
    const comp=cup?GameState.cups?.comps?.[id.slice(4)]:null;
    const source=cup?comp?.rounds:GameState.schedule[id]?.matchdays;
    const days=(source||[]).map((round,index)=>({
        key:String(index),label:round.name||round.matchday+'. Spieltag',date:round.date,
        matches:round.matches.map((m,i)=>({match:m,key:cup?`C:${comp.id}:${index}:${i}`:`L:${id}:${round.matchday}:${i}`}))
    }));
    if(!cup)for(const m of GameState.catchUps||[]){
        if(m.leagueId!==id||!m.date)continue;
        days.push({key:'catchup:'+m.md+':'+m.idx,date:m.date,label:'Nachholspiel · '+m.md+'. Spieltag',matches:[{match:m,key:''}]});
    }
    return days.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
}
function completedFixture(m){
    return !m.postponed&&Number.isFinite(m.homeGoals)&&Number.isFinite(m.awayGoals);
}
function competitions(id,own=false,section=''){
    const g=GameState,current=g.clubs[g.activeClubId]?.leagueId;
    const ownChoice=([key])=>key===current||
        (key.startsWith('cup:')&&g.cups.comps[key.slice(4)]?.teams.includes(g.activeClubId));
    const choices=competitionChoices().filter(choice=>!own||ownChoice(choice));
    if(!choices.some(([key])=>key===id))id=current;
    if(!id)return null;
    const cup=id.startsWith('cup:');
    const comp=cup?g.cups?.comps?.[id.slice(4)]:null;
    const source=section==='Tabelle'?[]:competitionDays(id);
    const days=source.map(d=>({...d,matches:d.matches
        .filter(({match})=>section==='Ergebnisse'?completedFixture(match):
          section==='Spielplan'?!completedFixture(match)&&!match.postponed:true)
        .map(({match,key})=>({...fixtureProjection(match),key}))})).filter(d=>d.matches.length||!section);
    const tableRows=section&&section!=='Tabelle'?[]:cup?(comp?.type==='euro'?computeEuroTable(comp):[]):computeLeagueStandings(id);
    const scorers=section&&section!=='Tabelle'?[]:cup?(comp?cupScorers(comp):[]):
        getLeagueTopScorers(id).map(p=>[p.name,getAnyClubName(p.clubId),p.seasonGoals]);
    return {id,choices,days,scorers,table:tableRows.map(row=>({...row,crest:clubCrestById(row.clubId,row.name)})),
        summary:section==='Wettbewerbe'?choices.map(([key,label])=>{
            const ownMatches=competitionDays(key).flatMap(d=>d.matches)
                .filter(({match})=>[match.homeId,match.awayId].includes(g.activeClubId));
            const played=ownMatches.filter(({match})=>completedFixture(match)).length;
            const done=key.startsWith('cup:')&&g.cups.comps[key.slice(4)]?.alive?.[g.activeClubId]===false;
            return {label,played,remaining:ownMatches.filter(({match})=>!completedFixture(match)&&!match.postponed).length,done};
        }):[]};
}
function competitionClub(id){
    const club=GameState.clubs[id]||getExtClub(id);
    if(!club)return null;
    return {name:club.name,crest:clubCrestById(id,club.name),league:competitionChoices().find(([key])=>key===club.leagueId)?.[1],
        players:getClubPlayers(id).map(p=>({name:p.name,pos:p.pos,age:p.age,nation:p.nat}))};
}
function competitionResult(id,key){
    const day=competitionDays(id).find(day=>day.matches.some(fixture=>fixture.key===key));
    const m=day?.matches.find(fixture=>fixture.key===key)?.match;
    if(!m||!completedFixture(m))return null;
    const saved=(GameState.matchReports||[]).slice().reverse().find(r=>r.key===key&&
        (r.date===day.date||(r.isCatchUp&&m.wasPostponed&&r.date>day.date&&r.date<=GameState.meta.currentDate))&&
        r.match?.homeId===m.homeId&&r.match?.awayId===m.awayId&&r.match?.homeGoals===m.homeGoals&&r.match?.awayGoals===m.awayGoals);
    const events=saved?.highlights?.length?saved.highlights.map(h=>({minute:h.min,text:h.text,type:h.type})):
        (m.events||[]).map(ev=>({minute:ev.minute,club:getAnyClubName(ev.side==='home'?m.homeId:m.awayId),
            type:ev.type,text:ev.text||[({goal:'Tor',sub:'Wechsel','card-yellow':'Gelbe Karte','card-red':'Rote Karte'})[ev.type],ev.playerName].filter(Boolean).join(' · ')}));
    return {match:fixtureProjection(m),decision:matchReportDecisionHtml(m),events:events.filter(e=>e.text),archived:Boolean(saved)};
}
function nationalCompetitions(nation,group) {
    const t=GameState.intl;
    if(!t)return null;
    const codes=NAT_CODES.filter(c=>!natIsBanned(c));
    const code=codes.includes(nation)?nation:intlFollowNat();
    const standings=(g,rule)=>natGroupTable(g.t,g.m,rule).map((r,i)=>[i+1,natName(r.c),r.sp,`${r.gf}:${r.ga}`,r.pts]);
    const results=t.results.filter(r=>r.h===code||r.a===code).map(r=>[r.d,natName(r.h),`${r.hg}:${r.ag}`,natName(r.a)]);
    for(const w of t.windows){
        if(w.done||!w.fx)continue;
        w.fx.forEach((day,k)=>{
            for(const [h,a] of day.filter(pair=>pair.includes(code)))results.push([w.d[k],natName(h),'–',natName(a)]);
        });
    }
    const groupData=t.quali?.groups.find(g=>g.n===group)||t.quali?.groups.find(g=>g.t.includes(code))||t.quali?.groups[0];
    const tour=t.tour;
    return {
        code,group:groupData?.n,choices:codes.map(c=>[c,natName(c)]),results,
        qualifying:groupData?{name:`${t.quali.comp}-Qualifikation ${t.quali.year}`,choices:t.quali.groups.map(g=>g.n),
            table:standings(groupData,'uefa'),fixtures:groupData.m.filter(m=>m[2]==null).map(([h,a])=>[natName(h),natName(a)])}:null,
        rankings:[...codes].sort((a,b)=>t.elo[b]-t.elo[a]).map((c,i)=>[i+1,natName(c),natConf(c),t.elo[c]]),
        history:t.history.map(h=>[`${h.comp} ${h.year}`,natName(h.winner),h.runnerUp?natName(h.runnerUp):'–']),
        nextYear:nextTournamentYear(getCurrentSeasonEndYear()),
        tour:tour?{name:tour.name,canPlay:natTourCanPlay(),canPlayOwn:Boolean(t.user&&natTourAlive(tour,t.user.nat)),
            nextStage:NAT_STAGE_LABEL[tour.stages[tour.stage]],winner:tour.winner?natName(tour.winner):null,hosts:tour.hosts.map(natName),
            groups:tour.groups.map(g=>[g.n,standings(g,tour.comp==='EM'?'uefa':'fifa')]),
            rounds:tour.stages.filter(s=>tour.res[s]||tour.ko[s]).map(s=>[
                NAT_STAGE_LABEL[s],natTourDate(tour,s),(tour.res[s]||tour.ko[s].map(([h,a])=>({h,a})))
                    .map(r=>[natName(r.h),r.hg===undefined?'–':`${r.hg}:${r.ag}${natKoSuffix(r)}`,natName(r.a)])
            ]),
            scorers:Object.entries(tour.scorers).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([key,n])=>[key.split('|')[0],natName(key.split('|')[1]),n])
        }:null
    };
}
function calendarMonth(year,month) {
    const iso=GameState.meta.currentDate||getCurrentGameDate();
    const current=fromISODate(iso);
    if(!Number.isInteger(year)||!Number.isInteger(month)){year=current.getFullYear();month=current.getMonth()}
    const first=new Date(year,month,1),last=new Date(year,month+1,0);
    const from=toISODate(first),to=toISODate(last);
    const matches=getUserMatchDates(from,to);
    const past=getPastResultsByDate();
    const days=[];
    const units={...TRAINING_UNITS};
    const training=[...(GameState.training?.lastReport?.days||[]),...getUpcomingTrainingDays(14)];
    const agenda=ensureAgenda();
    for(let i=1;i<=last.getDate();i++){
        const day=toISODate(new Date(year,month,i));
        const items=agenda.filter(item=>item.iso===day).map(item=>item.done&&item.result?`${item.title} · ${item.result}`:item.title);
        const camp=getCampForDate(day);
        if(camp)items.push('Trainingslager: '+camp.title);
        if(getIntlWindowOn(day))items.push('Länderspielpause');
        const window=getTransferWindow(day);
        const previous=getTransferWindow(toISODate(addDaysDate(fromISODate(day),-1)));
        if(window.open&&!previous.open)items.push(window.label+' geöffnet');
        if(day===window.closesISO)items.push(window.label+' schließt');
        for(const p of getBirthdaysOn(day))items.push(p.name+' hat Geburtstag');
        const f=matches[day]||past[day];
        if(f) items.unshift(f.text);
        const breakBooking=getBreakBookingOn(day)?.booking;
        if(breakBooking)items.push(breakBooking.title);
        const planned=training.find(d=>d.iso===day);
        if(planned)items.push([units[planned.am]?.label,units[planned.pm]?.label].filter(Boolean).join(' · '));
        days.push({date:day,day:i,items,today:day===iso});
    }
    return {year,month,offset:(first.getDay()+6)%7,days,today:iso,lastRun:structuredClone(GameState.meta.lastDayRun)};
}
let calendarFriendlyOffers=[];
function breakCalendar(){
    if(!['preseason','winter'].includes(GameState.meta.phase))return null;
    const b=getActiveBreak(),winter=b.key==='winter';
    const options={friendly:calendarFriendlyOffers,event:winter?WINTER_EVENTS:CLUB_EVENTS,camp:winter?WINTER_CAMPS:TRAINING_CAMPS};
    const today=GameState.meta.currentDate;
    const last=getBreakLastDayISO(b);
    const starts=[];
    for(let d=campAddDays(today,1);d<=last;d=campAddDays(d,1))starts.push(d);
    return {options,starts,winter,durations:CAMP_DURATIONS,focus:CAMP_FOCUS,intensity:CAMP_INTENSITY,
        weeks:b.data.weeks.map(w=>({week:w.week,label:w.label,completed:w.completed,summary:w.summary,booking:w.booking,
            dates:Array.from({length:6},(_,i)=>[i+1,campAddDays(getBreakWeekStartISO(b,w.week),i+1)]).filter(([,d])=>d>today)})),
        camps:ensureBreakCamps(b.data,b.key)};
}
function bookCalendarActivity(data){
    requireCareer();
    const b=breakCalendar();
    if(!b||matchBusy()||!Object.hasOwn(b.options,data.category))return;
    const tpl=b.options[data.template];
    if(!tpl)return;
    if(data.category==='camp'){
        if(!b.starts.includes(data.start)||!b.durations.includes(+data.duration)||!Object.hasOwn(b.focus,data.focus)||
            !Object.hasOwn(b.intensity,data.intensity))return;
        return bookCamp(tpl,data.start,+data.duration,data.focus,data.intensity);
    }
    const week=b.weeks.find(w=>w.week===+data.week&&!w.completed&&!w.booking);
    if(!week?.dates.some(([d])=>d===+data.dow))return;
    bookPreseasonActivity(week.week,{...tpl,dow:+data.dow,venue:data.venue==='away'?'away':'home',live:data.live!=='0'});
    return Boolean(getActiveBreak().data.weeks.find(w=>w.week===week.week)?.booking);
}
function calendarAgenda(iso) {
    const teamPlayers=getClubPlayers().filter(p=>!p.loanFrom).sort((a,b)=>a.contractUntil-b.contractUntil||b.rating-a.rating);
    const market=GameState.players.filter(p=>p.clubId!==GameState.activeClubId&&isOnTransferMarket(p)).sort((a,b)=>b.rating-a.rating).slice(0,40);
    const candidates=[...(GameState.staffOffers||[])].sort((a,b)=>b.quality-a.quality);
    const targets={own:teamPlayers.map(p=>[p.id,`${p.name} · ${p.pos}`]),
        market:market.map(p=>[p.id,`${p.name} · ${getAnyClubName(p.clubId)}`]),
        staff:candidates.map(p=>[p.id,`${p.name} · ${STAFF_ROLES[p.role]?.title||p.role}`])};
    return {blocked:agendaDayBlockReason(iso),editable:ensureAgenda().filter(a=>a.iso===iso&&!a.done).map(a=>[a.id,a.title]),
        types:Object.entries(AGENDA_TYPES).map(([key,t])=>({key,label:t.label,cost:t.cost,desc:t.desc,
            blocked:agendaTypeBlockReason(iso,key),targets:t.pick?targets[t.pick]:null}))};
}
function interviewProjection(){
    const st=interviewState;
    return st?{reporter:st.reporter,question:INTERVIEW_BANK[st.questions[st.idx]]?.q, choices:st.answers[st.idx]?.map(a=>a[1]),picked:st.picked,reaction:st.reaction,done:st.done}:null;
}
function showPendingCelebration(){queueMatchUpdate();return Boolean(GameState.pendingCelebrations?.length)}
function seasonFanEvents(){
    if(GameState.meta.phase!=='season')return null;
    const state=ensureSeasonEvents();
    return {mood:Math.round(getFanMood()),events:SEASON_FAN_EVENTS.map(event=>{
        const entries=state.booked.filter(entry=>entry.evId===event.id);
        const booked=entries.some(entry=>entry.status==='booked');
        const available=canBookSeasonEvent(event);
        return {...event,booked,done:entries.filter(entry=>entry.status==='done').length,
            reason:!booked&&!available.ok?available.reason:''};
    })};
}
export const matchOps={
    seasonFanEvents,
    seasonFanAction(action,id){
        requireClubAction();
        if(action==='book')bookSeasonFanEvent(id);
        if(action==='cancel')cancelSeasonFanEvent(id);
    },
    advance:advanceCareer, advanceLabel:careerAdvanceLabel, busy:matchBusy, prep:preparation, live:currentLive, livePhase:()=>liveMatchState?.phase, liveAlert:()=>liveMatchState?.inAppAlert, control:liveChoice,tactic:liveTacticControl,
    pauseForTactics(){
        const st=liveMatchState;
        if(st&&!st.isPaused&&['FIRST_HALF','SECOND_HALF'].includes(st.phase)){
            toggleLivePause();
            SoundFX.syncAmbience();
        }
    },
    swapLiveSlots(from,to){
        const st=liveMatchState;
        if(!st?.userMatch||st.phase==='FULLTIME'||from===to||![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<11))return;
        const lineup=GameState.tactics.lineup;
        [lineup[from],lineup[to]]=[lineup[to],lineup[from]];
        st.lockedRedSlots=st.lockedRedSlots.map(i=>i===from?to:i===to?from:i);
        if(st.phase==='PREMATCH')st.initialLineup=[...lineup];
        setStatus('Positionswechsel auf dem Platz durchgeführt.');
        queueMatchUpdate();
    },
    tournament(action){
        requireCareer();
        if(matchBusy()||!natTourCanPlay())return;
        if(action==='play'){
            const t=GameState.intl;
            if(!t.user||!natTourAlive(t.tour,t.user.nat))return;
            if(natTourUserPairing(t.tour)&&natLiveStartTour())return;
            const stage=t.tour.stages[t.tour.stage];
            const results=natPlayTourStage(false);
            results.label=NAT_STAGE_LABEL[stage];
            intlLastStageResults=results;
        }else if(action==='simulate'){
            natSimulateRestOfTournament(false);
            intlLastStageResults=null;
        }else return;
        saveGame();
        queueMatchUpdate();
    },
    sub:liveSub, pickPenalty(slot,id){
        if(liveMatchState?.etBreak!=='pens'||!(/^[0-4]$/.test(slot)))return;
        const p=getUserPenaltyCandidates().find(p=>String(p.id)===id);
        const ps=liveMatchState.penState;
        ps.userPick ||= [];
        ps.userPick=ps.userPick.map(x=>x===p?.id?null:x);
        ps.userPick[Number(slot)]=p?.id??null;
    }, reports:historyReports, competitions, competitionClub, competitionResult, nationalCompetitions, calendar:calendarMonth, calendarAgenda,
    addAgenda(iso,key,target){
        requireCareer();
        if(matchBusy()||!/^\d{4}-\d{2}-\d{2}$/.test(iso)||toISODate(fromISODate(iso))!==iso)return false;
        const type=calendarAgenda(iso).types.find(t=>t.key===key);
        if(!type||type.targets&&!type.targets.some(([id])=>String(id)===target))return false;
        const id=type.targets?.find(([id])=>String(id)===target)?.[0]??null;
        return addAgendaItem(iso,key,id);
    },
    removeAgenda(id){
        requireCareer();
        if(!matchBusy()&&ensureAgenda().some(a=>a.id===id&&!a.done))removeAgendaItem(id);
    },
    interview:interviewProjection, breakCalendar, bookCalendarActivity,
    openFriendlyCalendarOffers(){
        requireCareer();
        if(!matchBusy()&&['preseason','winter'].includes(GameState.meta.phase))
            calendarFriendlyOffers=getFriendlyOptionsForClub(GameState.meta.phase==='winter');
    },
    nationalFixture(){
        const c=GameState.natCtx;
        return c?{home:natName(c.h),away:natName(c.a),label:c.label,homeCode:c.h,awayCode:c.a,date:c.date,
            neutral:c.neutral,isHome:c.h===c.me}:null;
    },
    nationalFixtureAction(action){
        if(!GameState.natCtx||liveMatchState)return;
        if(action==='simulate')natCtxSimulate();
        if(action==='back'){
            natCtxExit();
            switchToView('intl');
            setStatus('Das Länderspiel wartet weiter.');
        }
    },
    breakAction(action,id){
        requireCareer();
        if(matchBusy()||!breakCalendar())return;
        if(action==='auto')autoPlanPreseason();
        if(action==='cancel')cancelPreseasonBooking(+id);
        if(action==='cancel-camp')cancelCamp(id);
    },
    celebration:()=>liveMatchState?null:structuredClone(GameState.pendingCelebrations?.[0]),
    dismissCelebration(){if(GameState.pendingCelebrations?.length){GameState.pendingCelebrations.shift();saveGame();queueMatchUpdate()}},
    interviewAction(n){
        const st=interviewState;
        if(!st)return;
        if(n===undefined){
            if(st.done)finishInterview();
            else if(st.picked!==null)nextInterviewStep();
        }else if(!st.done&&st.picked===null&&st.answers[st.idx]?.[n]){
            chooseInterviewAnswer(n);
        }
        queueMatchUpdate();
    },
    rotation(){if(!matchBusy()){applyRotationSuggestions(getRotationSuggestions());saveGame();queueMatchUpdate()}},
    coachLineup(){if(!matchBusy()){coTrainerLineup();queueMatchUpdate()}},
    careerOffers(){return {block:careerSwitchBlockReason(),offers:getCareerContractOffers().map(o=>({
        id:o.clubId,name:o.name,league:o.league,years:o.years,salary:formatMoneyShort(o.salary),goal:COACH_GOALS[o.goal]?.label
    }))}},
    async acceptOffer(id){
        const accepted=await acceptCareerOffer(id);
        if(!accepted.ok)throw Error(accepted.error);
        switchToView('office');
    },
    unlock(){SoundFX.unlock()},
    resumeAudio(){SoundFX.syncAmbience()},
    visibility(){
        if(document.hidden){SoundFX.syncAmbience();SoundFX.ctx?.suspend().catch(()=>{});}
        else if(SoundFX.enabled()){
            SoundFX.unlocked=false;
            SoundFX.ctx?.resume().catch(()=>{});
            SoundFX.syncAmbience();
        }
        queueMatchUpdate();
    }
};
