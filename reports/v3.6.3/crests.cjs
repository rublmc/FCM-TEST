// Adapt the existing resolver. The graphics archive remains the source of all images.
module.exports=function updateClubCrests(source){
    const from=source.indexOf('    const label =');
    if(from<0)throw Error('Missing crest fallback');
    const exact=source.slice(0,from).replace("if (!club) return 'logo.png';","if (!club) return null;");
    return exact+`    return null;
}

function clubCrestById(id,name) {
    if(id==='free')return null;
    const club=GameState.clubs[id]||getExtClub(id);
    const exact=clubCrestSource(club||{id});
    if(exact)return exact;
    // Explicit aliases for the same Scottish club. No fuzzy name matching.
    const names=['celtic','celtic_fc','celtic_glasgow'];
    const label=slugify(String(club?.name||name||'').trim());
    if(!names.includes(label))return null;
    const country=club?.country||(club?.leagueId?getLeagueCountry(club.leagueId):null);
    const friendly=id==='fr_'+label||(!id&&label==='celtic_glasgow');
    if(country!=='SC'&&!friendly)return null;
    const conflict=[GameState.clubs,GameState.cups?.extClubs,GameState.friendlyExt].some(group=>
        Object.values(group||{}).some(entry=>entry.id!==id&&names.includes(slugify(String(entry.name||'').trim()))));
    if(conflict)return null;
    const keys=names.flatMap(key=>[key,'x_'+key,'fr_'+key]).filter(key=>key!==id);
    const matches=new Set(keys.map(key=>clubCrestSource({id:key})).filter(Boolean));
    return matches.size===1?[...matches][0]:null;
}`;
};
