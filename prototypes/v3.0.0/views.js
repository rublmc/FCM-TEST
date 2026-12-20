import {btn,link,grid,panel,tile,table,select,meter,row,icon,crest,stadiumGraphic,escape} from './ui.js';

export function renderPage(route, tab, model, filter) {
  const {data:d,state:s}=model;
  const club=d.clubs[0], rival=d.clubs[1], stage=d.stages[s.stadium];
  const roster=s.players.map(id=>d.players.find(p=>p.id===id));
  const minutes=d.events[s.tick][0];
  const played=d.events.slice(0,s.tick+1);
  const score=s.tick<1?'0 : 0':s.tick<4?'1 : 0':s.tick<5?'1 : 1':s.tick<6?'2 : 1':'3 : 1';
  const playerName=p=>btn(p.name,'player:'+p.id,{className:'text-button'});
  const match=(result='',caption='1. Bundesliga · 13. Spieltag')=>`<div class="match">
    <small>${caption}</small><div class="duel"><div>${crest()}<b>${club}</b></div>
    <strong>${result||'VS'}</strong><div>${crest(true)}<b>${rival}</b></div></div>
    <div class="match-meta">${icon('calendar')} Sa, 19.12.2026 ${icon('clock')} 15:30 Uhr</div></div>`;
  const next=()=>panel('Nächstes Spiel',match()+link('Spielvorbereitung ›','prep',{primary:true}),{symbol:'calendar'});
  const standings=()=>table(['#','Verein','Sp','Tore','Pkt'],d.table.map((r,i)=>[i+1,...r]),2);
  const news=(count=3)=>d.messages.slice(0,count).map(([category,title,desc,date],i)=>row(title,desc,'message:'+i,category==='Stadion'?'stadium':category==='Jugend'?'team':'mail',date)).join('');
  const tasks=()=>d.tasks.map(([title,target])=>`<a class="list-row" href="#${target}">${icon('check')}<span>${title}</span>›</a>`).join('');
  const steps=()=>d.fixtures.map(([day,mon,type,name,time])=>`<button class="list-row" data-action="fixture:${day}"><time>${day}<small>${mon}</small></time><span><b>${name}</b><small>${type} · ${time}</small></span>›</button>`).join('');
  const shortcuts=()=>`<div class="shortcuts">${[['Kader','squad','team'],['Taktik','tactics','pitch'],['Training','training','training'],['Transfers','market','arrows'],['Scouting','academy','search'],['Stadion','stadium','stadium']].map(([label,route,ic])=>link(label,route,{icon:ic})).join('')}</div>`;
  const summary=values=>`<div class="summary">${values.map(([label,value])=>`<div><span>${label}</span><b>${value}</b></div>`).join('')}</div>`;
  const search=(label='Spieler suchen')=>`<label class="search">${icon('search')}<input aria-label="${label}" placeholder="${label} …" type="search" data-filter="query" value="${escape(filter.query||'')}"></label>`;
  const listPlayers=(items,transfer=false)=>{
    const rows=items.filter(p=>(!filter.pos||filter.pos==='Alle'||p.pos===filter.pos)&&p.name.toLowerCase().includes((filter.query||'').toLowerCase())&&(!transfer||filter.watch!==true||s.watch.includes(p.id)));
    return rows.length?table(['Nr.','Spieler','Pos','Alter','Stärke',transfer?'Marktwert':'Fitness',...(transfer?['Liste']:[])],rows.map(p=>[p.id>100?'–':p.id,playerName(p),p.pos,p.age,`<b class="grade">${p.rating}</b>`,transfer?d.euro(p.value):`${p.fit} %`,...(transfer?[btn(s.watch.includes(p.id)?'★':'☆','watch:'+p.id,{className:'text-button',attrs:`aria-label="Beobachtung ${p.name}" aria-pressed="${s.watch.includes(p.id)}"`})]:[])])):'<p class="empty">Keine passenden Spieler.</p>';
  };
  const filterBar=()=>`<div class="toolbar">${search()}${select('Position','filter-pos',['Alle','TW','IV','LV','RV','DM','ZM','OM','LA','RA','ST'],filter.pos||'Alle')}</div>`;
  const chart=()=>`<div class="chart" role="img" aria-label="Kontostand seit Juli von 5 auf 18,4 Millionen Euro gestiegen">${d.finance.map(([value,month])=>`<div><b style="--value:${value*5}%"><span>${value}</span></b><small>${month}</small></div>`).join('')}</div>`;
  const pitch=(mini=false)=>{
    const formations={
      '4-2-3-1':[[50,86],[15,66],[39,69],[62,69],[86,66],[33,51],[67,51],[50,32],[85,26],[50,13],[15,26]],
      '4-4-2':[[50,86],[15,69],[38,70],[62,70],[86,69],[17,46],[39,46],[61,46],[83,46],[36,19],[64,19]],
      '4-3-3':[[50,86],[15,68],[39,69],[62,69],[85,68],[25,45],[50,46],[75,45],[83,23],[50,16],[17,23]]
    };
    return `<div class="pitch ${mini?'mini':''}"><div class="midline"></div><div class="circle"></div><div class="box upper"></div><div class="box lower"></div>
      ${roster.slice(0,11).map((p,i)=>{
        const [x,y]=formations[s.formation][i];
        return `<button class="shirt-player ${i===0?'keeper':''}" style="--x:${x}%;--y:${y}%" data-action="pick:${p.id}" aria-pressed="${s.selected===p.id}" aria-label="${p.id} ${p.name}"><b>${p.id}</b><small>${p.surname}</small></button>`;
      }).join('')}</div>`;
  };
  const reserve=(start,end)=>`<div class="reserves">${roster.slice(start,end).map(p=>btn(`<b>${p.id}</b> ${p.surname}<small>${p.pos}</small>`,'pick:'+p.id,{attrs:`aria-pressed="${s.selected===p.id}"`})).join('')}</div>`;
  const statistics=()=>d.stats.map(([label,a,b,unit=''])=>`<div class="compare"><b>${a}${unit}</b><span>${label}<progress max="${a+b}" value="${a}"></progress></span><b>${b}${unit}</b></div>`).join('');
  const timeline=(events)=>`<ol class="timeline">${[...events].reverse().map(([min,type,text])=>`<li><time>${min}′</time><b>${type}</b><span>${text}</span></li>`).join('')}</ol>`;
  const scorers=(tick=7)=>table(['Karlsfeld','Darmstadt'],[['17′ Scherer',tick>=4?'62′ Falk':'–'],[tick>=5?'74′ Reuter':'–',''],[tick>=6?'89′ Scherer':'–','']]);
  const financeRows=type=>table(['Buchung','Betrag'],type==='Ausgaben'?[['Gehälter','−7,40 Mio. €'],['Stadionbetrieb','−1,80 Mio. €'],['Transfers','−6,60 Mio. €']]:[['Spieltag','+8,20 Mio. €'],['Sponsoren','+6,00 Mio. €'],['Transfers','+4,00 Mio. €']]);
  const formations=()=>select('Formation','formation',['4-2-3-1','4-4-2','4-3-3'],s.formation);

  switch(route){
    case 'home': {
      const blocks={
        next:next(),table:panel('Ligatabelle',standings(),{symbol:'cup',side:link('›','league'),classes:'standings'}),
        news:panel('Aktuelle Nachrichten',news(),{symbol:'mail'}),
        tasks:panel('Aufgaben (3)',tasks(),{symbol:'check'})
      };
      return `<section class="club-hero">${stadiumGraphic(stage,true)}
        <div class="shortcuts metrics">${tile('Kader','25 Spieler','team','squad')}${tile('Finanzen','18,4 Mio. €','coins','finance')}${tile('Stadion',stage.capacity.toLocaleString('de-DE')+' Plätze','stadium','stadium')}${tile('Vereinswert',d.euro(d.players.reduce((sum,p)=>sum+p.value,0)),'chart','finance')}</div></section>
        ${grid(...s.dashboardOrder.map(key=>blocks[key]))}${panel('Schnellaktionen',shortcuts(),{symbol:'bolt'})}`;
    }
    case 'squad':
      return summary([['Spieler',25],['Ø Alter',(roster.reduce((sum,p)=>sum+p.age,0)/25).toFixed(1)],['Ø Stärke',(roster.reduce((sum,p)=>sum+Number(p.rating),0)/25).toFixed(1)],['Kondition',Math.round(roster.reduce((sum,p)=>sum+p.fit,0)/25)+' %']])+panel(tab,filterBar()+(tab==='Verträge'?table(['Spieler','Position','Vertrag'],roster.map(p=>[playerName(p),p.pos,'30.06.2028'])):tab==='Status'?table(['Spieler','Kondition','Status'],roster.filter(p=>p.fit<83).map(p=>[playerName(p),p.fit+' %','Verfügbar'])):listPlayers(roster)),{symbol:'team'});
    case 'tactics': {
      const settings=grid(formations(),select('Mentalität','mentality',['Defensiv','Ausgewogen','Offensiv'],s.mentality),select('Pressing','press',['Niedrig','Normal','Hoch'],s.press));
      const other=tab==='Standards'?['Elfmeter','Freistoß','Ecken'].map(label=>select(label,'standard-'+label,roster.map(p=>p.name),s['standard-'+label])).join(''):tab==='Kapitän'?select('Kapitän','captain',roster.map(p=>p.name),s.captain):settings;
      return `<div class="workspace"><div>${panel('Startelf',pitch()+'<small>Zum Tauschen zwei Spieler antippen.</small>',{symbol:'pitch',side:formations()})}${panel('Ersatzbank (10)',reserve(11,21),{symbol:'team'})}${panel('Tribüne',reserve(21,25),{symbol:'team'})}</div><div>${panel('Taktik',other,{symbol:'pitch'})}${panel('Teamwerte',meter('Kondition',92)+meter('Moral',78)+meter('Eingespieltheit',80),{symbol:'chart'})}${next()}</div></div>`;
    }
    case 'training': {
      const units=['Regeneration','Taktik & Spielaufbau','Technik','Kondition','Standards','Abschlusstraining','Spielfrei'];
      const week=panel('Wochenübersicht',table(['Tag','Vormittag','Nachmittag'],['Mo','Di','Mi','Do','Fr','Sa','So'].map((day,i)=>[day,select('Vormittag','train-am-'+i,units,s['train-am-'+i]||units[i]),select('Nachmittag','train-pm-'+i,units,s['train-pm-'+i]||units[(i+2)%7])])),{symbol:'calendar'});
      if(tab==='Trainingsplan')return week;
      if(tab==='Spielerwerte')return panel(tab,table(['Spieler','Stärke','Kondition'],roster.map(p=>[playerName(p),p.rating,p.fit+' %'])),{symbol:'chart'});
      if(tab==='Einheiten')return panel(tab,units.map(u=>row(u,'Trainingseinheit','info:'+u,'training')).join(''));
      return grid(panel('Aktuelles Training','<h3>Taktik & Spielaufbau</h3>'+meter('Mannschaftsfitness',92)+select('Trainingssteuerung','training',['Co-Trainer','Selbst planen'],s.training),{symbol:'training'}),panel('Trainingsschwerpunkte',meter('Kondition',92)+meter('Spielaufbau',78)+meter('Standards',73),{symbol:'chart'}),week,panel('Spielerentwicklung',table(['Spieler','Stärke'],roster.slice(0,5).map(p=>[playerName(p),p.rating])),{symbol:'team'}));
    }
    case 'market':
      if(tab==='Verträge')return panel('Spielerverträge',table(['Spieler','Position','Vertrag'],roster.map(p=>[playerName(p),p.pos,'30.06.2028'])),{symbol:'file'});
      if(tab==='Verhandlungen'||tab==='Leihen')return panel(tab,`<p class="empty">Keine laufenden ${tab}.</p>`+link('Zur Spielersuche','market'),{symbol:'arrows'});
      return panel(tab,filterBar()+`<div id="player-results">${listPlayers(d.market, true)}</div>`,{symbol:'search'})+grid(panel('Transferbudget','<span class="big">6,50 Mio. €</span>',{symbol:'coins'}),panel('Scouting',link('Scoutberichte','academy',{icon:'search'}),{symbol:'search'}));
    case 'prep':
      return panel('Nächstes Spiel',match(),{symbol:'calendar'})+grid(panel('Taktische Hinweise','<p>Abstimmung zwischen Abwehr und Mittelfeld prüfen.</p>'+link('Taktik öffnen','tactics',{icon:'pitch'}),{symbol:'pitch'}),panel('Formvergleich',summary([['Karlsfeld','S · U · S · N · S'],['Darmstadt','N · S · U · S · U']]),{symbol:'chart'}),panel('Aufstellung',pitch(true),{symbol:'team'}),panel('Mannschaft',meter('Fitness',92)+meter('Moral',78)+btn('Kabinenansprache','talk',{icon:'mail'}),{symbol:'team'}))+btn('Spiel starten','start-live',{primary:true,icon:'play',className:'wide'});
    case 'live': {
      const half=s.tick===3;
      const statsCard=panel('Spielstatistik',s.tick===0?'<p class="empty">Noch keine Spielstatistik.</p>':statistics(),{symbol:'chart'});
      const chosen=s.chosenTalk?escape(s.chosenTalk):'Ansprache auswählen';
      const controls=half?btn(chosen,'talk',{icon:'mail'})+btn('Zweite Halbzeit','resume',{primary:true,attrs:s.chosenTalk?'':'disabled'}):s.tick===7?link('Spielauswertung','report',{primary:true}):btn(s.playing?'Pause':'Fortsetzen','toggle-live',{primary:true,icon:'play'})+btn('Nächstes Ereignis','advance');
      const detail=tab==='Aufstellungen'?grid(panel(club,table(['Nr.','Spieler','Pos'],roster.slice(0,11).map(p=>[p.id,playerName(p),p.pos])),{symbol:'team'}),panel(rival,table(['Nr.','Spieler','Pos'],d.market.slice(0,11).map((p,i)=>[i+1,playerName(p),p.pos])),{symbol:'team'})):tab==='Statistik'?statsCard:panel(tab,timeline(played),{symbol:'clock'});
      return panel(half?'Halbzeit':s.tick===7?'Abpfiff':`Live · ${minutes}′`,match(score)+`<div class="toolbar">${controls}${link('Taktik','tactics')}${btn('Neustart','reset-live')}</div>`,{symbol:'play',classes:'scoreboard'})+grid(detail,tab==='Statistik'||s.tick===0?'':statsCard,s.tick>=1?panel('Torschützen',scorers(s.tick),{symbol:'cup'}):'');
    }
    case 'report':
      return panel('Abpfiff',match('3 : 1')+scorers(),{symbol:'cup',classes:'scoreboard'})+grid(tab==='Spielverlauf'?panel(tab,timeline(d.events),{symbol:'clock'}):panel('Spielstatistik',statistics(),{symbol:'chart'}),panel('Spielerbewertungen',table(['Spieler','Pos','Note'],roster.slice(0,tab==='Spielerbewertungen'?11:5).map((p,i)=>[playerName(p),p.pos,(1.8+i%6*.3).toFixed(1)])),{symbol:'team'}),tab==='Spielverlauf'?'':panel('Spielverlauf',timeline(d.events),{symbol:'clock'}));
    case 'league':
      return grid(panel('Wettbewerbe',select('Wettbewerb','competition',['1. Bundesliga','DFB-Pokal','Europapokal','Nationalmannschaften'],s.competition)+summary([['Spieltag','12 / 34'],['Tabellenplatz','3']]),{symbol:'cup'}),next(),panel(s.competition||'1. Bundesliga',tab==='Spielplan'?steps():tab==='Ergebnisse'?table(['Spiel','Ergebnis'],[[club+' – '+rival,'3 : 1'],[d.clubs[4]+' – '+d.clubs[3],'0 : 2']]):s.competition&&s.competition!=='1. Bundesliga'?steps() :standings(),{symbol:'chart'}));
    case 'office':
      return tab==='Aufgaben'?panel(tab,tasks(),{symbol:'check'}):tab==='Termine'?panel(tab,steps(),{symbol:'calendar'}):tab==='Berichte'?panel(tab,link('Letzte Spielauswertung','report'),{symbol:'chart'}):panel('Nachrichten',news(4)+btn('Alle als gelesen','mark-read',{icon:'check'}),{symbol:'mail'});
    case 'finance':
      return panel('Kontostand','<span class="big">18,40 Mio. €</span>'+chart(),{symbol:'coins'})+(tab==='Übersicht'?grid(panel('Einnahmen',financeRows('Einnahmen'),{symbol:'chart'}),panel('Ausgaben',financeRows('Ausgaben'),{symbol:'coins'})):panel(tab,tab==='Gehälter'?table(['Spieler','Gehalt pro Saison'],roster.slice(0,8).map(p=>[p.name,d.euro(p.value*.12)])):tab==='Transfers'?table(['Buchung','Betrag'],[['Zugänge','−6,60 Mio. €'],['Abgänge','+4,00 Mio. €']]):financeRows(tab),{symbol:'coins'}));
    case 'sponsor': {
      const sponsors=[['SportLine','Hauptsponsor','6,00 Mio. €'],['Arena Licht','Trikotsponsor','1,60 Mio. €'],['Nordwerk','Bandenwerbung','1,20 Mio. €']];
      return summary([['Vertragswert','8,80 Mio. €'],['Aktive Verträge','3']])+panel(tab==='Übersicht'?'Aktive Sponsorenverträge':tab,tab==='Verhandlungen'?'<p class="empty">Keine laufenden Verhandlungen.</p>':(tab==='Angebote'?[['RheinSport','Angebot · 2 Jahre','1,40 Mio. €']]:sponsors).map(([name,role,value])=>row(name,role,'info:'+name,'hand',value)).join(''),{symbol:'hand'});
    }
    case 'stadium':
      return panel('Waldstadion Karlsfeld',stadiumGraphic(stage)+summary([['Kapazität',stage.capacity.toLocaleString('de-DE')],['Auslastung','83 %'],['Ausbau',stage.name]])+select('Ausbaustand ansehen','stadium',d.stages.map((x,i)=>[i,x.name+' · '+x.capacity.toLocaleString('de-DE')]),s.stadium),{symbol:'stadium'})+
        grid(panel(tab==='Übersicht'?'Infrastruktur':tab,tab==='Einnahmen'?financeRows('Einnahmen'):tab==='Wartung'?summary([['Stadionzustand','86 %'],['Betriebskosten','1,80 Mio. €']]):table(['Bereich','Stand'],[['Tribünen',stage.sides+' Seiten'],['Ränge',stage.rings],['Ausbauvorschau',stage.name]]),{symbol:'stadium'}),panel('Nächster Termin',match(),{symbol:'calendar'}));
    case 'academy':
      return grid(panel('Nachwuchs-Status',summary([['U19','18 Spieler'],['U17','22 Spieler']])+meter('Auslastung',82),{symbol:'team'}),panel('Scouting',summary([['Aufträge','2'],['Offene Berichte','3']])+link('Spielersuche','market',{icon:'search'}),{symbol:'search'}),panel(tab==='Scouting'?'Aktuelle Scoutberichte':'Talente',tab==='Scouting'?d.market.slice(0,3).map(p=>row(p.name,p.club,'player:'+p.id,'search')).join(''):table(['Spieler','Pos','Alter','Stärke'],roster.slice(16,21).map(p=>[playerName(p),p.pos,Math.min(p.age,19),p.rating])),{symbol:'star'}));
    case 'calendar': {
      const start=(new Date(s.year,s.month,1).getDay()+6)%7;
      const days=new Date(s.year,s.month+1,0).getDate();
      const label=new Intl.DateTimeFormat('de-DE',{month:'long',year:'numeric'}).format(new Date(s.year,s.month,1));
      const cells='<span></span>'.repeat(start)+Array.from({length:days},(_,i)=>btn(i+1,'date:'+(i+1),{className:s.month===11&&i===18?'primary':''})).join('');
      return grid(tab==='Termine'?'':panel(label,`<div class="month-grid">${['Mo','Di','Mi','Do','Fr','Sa','So'].map(x=>'<small>'+x+'</small>').join('')}${tab==='Woche'?Array.from({length:7},(_,i)=>btn(i+17,'date:'+(i+17))).join(''):cells}</div>`,{symbol:'calendar',side:btn('‹','month:-1',{attrs:'aria-label="Voriger Monat"'})+btn('›','month:1',{attrs:'aria-label="Nächster Monat"'})}),panel('Termine',steps(),{symbol:'clock'}));
    }
    case 'settings':
      return grid(panel('Spiel',row('Spieltempo','Spielgeschwindigkeit für die Vorschau','speed','play')+row('Darstellung','Dichte und individuelle Anordnung','layout','pitch')+row('Anzeige und Sprache','Deutsch','language','gear'),{symbol:'gear'}),panel('Sound',`<label class="toggle">Sound <input type="checkbox" data-setting="sound" ${s.sound?'checked':''}></label><label class="field">Lautstärke <input type="range" min="0" max="100" data-setting="volume" value="${s.volume}"></label>`,{symbol:'play'}),panel('Daten & Import',row('Daten importieren','Datenbank-, Grafik- und Soundpakete','import','arrows')+row('JSON-Backup','Beispielkonfiguration exportieren','export','file')+row('App & Offline','Vorschau der App-Optionen','offline','power'),{symbol:'file'}),panel('Über FC Manager 27',row('Designprototyp 3.0.0','Beispieldaten und Bedienung','about','shield'),{symbol:'shield'}));
    case 'start':
      return `<section class="start-hero"><div class="start-brand">FC MANAGER <em>27</em><small>DESIGNPROTOTYP 3.0.0</small></div>${crest()}<div class="start-actions">
          ${row('Neue Karriere','Verein für die Vorschau auswählen','career','play')}${row('Spielstand laden','Beispielkarriere ansehen','load','file')}${row('Daten importieren','Importdialog ansehen','import','arrows')}${row('Einstellungen','Spiel, Anzeige und Daten','go:settings','gear')}${row('Über das Spiel','Version 3.0.0','about','shield')}
        </div></section>`;
    default: return '';
  }
}
