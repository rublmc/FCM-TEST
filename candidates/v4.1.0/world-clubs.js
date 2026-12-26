import {entries} from './world-catalog.js';

const schema = 1;
const canonical = new Map(entries.map(([id,name,country,association,confederation,source])=>[
    id,Object.freeze({id,name,country,association,confederation,source,playable:false,simulationMode:'background',ext:true})
]));

export function clubIdentityName(name) {
    return String(name??'').toLowerCase().normalize('NFD')
        .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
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

export function assertPlayableClub(club,leagues) {
    return Boolean(club&&!club.reserve&&club.playable!==false&&club.simulationMode!=='background'&&
        !String(club.id).startsWith('NAT_')&&Object.hasOwn(leagues||{},club.leagueId));
}

export function resolveClubName(state,name,country) {
    const matches=byName(state).get(country+'|'+clubIdentityName(name));
    return matches?.size===1?[...matches][0]:null;
}

export function migrateWorldClubs(state){
    if((state.worldClubsSchema??0)>schema)throw Error('Das Vereinsregister benötigt eine neuere Testversion.');
    const saved=state.worldClubs||{};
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

const legacySpelling=new Map([
    ['celtic fc',['SC','Celtic']],['celtic glasgow',['SC','Celtic']],
    ['aberdeen',['SC','FC Aberdeen']],
    ['rot weiss erfurt',['DE','FC Rot-Weiß Erfurt']],
    ['sv atlas',['DE','SV Atlas Delmenhorst']]
]);

export function legacyClubIdentity(state,club){
    if(!club?.ext||club.generatedCrest||! /^(x|fr)_/.test(club.id))return null;
    const label=clubIdentityName(club.name);
    // Verified obsolete identifier used the manager's league as the opponent's country.
    if(club.id==='fr_fc_barcelona'&&label==='fc barcelona'&&
        clubIdentityName(state.clubs?.es1_fcbarcelona?.name)===label&&
        state.leagues?.[state.clubs.es1_fcbarcelona.leagueId]?.country==='ES'){
        return 'es1_fcbarcelona';
    }
    const inferred=legacySpelling.get(label);
    const country=club.crestCountry||club.country;
    return resolveClubName(state,club.name,country)||
        (inferred&&inferred[0]===country?resolveClubName(state,inferred[1],country):null);
}
