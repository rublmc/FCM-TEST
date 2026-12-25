export const restOps={
    national(code,group){
        const t=GameState.intl;
        if(!t)return null;
        const u=t.user;
        const current=u?.nat||(NAT_CODES.includes(code)&&!natIsBanned(code)?code:intlFollowNat());
        const selected=new Set(t.userSquad||[]);
        const open=t.windows.find(w=>w.nominated&&!w.done);
        const candidates=u?natCandidates(current).concat((natIndex().byNat[current]||[]).filter(isPlayerInjured)):
            ((open?.called?.[current])||t.lastCalled?.[current]||[]).map(natPlayerById).filter(Boolean);
        const best=u?natBestXI(t.userSquad,natPreferredFormation(current)):null;
        const eleven=new Set((best?.xi||[]).map(p=>p.id));
        const pool=[...new Map(candidates.map(p=>[p.id,p])).values()];
        const eligible=pool.filter(p=>!u||!group||group==='ALL'||(group==='SEL'?selected.has(p.id):natGroupOf(p.pos)===group));
        eligible.sort((a,b)=>Number(selected.has(b.id))-Number(selected.has(a.id))||
            ['TW','DEF','MID','FWD'].indexOf(natGroupOf(a.pos))-['TW','DEF','MID','FWD'].indexOf(natGroupOf(b.pos))||
            natEffRating(b)-natEffRating(a));
        return {code:current,name:natName(current),manager:u?GameState.meta.managerName:t.coaches[current],user:structuredClone(u),
            next:open?.d[0],formation:best?.formation,tactic:t.userTactic||'bal',selected:selected.size,limit:natSquadLimit(),
            players:eligible.slice(0,group==='ALL'?70:120).map(p=>({id:p.id,name:p.name,pos:p.pos,age:p.age,nat:p.nat,
                rating:p.rating,club:natPlayerClubLabel(p),caps:p.virtual?null:p.caps||0,
                injured:!p.virtual&&isPlayerInjured(p),selected:selected.has(p.id),eleven:eleven.has(p.id)})),
            offers:(t.offers||[]).map(o=>({nat:o.nat,name:natName(o.nat),until:o.until}))};
    },
    nationalAction(action,value){
        requireClubAction();
        const t=GameState.intl;
        if(action==='follow'){
            if(!t.user&&NAT_CODES.includes(value)&&!natIsBanned(value))t.followNat=value;
        }else if(!t.user)return;
        else if(action==='tactic'&&['off','bal','def'].includes(value))t.userTactic=value;
        else if(action==='auto'){
            t.userSquad=autoNatSquad(t.user.nat,natSquadLimit(),0);
            natSyncOpenWindowSquad();
        }else if(action==='clear')t.userSquad=[];
        else if(action==='resign')intlUserLeaves('resign');
        else if(action==='pick'){
            const id=t.userSquad.find(p=>String(p)===value);
            if(id!==undefined)t.userSquad=t.userSquad.filter(p=>p!==id);
            else{
                if(t.userSquad.length>=natSquadLimit())throw Error('Der Nationalkader ist voll.');
                const p=natCandidates(t.user.nat).find(p=>String(p.id)===value);
                if(!p||isPlayerInjured(p))return;
                t.userSquad.push(p.id);
            }
            natSyncOpenWindowSquad();
        }
        saveClubChange();
    },
    office(){
        const c=ensureCareerInitialized(),m=getBoardMeetingState(),d=getActiveCareerTeamDecision();
        const now=GameState.meta.tick||0;
        const hasYouth=getClubPlayers().some(p=>(p.age||25)<=21);
        return {manager:GameState.meta.managerName,club:managedClub().name,season:GameState.meta.season,
            contract:structuredClone(ensureCoachInitialized()),profile:careerProfile(c),expectation:ensureCareerSeasonExpectation()?.rank,board:structuredClone(GameState.board),
            identity:structuredClone(getClubIdentityProfile()),career:structuredClone(c),
            meeting:structuredClone(m),options:m.active||(m.lastTick!==null&&now-m.lastTick<8)||GameState.meta.phase!=='season'?[]:getBoardMeetingOptions().map(o=>({...o,blocked:o.key==='youth'&&!hasYouth})),
            decision:d?{players:d.players.map(p=>p.name)}:null};
    },
    press(){
        requireCareer();
        ensureBoardPress();
        return {mood:getPressMoodInfo(GameState.press.mood).label,moodValue:GameState.press.mood,
            entries:GameState.inbox.flatMap((m,index)=>m.action?.type==='newspaper'?
                [{index,date:m.date,title:m.title,read:m.read,kicker:m.action.kicker}]:[]).slice(0,8)};
    },
    archive(){
        requireCareer();
        const c=ensureChronicle();
        const players=Object.values(c.players);
        return {since:c.since,seasons:structuredClone(c.seasons),records:structuredClone(c.records),
            totals:careerArchiveTotals(c.seasons),best:{...c.best},streak:{...c.streak},matches:c.matches,
            legends:getClubLegends(c),stories:structuredClone(c.stories),season:GameState.meta.season,
            scorers:players.filter(p=>p.g>0).sort((a,b)=>b.g-a.g||a.a-b.a).slice(0,10),
            appearances:players.filter(p=>p.a>0).sort((a,b)=>b.a-a.a).slice(0,10)};
    },
    officeAction(action,value){
        requireClubAction();
        if(action==='board')return startBoardMeeting(value);
        if(action==='team')return resolveCareerTeamDecision(value);
        return false;
    }
};
