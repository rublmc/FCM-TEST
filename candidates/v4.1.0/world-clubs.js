import {entries} from './world-catalog.js';

const schema = 1;
const canonical = new Map(entries.map(([id,name,country,association,confederation,source])=>[
    id,Object.freeze({id,name,country,association,confederation,source,playable:false,simulationMode:'background',ext:true})
]));

export function clubIdentityName(name) {
    return String(name??'').toLowerCase().normalize('NFD')
        .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
}

export function legacyClubSlug(name){
    return String(name).toLowerCase().normalize('NFD')
        .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'_').slice(0,30);
}

function indexName(index,club,country){
    if(!country||!club.name||club.reserve||club.generatedCrest)return;
    const key=country+'|'+clubIdentityName(club.name);
    const matches=index.get(key)||new Set();
    matches.add(club.id);
    index.set(key,matches);
}

const cachedIndexes=new WeakMap();
function byName(state){
    let cached=cachedIndexes.get(state);
    if(cached?.clubs===state.clubs&&cached?.worldClubs===state.worldClubs)return cached.index;
    const index=new Map();
    for(const c of Object.values(state.clubs||{})){
        indexName(index,c,c.country||state.leagues?.[c.leagueId]?.country);
    }
    for(const c of Object.values(state.worldClubs||{}))indexName(index,c,c.country);
    cachedIndexes.set(state,{clubs:state.clubs,worldClubs:state.worldClubs,index});
    return index;
}

const nativeUefaCountries=new Set('AT BE CH CZ DE EN ES FR GR IT NL NO PT SK TR UA'.split(' '));
const catalogUefaCountries=new Set(entries.filter(row=>row[4]==='UEFA').map(row=>row[2]));

export function isUefaClubCountry(country){
    return country==='LI'||nativeUefaCountries.has(country)||catalogUefaCountries.has(country);
}

export function clubCompetitionCountry(club,leagueCountry){
    // FC Vaduz plays in the Swiss league and enters the Liechtenstein Cup.
    if(club?.id==='ch1_fcvaduz'&&clubIdentityName(club.name)==='fc vaduz'&&leagueCountry==='CH')return 'LI';
    return leagueCountry||club?.country;
}

export function assertPlayableClub(club,leagues) {
    return Boolean(club&&!club.reserve&&club.playable!==false&&club.simulationMode!=='background'&&
        !String(club.id).startsWith('NAT_')&&Object.hasOwn(leagues||{},club.leagueId));
}

const legacySpelling=new Map([
    ['celtic fc',['SC','Celtic']],['celtic glasgow',['SC','Celtic']],
    ['aberdeen',['SC','FC Aberdeen']],
    ['rot weiss erfurt',['DE','FC Rot-Weiß Erfurt']],
    ['sv atlas',['DE','SV Atlas Delmenhorst']]
]);


export function resolveClubName(state,name,country) {
    const index=byName(state);
    const label=clubIdentityName(name);
    const exact=index.get(country+'|'+label);
    if(exact)return exact.size===1?[...exact][0]:null;
    const alias=legacySpelling.get(label);
    if(!alias||alias[0]!==country)return null;
    const matches=index.get(country+'|'+clubIdentityName(alias[1]));
    return matches?.size===1?[...matches][0]:null;
}

export function migrateWorldClubs(state){
    if((state.worldClubsSchema??0)>schema)throw Error('Das Vereinsregister benötigt eine neuere Testversion.');
    const saved=state.worldClubs||{};
    for(const id of Object.keys(saved)){
        if(!canonical.has(id))throw Error('Unbekannte Vereins-ID im Spielstand: '+id);
    }
    const next={};
    for(const [id,club] of canonical){
        if(Object.hasOwn(state.clubs||{},id))throw Error('Vereins-ID ist bereits in der nativen Datenbank belegt: '+id);
        next[id]={...saved[id],...club};
    }
    state.worldClubs=next;
    state.worldClubsSchema=schema;
    cachedIndexes.delete(state);
    return state;
}


export function legacyClubIdentity(state,club){
    if(!club?.ext||club.generatedCrest||!club.name)return null;
    const slug=legacyClubSlug(club.name);
    if(club.id!=='x_'+slug&&club.id!=='fr_'+slug)return null;
    const label=clubIdentityName(club.name);
    // Verified obsolete identifier used the manager's league as the opponent's country.
    if(club.id==='fr_fc_barcelona'&&label==='fc barcelona'&&
        clubIdentityName(state.clubs?.es1_fcbarcelona?.name)===label&&
        state.leagues?.[state.clubs.es1_fcbarcelona.leagueId]?.country==='ES'){
        return 'es1_fcbarcelona';
    }
    return resolveClubName(state,club.name,club.crestCountry||club.country);
}
