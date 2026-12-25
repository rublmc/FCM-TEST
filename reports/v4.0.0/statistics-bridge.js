const statisticsClub=id=>({club:getAnyClubName(id),crest:clubCrestById(id)});
const statisticsClubTables = rows => rows.map((r, i) =>
    [i + 1, statisticsClub(r.clubId), r.played, r.won, r.drawn, r.lost, `${r.gf}:${r.ga}`, r.points]);

export const statisticsOps = {
    leagues(filters) {
        const archive = GameState.statistics?.seasons || {};
        const seasons = Object.keys(archive).sort();
        const leagues = Object.values(GameState.leagues).filter(l => l.id !== NAT_LEAGUE_KEY);
        const countries = [...new Set(leagues.map(l => getLeagueCountry(l.id)))].sort();
        const available = leagues.filter(l => !filters.country || getLeagueCountry(l.id) === filters.country);
        const league = available.find(l => l.id === filters.league) ||
            available.find(l => l.id === GameState.clubs[GameState.activeClubId]?.leagueId) || available[0];
        const season = seasons.includes(filters.season) ? filters.season : seasons.at(-1);
        const snapshot = archive[season], record = league && snapshot?.leagues?.[league.id];
        const historical = record?.rows.map(([id, won, drawn, lost, gf, ga, points]) =>
            ({clubId:id,name: getAnyClubName(id), played: won + drawn + lost, won, drawn, lost, gf, ga, points})) || [];
        return {
            countries: countries.map(c => [c, COUNTRY_LABELS[c] || c]),
            leagues: available.map(l => [l.id, l.name]), selected: league?.id, seasons, season,
            rows: statisticsClubTables(filters.allTime && league && seasons.length
                ? getAllTimeLeagueTable(league.id, filters.from, filters.to) : historical),
            champion: record?.champion && getAnyClubName(record.champion),
            moves: (record?.moves || []).map(([id, to]) => [getAnyClubName(id), GameState.leagues[to]?.name || to,
                (GameState.leagues[to]?.tier || 1) < (league.tier || 1) ? 'Aufstieg' : 'Abstieg']),
            scorers: (record?.scorers || []).map(([,name,goals,apps,id]) => [name, getAnyClubName(id), goals, apps]),
            appearances: (record?.appearances || []).map(([,name,,apps,id]) => [name, getAnyClubName(id), apps]),
            trophies: (snapshot?.trophies || []).map(([id,name]) => [name,statisticsClub(id)]),
            partial: snapshot?.partial
        };
    },
    clubs(filters) {
        const clubs = Object.values(GameState.clubs).filter(c => !c.isNational && (!filters.country || getLeagueCountry(c.leagueId) === filters.country));
        const club = clubs.find(c => c.id === filters.club) || clubs.find(c => c.id === GameState.activeClubId) || clubs[0];
        const id = club?.id, stats = GameState.statistics || {}, record = stats.clubs?.[id] || {};
        const result = line => line && `${line[1]}:${line[2]} gegen ${getAnyClubName(line[0])} (${line[3]})`;
        const development = new Map(), titles = [];
        for (const [season,data] of Object.entries(stats.seasons || {})) {
            const league = Object.entries(data.leagues || {}).find(([,l]) => l.rows.some(r => r[0] === id));
            if (!league) continue;
            const [leagueId, table] = league, rank = table.rows.findIndex(r => r[0] === id);
            development.set(season, [season, GameState.leagues[leagueId]?.name || leagueId, rank + 1, table.rows[rank][6], ...(data.clubs?.[id] || [])]);
            if (table.champion === id) titles.push([season, GameState.leagues[leagueId]?.name || leagueId]);
            (data.trophies || []).filter(([winner]) => winner === id).forEach(([,name]) => titles.push([season,name]));
        }
        for (const season of GameState.chronicles?.[id]?.seasons || []) {
            if (development.has(season.season)) continue;
            development.set(season.season, [season.season, season.league, season.rank, season.pts]);
            (season.titles || []).filter(title => title !== 'Aufsteiger').forEach(title => titles.push([season.season,title]));
        }
        for (const season of club?.aiFinanceHistory || []) {
            const row = development.get(season.season) || [season.season, GameState.leagues[season.leagueId]?.name || season.leagueId, season.rank];
            row[4] ??= GameState.aiWorld?.reputation?.[id]?.history?.find(r => r.season === season.season)?.value;
            row[5] ??= season.closing;
            row[6] ??= season.closing - season.opening;
            development.set(season.season, row);
        }
        return {clubs: clubs.map(c => [c.id,c.name]), selected: id, current: id === GameState.activeClubId,
            records: [['Höchster Ligasieg',result(record.win)],['Höchste Liganiederlage',result(record.loss)],
                ['Siege in Folge',record.bestWins],['Ungeschlagen',record.bestUnbeaten],
                ['Rekordtore',record.scorer?.join(' · ')],['Rekordeinsätze',record.appearances?.join(' · ')]],
            recordsTransfers: [['Teuerster Zugang',record.buy?.[0],record.buy?.[1]],['Teuerster Abgang',record.sale?.[0],record.sale?.[1]]],
            development: [...development.values()].sort((a,b) => b[0].localeCompare(a[0])), titles,
            transfers: (stats.transfers || []).map(([name,fee,from,to,season]) => [season,name,statisticsClub(from),statisticsClub(to),fee])
        };
    },
    players(filters) {
        const query = filters.query.trim().toLocaleLowerCase('de');
        const chosen = filters.players.map(id => GameState.players.find(p => p.id === id && !p.virtual)).filter(Boolean);
        const pool = GameState.players.filter(p => !p.virtual && (query ?
            p.name.toLocaleLowerCase('de').includes(query) : p.clubId === GameState.activeClubId)).slice(0, 60);
        return {options: [...new Map([...chosen,...pool].map(p => [p.id,`${p.name} · ${getAnyClubName(p.clubId)}`]))],
            cards: chosen.map(getStatisticsComparison)};
    },
    career() {
        const c = GameState.career || {};
        const points = (w,d,g) => g > 0 ? ((3*w+d)/g).toFixed(2).replace('.',',') : null;
        return {clubs: (c.stations || []).slice().reverse().map(s => [s.club,s.from,s.to || 'heute',s.games,s.w,s.d,s.l,`${s.gf}:${s.ga}`,points(s.w,s.d,s.games)]),
            national: (c.national || []).slice().reverse().map(s => [natName(s.nat),s.from,s.to || 'heute',s.g,s.w,s.d,s.l,`${s.gf}:${s.ga}`,points(s.w,s.d,s.g)]),
            titles: (c.titles || []).map(t => [t.season,t.name])};
    },
    international(filters) {
        const world = GameState.internationalWorld || {};
        const intl = GameState.intl || {};
        const country = filters.intlCountry || getLeagueCountry(GameState.clubs[GameState.activeClubId]?.leagueId);
        const nation = filters.nation || country;
        const record = intl.worldResults?.nations?.[nation];
        const history = row => (row?.history || []).slice(-6).reverse().map(([season,value,delta,games]) =>
            `${season}: ${value} (${delta >= 0 ? '+' : ''}${delta}, ${games} Sp.)`).join(' · ');
        const result = line => line && `${line[1]}:${line[2]} gegen ${natName(line[0])}`;
        const countries = Object.entries(world.countries || {}).sort((a,b) => b[1].value - a[1].value);
        return {country,nation, countries: countries.map(([code,r]) => [code,COUNTRY_LABELS[code] || code,r.value,history(r)]),
            leagues: Object.values(GameState.leagues).filter(l => getLeagueCountry(l.id) === country)
                .map(l => [l.name,world.leagues?.[l.id]?.value,history(world.leagues?.[l.id])]),
            nations: NAT_CODES.map(code => [code,natName(code)]),
            records: record ? [['Spiele',record.g],['S / U / N',`${record.w} / ${record.d} / ${record.l}`],
                ['Tore',`${record.gf}:${record.ga}`],['Höchster Sieg',result(record.win)],['Höchste Niederlage',result(record.loss)],
                ['Rekordeinsätze',record.apps?.join(' · ')],['Rekordtore',record.scorer?.join(' · ')]] : [],
            trophies: (intl.history || []).filter(t => t.winner === nation || t.runnerUp === nation || t.user?.[0] === nation)
                .map(t => [`${t.comp} ${t.year}`,natName(t.winner),natName(t.runnerUp)]),
            news: (world.news || []).map(n => [n.season,n.kind,n.text])
        };
    },
    tactics() {
        const club = GameState.activeClubId;
        return Object.entries(GameState.statistics?.tactical || {}).reverse().flatMap(([season,clubs]) => {
            const row = clubs[club];
            if (!row) return [];
            const possession = row.minutes > 0 && Number.isFinite(row.poss) ? `${Math.round(row.poss/row.minutes)} %` : null;
            return [{season, totals: [row.played,row.gf,row.ga,possession],
                plans: Object.entries(row.plans || {}).map(([id,line]) => [TACTICAL_PHILOSOPHIES[id]?.[0] || id,...line]),
                formations: Object.entries(row.formations || {}).map(([id,line]) => [id === 'custom' ? 'Eigene Formation' : id,...line])}];
        });
    }
};
