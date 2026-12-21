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
async function advanceCareer(mode) {
    requireCareer();
    const now=performance.now();
    if(advancing||now-lastAdvance<400||liveMatchState||interviewState) return;
    advancing=true;
    lastAdvance=now;
    try {
        if(!GameState.natCtx) await flush();
        if(GameState.natCtx) natCtxKickoff();
        else if(natLiveHasPending()) natLiveOpenNext();
        else if(mode==='prep'&&UI.currentView==='matchprep') startFromMatchPreparation();
        else startLiveMatchday();
        if(!liveMatchState&&!GameState.natCtx&&!interviewState) await flush();
    } finally {advancing=false;queueMatchUpdate()}
}
function fixtureProjection(m) {
    if(!m)return null;
    const home=GameState.clubs[m.homeId],away=GameState.clubs[m.awayId];
    return {
        homeId:m.homeId,awayId:m.awayId,homeName:m.homeName||getAnyClubName(m.homeId),awayName:m.awayName||getAnyClubName(m.awayId),
        homeCrest:home?clubCrestSource(home):null,awayCrest:away?clubCrestSource(away):null,
        homeGoals:m.homeGoals,awayGoals:m.awayGoals,pens:m.pens,et:m.et,neutral:m.neutral,
        kickoffTime:m.kickoffTime
    };
}
function careerAdvanceLabel() {
    if(GameState.natCtx)return 'Länderspiel starten';
    if(GameState.meta.phase==='preseason')return 'Vorbereitungswoche fortsetzen';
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
        fixture:nextMatch(club), week:UI.currentView==='weekplan', national:Boolean(GameState.natCtx),
        phase:GameState.meta.phase, status:getLineupStatus(), prediction, rotations:getRotationSuggestions(), warnings:getPrepWarnings().map(w=>w.t),
        prepMode:getSetting('matchPrep'), rank:table.findIndex(row=>row.clubId===club.id)+1,
        form:getRecentResultsOf(club.id), opponent:opponent?{
            name:opponent.name,rank:computeLeagueStandings(opponent.leagueId).findIndex(row=>row.clubId===other)+1,
            form:getRecentResultsOf(other),style:getAiCoachStyleInfo(other)?.label,
            stadium:getStadiumDisplayName(opponent)
        }:null,
        date:GameState.meta.currentDate, venue:getStadiumDisplayName(club),
        nextAction:careerAdvanceLabel()
    };
}
function currentLive() {
    const st=liveMatchState;
    if(!st)return null;
    const match=st.userMatch;
    const begun=st.minute>0&&st.phase!=='PREMATCH';
    const stats=begun?st.stats:null;
    return {
        match:fixtureProjection(match), phase:st.phase, label:st.label, date:st.dateISO, minute:getLiveClockInfo(st).clockDisplay,
        pause:st.isPaused, reason:st.pauseReason, speed:st.speed, halfWaiting:st.halfAudioWaiting,
        kickHeading:Boolean(st.teamTalkApplied), subUsed:st.subsUsed, maxSubs:st.maxSubs, autoPause:st.autoPause,
        alert:st.inAppAlert?{title:st.inAppAlert.title,text:st.inAppAlert.text}:null,
        penaltyPick:structuredClone(st.penState?.userPick||[]), talk:st.phase==='PREMATCH'?PRE_TALK_OPTIONS:st.phase==='HALFTIME'?TEAM_TALK_OPTIONS:st.etBreak?ET_TALKS:[],
        opponent:match?((st.xiCache?.[match.homeId===GameState.activeClubId?match.awayId:match.homeId])||[]).map(p=>[p.pos,p.name]):[],
        selected:st.phase==='PREMATCH'?st.preTalk?.id:st.teamTalkId,
        events:st.tickerLog.slice(0,100).map(row=>({...row,club:getTickerClubLabel(row,st)?.name})),
        stats:classicMatchStatisticsHtml(stats,begun?st.metrics:null),
        scorers:match?matchReportScorersHtml(match,st.tickerLog):'',
        decision:match?matchReportDecisionHtml(match):'',
        conference:Object.values(st.leaguesMatches).flat().filter(m=>m!==match).slice(0,40).map(m=>{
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
function competitions(id) {
    const g=GameState;
    const league=Object.values(g.leagues).filter(l=>l.id!=='__NAT').map(l=>[l.id,l.name]);
    const cups=Object.values(g.cups?.comps||{}).map(c=>['cup:'+c.id,c.name]);
    id=id||g.clubs[g.activeClubId]?.leagueId;
    if(id.startsWith('cup:')){
        const comp=g.cups?.comps?.[id.slice(4)];
        if(!comp)return null;
        return {id,choices:[...league,...cups],table:comp.type==='euro'?computeEuroTable(comp).map(row=>({...row,crest:clubCrestSource(g.clubs[row.clubId])})):[],
            days:comp.rounds.map(r=>({label:r.name,date:r.date,matches:r.matches.map(fixtureProjection)}))};
    }
    return {
        id,choices:[...league,...cups],scorers:getLeagueTopScorers(id).map(p=>[p.name,getAnyClubName(p.clubId),p.seasonGoals]),table:computeLeagueStandings(id).map(row=>({...row,crest:clubCrestSource(g.clubs[row.clubId])})),
        days:(g.schedule[id]?.matchdays||[]).map(r=>({label:r.matchday+'. Spieltag',date:r.date,matches:r.matches.map(fixtureProjection)}))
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
    const training=from<=iso&&iso<=to?getUpcomingTrainingDays(10):[];
    for(let i=1;i<=last.getDate();i++){
        const day=toISODate(new Date(year,month,i));
        const items=ensureAgenda().filter(item=>item.iso===day).map(item=>item.title);
        const f=matches[day]||past[day];
        if(f) items.unshift(f.text);
        const breakBooking=getBreakBookingOn(day)?.booking;
        if(breakBooking)items.push(breakBooking.title);
        const planned=training.find(d=>d.iso===day);
        if(planned)items.push([units[planned.am]?.label,units[planned.pm]?.label].filter(Boolean).join(' · '));
        days.push({date:day,day:i,items,today:day===iso});
    }
    return {year,month,offset:(first.getDay()+6)%7,days,today:iso};
}
function interviewProjection(){
    const st=interviewState;
    return st?{reporter:st.reporter,question:INTERVIEW_BANK[st.questions[st.idx]]?.q, choices:st.answers[st.idx]?.map(a=>a[1]),picked:st.picked,reaction:st.reaction,done:st.done}:null;
}
function showPendingCelebration(){queueMatchUpdate();return Boolean(GameState.pendingCelebrations?.length)}
export const matchOps={
    advance:advanceCareer, advanceLabel:careerAdvanceLabel, busy:matchBusy, prep:preparation, live:currentLive, control:liveChoice,tactic:liveTacticControl,
    sub:liveSub, pickPenalty(slot,id){
        if(liveMatchState?.etBreak!=='pens'||!(/^[0-4]$/.test(slot)))return;
        const p=getUserPenaltyCandidates().find(p=>String(p.id)===id);
        const ps=liveMatchState.penState;
        ps.userPick ||= [];
        ps.userPick=ps.userPick.map(x=>x===p?.id?null:x);
        ps.userPick[Number(slot)]=p?.id??null;
    }, reports:historyReports, competitions, calendar:calendarMonth, interview:interviewProjection,
    celebration:()=>liveMatchState?null:structuredClone(GameState.pendingCelebrations?.[0]),
    dismissCelebration(){if(GameState.pendingCelebrations?.length){GameState.pendingCelebrations.shift();saveGame();queueMatchUpdate()}},
    interviewAction(n){
        const st=interviewState;
        if(!st)return;
        if(st.done) finishInterview();
        else if(st.picked!==null) nextInterviewStep();
        else if(st.answers[st.idx]?.[n]) chooseInterviewAnswer(n);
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
        if(document.hidden){SoundFX.stopAmbience();SoundFX.ctx?.suspend().catch(()=>{});}
        else if(SoundFX.enabled()){
            SoundFX.unlocked=false;
            SoundFX.ctx?.resume().catch(()=>{});
            SoundFX.syncAmbience();
        }
        queueMatchUpdate();
    }
};
