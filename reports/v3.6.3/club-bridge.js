const clubSponsorSlots={main:'Trikotsponsor',boards:'Bandenwerbung',kit:'Ausrüster',naming:'Stadionnamensrechte'};
const managedClub=()=>GameState.clubs[GameState.activeClubId];
const playerById=id=>GameState.players.find(p=>String(p.id)===String(id));
const saveClubChange=()=>{saveGame();queueMatchUpdate()};
function requireClubAction(){
    requireCareer();
    if(matchBusy())throw Error('Diese Vereinsaktion ist erst nach der Begegnung möglich.');
}
function clubIdentity(clubId){
    const name=clubId==='free'?'Vereinslos':getAnyClubName(clubId);
    return {club:name,crest:clubCrestById(clubId,name)};
}
function projectClubPlayer(p){
    return {id:p.id,name:p.name,pos:p.pos,age:p.age,rating:p.rating,...clubIdentity(p.clubId),free:p.clubId==='free',own:p.clubId===GameState.activeClubId,
        fee:calculateTransferFee(p),value:calculateMarketValue(p),salary:p.salary,until:p.contractUntil,nat:p.nat,
        listed:p.transferListed,asking:p.askingMult||1,listedForSale:isOnTransferMarket(p),canTransfer:!p.loanFrom&&!p.pendingMove,loanFrom:p.loanFrom,
        loanUntil:p.loanUntil,loanShare:p.loanShare,loanOption:p.loanOption};
}
function financeProjection(){
    const f=ensureFinanceLedger();
    return {budget:managedClub().budget,labels:Object.fromEntries(Object.entries(FINANCE_CATEGORIES).map(([k,v])=>[k,v.label])),ledger:structuredClone(f),plan:buildClubFinancePlan(),status:getFinanceStatus(),
        prior:structuredClone(f.lastSeason),staff:getStaffAnnualCost(),payroll:getUserPayroll(),
        costs:getAnnualOperatingCosts(GameState.activeClubId),credit:structuredClone(ensureCredit()),limit:getCreditLimit(),
        rate:getCreditRate(),embargo:isTransferEmbargo(),history:structuredClone(GameState.transferHistory||[])};
}
function stadiumProjection(){
    const c=managedClub(),st=c.stadium,project=GameState.stadiumProject;
    return {stadium:core.snapshot().stadium,colors:getClubColors(c.id),facilities:structuredClone(st),forecast:calculateStadiumForecast(c),
        upkeep:getStadiumUpkeep(c),limit:getStadiumMaxCapacity(c),project:project?{...structuredClone(project),...getStadiumProjectInfo(project)}:null,
        offers:STADIUM_UPGRADES.map(u=>({id:u.id,desc:u.desc,...getUpgradeOffer(c,u)})),budget:c.budget};
}
function scoutProjection(){
    const s=ensureScouting();
    return {quality:scoutQuality(),max:scoutMaxJobs(),jobs:s.jobs.map(j=>({...j,label:j.type==='player'?j.name:describeScoutCrit(j.crit)})),
        countries:[...new Set(Object.values(GameState.leagues).map(l=>l.country||'DE'))].sort().map(c=>[c,COUNTRY_LABELS[c]||c]),
        positions:Object.keys(POS_ORDER).sort((a,b)=>POS_ORDER[a]-POS_ORDER[b]),
        reports:Object.entries(s.reports).flatMap(([id,report])=>{const p=playerById(id);return p?[{...report,id,name:p.name}]:[];}).reverse(),
        shortlist:getScoutShortlist().map(playerById).filter(Boolean).map(p=>projectClubPlayer(p)),
        results:s.results.map(r=>({date:r.date,label:describeScoutCrit(r.crit),players:r.ids.map(playerById).filter(Boolean).map(p=>projectClubPlayer(p))}))};
}
function youthScoutBlock(){
    if((GameState.youthAcademy?.players?.length||0)>=YOUTH_TEAM_MAX)return 'Der Jugendkader ist voll.';
    if(managedClub().budget<250000)return 'Für die Talentsichtung fehlen Mittel. Kosten 250.000 €.';
    return '';
}
function academyProjection(){
    const a=GameState.youthAcademy,n=ensureNlz(),league=a?.league;
    const next=n.level<5?getNlzInfo(n.level+1):null;
    const target=n.build&&getNlzInfo(n.build.to);
    const blocked=!next?'Höchste Ausbaustufe erreicht.':isTransferEmbargo()?'Bei kritischer Finanzlage ist kein Ausbau möglich.':
        managedClub().budget<next.cost?'Für den Ausbau fehlen Mittel.':'';
    return {limit:YOUTH_TEAM_MAX,scoutBlocked:youthScoutBlock(),facility:{...getNlzInfo(),level:n.level,
        build:n.build?{...n.build,cost:target.cost,monthly:target.monthly}:null,next,blocked},
        players:(a?.players||[]).map(y=>({id:y.id,name:y.name,nat:y.nat,pos:y.pos,age:y.age,rating:y.rating,potential:y.potential,
            fee:y.fee,plan:y.plan,plans:Object.entries(YOUTH_PLAN_LABELS),apps:y.apps,minutes:y.minutes,goals:y.goals,history:y.history,blocked:getYouthPromotionBlock(y)})),
        league:league?getYouthStandings(league):[],staff:structuredClone(GameState.staff||{})};
}
function staffProjection(){
    const offers=GameState.staffOffers||[];
    return Object.entries(STAFF_ROLES).map(([id,r])=>({id,label:r.title,description:r.desc,
        employee:structuredClone(GameState.staff?.[id]),
        offers:offers.filter(o=>o.role===id).map(o=>({...o,blocked:isNegoBlocked('staff:'+o.id)}))}));
}
function sponsorProjection(){
    ensureSponsorOffersInitialized();ensureKitOffers();ensureNamingOffers();
    const s=GameState.sponsors;
    return {slots:Object.entries(clubSponsorSlots).map(([id,label])=>({id,label,deal:structuredClone(s[id]),
        penalty:getSponsorTerminationPenalty(id),offers:structuredClone(s[sponsorPoolKey(id)]||[])})),share:getSponsorSeasonShare()};
}
function marketProjection(criteria){
    const view=criteria||{};
    const search=!view.mode||view.mode==='Spielersuche';
    const own=!view.mode||['Verträge','Leihen','Verhandlungen'].includes(view.mode);
    const deals=!view.mode||view.mode==='Verhandlungen';
    const loans=!view.mode||view.mode==='Leihen';
    const list=view.watch?getScoutShortlist().map(playerById).filter(Boolean):search?getMarketFilteredPlayers({
        marketNameSearch:view.query,marketScope:view.scope,marketAgeMin:view.minAge,marketAgeMax:view.maxAge,
        marketMinRating:view.minRating,marketMaxFee:view.maxFee,marketContractMax:view.contract,
        marketExactPos:view.pos,marketPosFilter:'ALL',marketStatus:view.status,marketLeague:view.league,
        marketNat:view.nation,marketSortBy:view.sort
    }).rows.map(row=>row.p):[];
    const page=Math.max(0,Math.min(Math.floor((list.length-1)/40),Math.floor(Number(view.page)||0)));
    return {total:list.length,page,players:list.slice(page*40,page*40+40).map(p=>projectClubPlayer(p)),window:getTransferWindow(),
        filters:search?{positions:Object.entries(MARKET_POS_LABELS),leagues:Object.values(GameState.leagues).filter(l=>l.id!=='__NAT').map(l=>[l.id,l.name]),
            nations:[...new Set(GameState.players.map(p=>p.nat).filter(code=>typeof code==='string'&&Object.hasOwn(NATIONS,code)))].sort().map(n=>[n,nationality(n).name]),
            years:[0,1,2,3].map(i=>getCurrentSeasonEndYear()+i)}:null,
        today:GameState.meta.currentDate||getCurrentGameDate(),own:(own?getClubPlayers():[]).map(p=>projectClubPlayer(p)),pending:(deals?getPendingTransfers():[]).map(pt=>({...pt,name:playerById(pt.playerId)?.name})),
        offers:(deals?GameState.transferOffers||[]:[]).filter(o=>o.status==='open').map(o=>({...o,buyer:getAnyClubName(o.clubId),player:playerById(o.playerId)?.name})),
        loans:loans?[...getLoanedInPlayers().map(p=>({...projectClubPlayer(p),loanClub:clubIdentity(p.loanFrom),direction:'Ausgeliehen'})),
            ...getLoanedOutPlayers().map(p=>({...projectClubPlayer(p),loanClub:clubIdentity(p.clubId),direction:'Verliehen'}))]:[]};
}
function clubPlayerProjection(id){
    const p=playerById(id);
    if(!p)return null;
    const scout=ensureScouting(),knowledge=getScoutedPotential(p);
    return {...projectClubPlayer(p),potential:knowledge,report:scout.reports[p.id],watch:getScoutShortlist().includes(p.id),
        canScout:getScoutLevel(p)<2&&!scout.jobs.some(j=>j.pid===p.id),scoutCost:scoutPlayerCost(p),
        blocked:p.clubId===GameState.activeClubId?contractExtensionBlockReason(p):null,transferBlocked:isTransferBlocked(p.id)};
}
export const clubOps={
    finance:financeProjection,stadium:stadiumProjection,sponsors:sponsorProjection,academy:academyProjection,
    scouts:scoutProjection,market:marketProjection,player:clubPlayerProjection,staff:staffProjection,
    action(action,id,values={}){
        requireClubAction();
        const c=managedClub(),p=playerById(id);
        switch(action){
          case 'stadium-build':{
            const upgrade=STADIUM_UPGRADES.find(u=>u.id===id);
            if(!upgrade||GameState.stadiumProject)throw Error('Es läuft bereits ein Stadion-Bauprojekt.');
            const quote=getUpgradeOffer(c,upgrade);
            if(quote.blocked)throw Error(quote.blocked);
            if(c.budget<quote.cost)throw Error('Nicht genügend Budget für diesen Ausbau.');
            const project=startStadiumProject(c,upgrade);
            if(!project)return;
            addInbox('🏗️',`Bauauftrag erteilt: ${quote.title}`,
                `Baubeginn ${formatGameDate(project.startISO,true)}. Fertigstellung voraussichtlich ${formatGameDate(project.etaISO,true)}. Kosten: ${formatMoneyShort(quote.cost)}.`,'stadium');
            break;
          }
          case 'ticket':{
            const price=Number(id);
            if(!Number.isInteger(price)||price<10||price>70)return;
            c.stadium.ticketPrice=price;
            break;
          }
          case 'credit':
            if(Number.isSafeInteger(+values.amount)&&[1,2,3,4].includes(+values.years))takeCredit(+values.amount,+values.years);
            return;
          case 'repay':repayCreditEarly();return;
          case 'nlz':startNlzUpgrade();return;
          case 'youth-plan':{
            const prospect=GameState.youthAcademy?.players.find(y=>y.id===id);
            if(!prospect||!Object.hasOwn(YOUTH_PLAN_LABELS,values.plan))return;
            prospect.plan=values.plan;
            break;
          }
          case 'youth-scout':
            if(youthScoutBlock())throw Error(youthScoutBlock());
            if(bookMoney('youth',-250000)){
                const added=ensureYouthPool(true);
                setStatus(`${added.length} Jugendtalente gescoutet (−250k €).`);
            }
            break;
          case 'scout':
            if(p&&p.clubId!==c.id)startScoutPlayer(p.id);
            return;
          case 'search':{
            const crit={pos:values.pos,maxAge:+values.age,maxFee:+values.fee,region:values.region};
            if(!['ALL',...Object.keys(POS_ORDER)].includes(crit.pos)||![19,21,23,26,30,40].includes(crit.maxAge)||
                ![0,500000,1000000,3000000,8000000,20000000].includes(crit.maxFee)||
                !['ALL',...Object.values(GameState.leagues).map(l=>l.country||'DE')].includes(crit.region))return;
            startScoutSearch(crit);
            return;
          }
          case 'watch':if(p&&p.clubId!==c.id)toggleScoutShortlist(p.id);break;
          case 'list':
            if(!p||p.clubId!==c.id||p.loanFrom||getPendingFor(p.id)||![0.8,0.9,1,1.1,1.2,1.3].includes(+values.asking))return;
            setTransferListed(p,!p.transferListed,+values.asking);
            break;
          case 'quick-sell':
            if(p&&p.clubId===c.id&&!p.loanFrom&&!getPendingFor(p.id)&&getClubPlayers().length>MIN_SQUAD_SIZE&&confirm(`${p.name} für ${formatMoneyShort(getQuickSalePrice(p))} anbieten?`)){
                const sale=quickSellPlayer(p);
                if(!sale)throw Error('Der Verkauf konnte nicht abgeschlossen werden.');
            }
            break;
          case 'reject':
            if((GameState.transferOffers||[]).some(o=>o.id===id&&o.status==='open'))rejectTransferOffer(id);break;
          case 'option':
            if(p&&isLoanedIn(p))exerciseLoanOption(p);
            break;
          case 'lend':
            if(p&&p.clubId===c.id&&[0.5,0.75,1].includes(+values.share)){
                const res=loanOutPlayer(p,+values.share);
                if(res&&!res.ok)throw Error(res.msg||'Die Leihe ist derzeit nicht möglich.');
            }
            break;
          default:return;
        }
        saveClubChange();
    }
};

const clubSubmit={
    transfer:submitTransfer,transferFee:submitTransferFee,sale:submitSale,contract:submitContract,
    loan:submitLoan,loanPlayer:submitLoanPlayer,youth:submitYouth,sponsor:submitSponsor,staff:submitStaff,coach:submitCoach
};
function sponsorAction(action,slot,id){
    const c=managedClub(),s=GameState.sponsors;
    if(action==='refresh'){
        if(Object.keys(clubSponsorSlots).every(key=>s[key]))return;
        if(c.budget<100000)throw Error('Nicht genügend Budget für die Agentur-Gebühr (100.000 €).');
        bookMoney('other',-100000);
        activeNegotiation=null;
        ensureSponsorOffersInitialized(true);
        if(s.kit)s.offersKit=[];
        s.offersNaming=s.naming?[]:generateNamingOffers();
        saveClubChange();return;
    }
    if(!Object.hasOwn(clubSponsorSlots,slot))return;
    const pool=sponsorPoolKey(slot),deal=s[slot];
    if(action==='terminate'){
        if(!deal)return;
        const penalty=getSponsorTerminationPenalty(slot);
        if(!confirm(`Vertrag mit ${deal.name} bis ${deal.untilYear} kündigen? Vertragsstrafe: ${formatMoneyShort(penalty)}.`))return;
        bookMoney('sponsors',-penalty);
        s[slot]=null;
        if(slot==='naming'){changeFanMood(3,'Alter Stadionname ist zurück');s.offersNaming=[];ensureNamingOffers();}
        else s[pool]=decorateSponsorOffers(generateSponsorOffersForSlot(slot));
        addInbox('✂️',`Sponsorvertrag gekündigt: ${deal.name}`,
            `Der Vertrag mit ${deal.name} wurde vorzeitig beendet. Vertragsstrafe: ${formatMoneyShort(penalty)}. Neue Angebote für den freien Platz liegen vor.`,'sponsor');
        saveClubChange();return;
    }
    const offer=action==='renew'?createSponsorRenewalOffer(slot):(s[pool]||[]).find(o=>o.id===id);
    if(!offer||(deal&&!offer.renewalOf))return;
    const max=action==='renew'?Math.max(1,negoRandomReservation(1,1.15)+(getSponsorFormFactor()-1)*0.5):
        negoRandomReservation(1.02,1.24)+(offer.style==='Erfolg'?0.04:0);
    negoStart({kind:'sponsor',voice:'sponsor',key:'sponsor:'+offer.name,targetId:offer.id,
        name:offer.name,reservation:1/max,maxReservation:1,extra:{slot}});
}
const negotiationDrafts=new WeakMap();
function dealForm(){
    const n=activeNegotiation;
    if(!n)return null;
    const p=playerById(n.targetId), x=n.extra, end=getCurrentSeasonEndYear();
    const choice=(key,label,options,initial)=>({key,label,options:options.map(v=>Array.isArray(v)?v:[v.value,v.label]),initial});
    const number=(key,label,values,initial,formatter=value=>String(value))=>choice(key,label,values.map(v=>[v,formatter(v)]),initial);
    const money=(key,label,values,initial)=>number(key,label,values,initial,formatMoneyShort);
    const contract=p&&['contract','transfer'].includes(n.kind);
    let form=[], details=[];
    if(contract){
        const years=n.kind==='contract'?[1,2,3,4]:[2,3,4];
        form=[number('nego-years','Laufzeit',years,n.sel.years??(n.kind==='contract'?2:3),v=>`${v} J. · bis ${end+v}`),
            choice('nego-salary','Gehalt pro Jahr',SALARY_STEPS.map(s=>[s.value,formatMoneyShort(salaryForStep(p,s.value))]),n.sel.salary??1),
            money('nego-bonus','Handgeld',[0,250000,750000,1500000,3000000],n.sel.bonus??0)];
        if(x.asking>0)details.push('Ablöserichtwert '+formatMoneyShort(x.asking));
    }else if(n.kind==='transferFee'){
        form=[choice('nego-fee','Ablöse',FEE_STEPS.map(s=>[s.value,formatMoneyShort(feeForStep(x.askingFee,s.value))]),n.sel.fee??1)];
    }else if(n.kind==='sale'){
        const o=(GameState.transferOffers||[]).find(o=>o.id===x.offerId);
        if(o)form=[choice('nego-sale-demand','Ablöse',SALE_DEMAND_STEPS.map(s=>
            [s.value,formatMoneyShort(Math.round(o.fee*s.value/50000)*50000)]),n.sel.demand??1)];
    }else if(n.kind==='loan'){
        form=[choice('nego-loan-fee','Leihgebühr',LOAN_FEE_STEPS.map(s=>[s.value,formatMoneyShort(loanFeeForStep(x.baseFee,s.value))]),n.sel.fee??1),
            choice('nego-loan-share','Gehaltsanteil',LOAN_SHARE_STEPS,n.sel.share??1),
            choice('nego-loan-option','Kaufoption',LOAN_OPTION_STEPS,n.sel.option??0)];
    }else if(n.kind==='loanPlayer'){
        form=[choice('nego-loanp-raise','Gehaltszulage',LOAN_RAISE_STEPS,n.sel.raise??0),
            money('nego-loanp-bonus','Leihprämie',LOAN_BONUS_STEPS,n.sel.bonus??0)];
    }else if(n.kind==='sponsor'){
        const slot=x.slot;
        const offer=(GameState.sponsors[sponsorPoolKey(slot)]||[]).find(o=>o.id===n.targetId);
        form=[choice('nego-sp-demand','Forderung',SPONSOR_DEMAND_STEPS,n.sel.demand??1),
            number('nego-sp-years','Laufzeit',slot==='naming'?[2,3,5]:[1,2,3],n.sel.years??2,v=>`${v} J.`)];
        if(slot==='kit')form.push(choice('nego-sp-share','Fanartikel-Erlösanteil',KIT_SHARE_STEPS,n.sel.share??0.1));
        if(offer)details=[clubSponsorSlots[slot],'Fix '+formatMoneyShort(offer.perMatch),'Antritt '+formatMoneyShort(offer.signOnBonus),
            'Siegprämie '+formatMoneyShort(offer.winBonus),offer.stadiumName];
    }else if(n.kind==='coach'){
        const base=Math.max(ensureCoachInitialized().untilYear,end);
        form=[choice('nego-coach-salary','Gehalt pro Jahr',COACH_SALARY_STEPS.map(s=>
            [s.value,formatMoneyShort(Math.round(n.extra.market*s.value/10000)*10000)]),n.sel.salary??1),
            number('nego-coach-years','Verlängerung',[1,2,3,4],n.sel.years??2,v=>`+${v} J. · bis ${base+v}`),
            choice('nego-coach-goal','Saisonziel',Object.entries(COACH_GOALS).map(([k,v])=>[k,v.label]),n.sel.goal||'mid')];
    }else if(n.kind==='staff'){
        const candidate=GameState.staffOffers.find(o=>o.id===n.targetId);
        if(candidate){
            form=[choice('nego-staff-salary','Gehalt pro Jahr',STAFF_SALARY_STEPS.map(s=>
                [s.value,formatMoneyShort(Math.round(candidate.salary*s.value/10000)*10000)]),n.sel.salary??1),
                number('nego-staff-years','Laufzeit',[1,2,3],n.sel.years??candidate.prefYears??2,v=>`${v} J.`)];
            details=[STAFF_ROLES[candidate.role].title,`${candidate.quality} Sterne`];
        }
    }else if(n.kind==='youth'){
        const y=GameState.youthAcademy.players.find(y=>y.id===x.yid);
        if(y){
            form=[choice('nego-ysalary','Gehalt pro Jahr',SALARY_STEPS.filter(s=>s.value<=1.3).map(s=>
                [s.value,formatMoneyShort(Math.round(y.salary*s.value/10000)*10000)]),n.sel.salary??1),
                number('nego-yyears','Laufzeit',[2,3,4,5],n.sel.years??3,v=>`${v} J.`)];
            details=[`Ausbildungsgebühr ${formatMoneyShort(y.fee)}`];
        }
    }
    const bid=/Bid$/.test(n.kind);
    if(bid)details.push(formatMoneyShort(x.fee),...(x.rivals||[]).map(r=>r.name));
    const draft=negotiationDrafts.get(n);
    if(draft)for(const field of form)if(Object.hasOwn(draft,field.key))field.initial=draft[field.key];
    return {name:n.name,kind:n.kind,status:n.status,log:structuredClone(n.log),quote:n.opening,
        result:n.extra.resultTxt,form,details:details.filter(Boolean),bid};
}
function contractStart(p){
    if(!p||p.clubId!==GameState.activeClubId)return;
    const why=contractExtensionBlockReason(p);
    if(why)throw Error(why);
    negoStart({kind:'contract',voice:'player',key:'player:'+p.id,targetId:p.id,name:p.name,reservation:computePlayerReservation(p,'contract')});
}
function dealBid(action){
    const n=activeNegotiation,x=n?.extra;
    if(!n||!['loanBid','transferBid'].includes(n.kind)||n.status!=='open')return;
    const transfer=n.kind==='transferBid',c=managedClub(),p=playerById(n.targetId);
    if(!p)return;
    if(action==='withdraw'){
        blockNego((transfer?'club:':'loan:')+n.targetId,3);
        activeNegotiation=null;
        setStatus(`Du hast dich aus dem Bieterkampf um ${n.name} zurückgezogen.`);
    }else if(action==='raise'){
        const fee=transfer?(x.asking>0?roundFee(x.asking*0.10):0):roundFee(x.baseFee*0.10);
        if(c.budget<(transfer?getSigningTotalCost(x.fee+fee,x.bonus):x.fee+fee+x.bonus))throw Error('Nicht genügend Budget zum Nachbessern.');
        x.fee+=fee;
        if(transfer){
            const salary=Math.round(x.marketSalary*0.10/10000)*10000;
            x.salary+=salary;
            if(x.asking<=0)x.bonus+=salary;
        }else x.raise=Math.min(0.5,x.raise+0.10);
        x.raises++;
        escalateRivals(x.rivals,transfer?x.asking:x.baseFee,0.50);
    }else if(action==='wait'){
        if(c.budget<(transfer?getSigningTotalCost(x.fee,x.bonus):x.fee+x.bonus))throw Error('Dein Budget reicht nicht mehr aus.');
        if(transfer)resolveTransferBid(p);else resolveLoanBid(p);
    }
    saveClubChange();
}
Object.assign(clubOps,{
    negotiation:dealForm,
    draft(key,value){
        const n=activeNegotiation;
        if(!n||n.status!=='open'||!dealForm().form.some(f=>f.key===key&&f.options.some(([option])=>String(option)===value)))return;
        const draft=negotiationDrafts.get(n)||{};
        draft[key]=value;
        negotiationDrafts.set(n,draft);
    },
    decide(action,id,value){
        requireClubAction();
        const p=playerById(id);
        switch(action){
          case 'contract':contractStart(p);break;
          case 'coach':startCoachNegotiation();break;
          case 'buy':
            if(p&&p.clubId!==GameState.activeClubId&&!p.pendingMove&&!p.loanFrom&&!getPendingFor(p.id)&&!isTransferBlocked(p.id)&&!checkTransferEmbargo(p)){
                if(getClubPlayers().length>=MAX_SQUAD_USER)throw Error('Der Kader ist voll.');
                if(confirmBoardBudgetForFee(calculateTransferFee(p),`Ablöse für ${p.name}`))startTransferNegotiation(p);
            }
            break;
          case 'loan':
            if(!p||p.clubId==='free'||p.clubId===GameState.activeClubId||p.loanFrom||p.pendingMove||getPendingFor(p.id))return;
            if(checkTransferEmbargo(p))return;
            if(getClubPlayers().length>=MAX_SQUAD_USER)throw Error('Der Kader ist voll.');
            if(isNegoBlocked('loan:'+p.id)||isNegoBlocked('loanp:'+p.id)||isTransferBlocked(p.id))
                throw Error('Der Spieler oder sein Verein ist vorerst nicht gesprächsbereit.');
            if(!playerAcceptsLoanMove(p)){
                blockNego('loan:'+p.id,3);
                saveClubChange();
                throw Error(`${p.name} hat kein Interesse daran, zu einem schwächeren Verein ausgeliehen zu werden.`);
            }
            startLoanNegotiation(p);
            break;
          case 'sale':startSaleNegotiation(id);break;
          case 'youth':{
            const y=GameState.youthAcademy?.players.find(y=>y.id===id);
            if(y&&!getYouthPromotionBlock(y)&&!isNegoBlocked('youth:'+id))startYouthNegotiation(y);
            break;
          }
          case 'staff':{
            const candidate=GameState.staffOffers.find(o=>o.id===id);
            if(candidate&&!GameState.staff[candidate.role]&&!isNegoBlocked('staff:'+id))negoStart({
                kind:'staff',voice:'staff',key:'staff:'+id,targetId:id,name:candidate.name,
                reservation:negoRandomReservation(0.90,1.08)+0.02*(candidate.quality-3)
            });
            break;
          }
          case 'staff-fire':{
            const current=GameState.staff[id];
            if(!current||!Object.hasOwn(STAFF_ROLES,id))return;
            const cost=getStaffSeverance(current);
            if(!confirm(`${current.name} entlassen? Abfindung: ${formatMoneyShort(cost)}.`))return;
            bookMoney('staff',-cost);
            GameState.staff[id]=null;
            const fresh=refreshStaffApplicants(id);
            addInbox(STAFF_ROLES[id].icon,`${STAFF_ROLES[id].title} entlassen`,
                `${current.name} wurde freigestellt. Abfindung: ${formatMoneyShort(cost)}. ${fresh.length} Kandidaten haben sich gemeldet.`,'staff');
            saveClubChange();break;
          }
          case 'intl-accept':
            if(intlAcceptOffer(id))saveClubChange();break;
          case 'intl-decline':
            if(GameState.intl.offers.some(o=>o.nat===id)){intlDeclineOffer(id);saveClubChange();}break;
          case 'sponsor':sponsorAction('open',id,value);break;
          case 'sponsor-renew':sponsorAction('renew',id);break;
          case 'sponsor-end':sponsorAction('terminate',id);break;
          case 'sponsor-refresh':sponsorAction('refresh');break;
          case 'cancel':activeNegotiation=null;break;
          case 'raise':case 'wait':case 'withdraw':dealBid(action);break;
        }
    },
    inboxAction(index){
        if(!sessionSlot)return null;
        const a=GameState.inbox[index]?.action;
        if(a?.type==='transferOffer')return (GameState.transferOffers||[]).some(o=>o.id===a.offerId&&o.status==='open')?a:null;
        if(a?.type==='intlOffer')return GameState.intl.offers.some(o=>o.nat===a.nat)?a:null;
        if(a?.type==='newspaper')return structuredClone(a);
        if(a?.type==='agendaGo'&&['bid','staff','coach','sponsors'].includes(a.kind))return structuredClone(a);
        if(a?.type==='player'&&playerById(a.pid))return a;
        return null;
    },
    submit(values){
        requireClubAction();
        const n=activeNegotiation;
        if(!n||n.status!=='open')return;
        const form=dealForm().form;
        if(!form.length||form.some(f=>!f.options.some(([value])=>String(value)===values[f.key])))return;
        if(n.kind==='staff'){
            const candidate=GameState.staffOffers.find(o=>o.id===n.targetId);
            if(!candidate||GameState.staff[candidate.role])return;
        }
        if(n.kind==='sponsor'&&GameState.sponsors[n.extra.slot]&&
            !(GameState.sponsors[sponsorPoolKey(n.extra.slot)]||[]).some(o=>o.id===n.targetId&&o.renewalOf))return;
        negotiationDrafts.delete(n);
        clubSubmit[n.kind]?.(values);
        queueMatchUpdate();
    }
});
