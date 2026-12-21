import {restOps} from './kernel.js';
import {btn,escape as e,grid,link,panel,table} from './ui.js';

export function officeReports(){
  const o=restOps.office(), c=o.career, m=o.meeting;
  const seasons=c.stations.flatMap(station=>(station.seasons||[]).map(season=>({...season,club:station.club}))).reverse();
  const titles=Array.isArray(c.titles)?c.titles:[];
  const info=panel('Manager und Karriere',`<p><b>${e(o.manager)}</b> · ${e(o.club)} · ${e(o.season)}</p>`+
    (o.identity?`<p>${e(o.identity.label)} · Saisonerwartung Platz ${e(o.identity.rank||'–')}/${e(o.identity.size||'–')}</p>`:'')+
    (o.profile?.rep!=null?`<p>Trainerruf ${e(o.profile.rep)}/100 · Vorstandsziel Platz ${e(o.expectation||'–')}</p>`:'')+
    (o.contract?.untilYear?`<p>Vertrag bis ${e(o.contract.untilYear)}</p>`:'')+
    btn('Eigenen Trainervertrag verhandeln','club:coach:')+' '+link('Vereinsangebote','career-block')+' '+link('Spielauswertung','report'),{symbol:'shield'});
  const board=panel('Präsidium',(m.active?'<p>'+e(m.active.label)+'</p>':'')+
    m.history.slice(0,5).map(x=>'<p>'+e(x.season)+' · '+e(x.label)+' · '+(x.success==null?'Ohne Bewertung':x.success?'Erfüllt':'Verfehlt')+'</p>').join('')+
    o.options.map(x=>btn(e(x.label),'office:board:'+x.key)).join(''),{symbol:'shield'});
  const room=panel('Kabine',o.decision?'<p>'+o.decision.players.map(e).join(', ')+' möchten mehr Einsatzzeit.</p>'+
    btn('Einzelgespräche','office:team:talk')+' '+btn('Leistung einfordern','office:team:discipline'):'<p>Keine offene Mannschaftsentscheidung.</p>',{symbol:'team'});
  const archive=panel('Karrierehistorie',(seasons.length?table(['Saison','Verein','Wettbewerb','Platz'],seasons.map(x=>
    [x.season,x.club||x.clubName,x.league||x.leagueName,x.rank].map(e))):'<p>Keine abgeschlossene Saison.</p>')+
    (titles.length?table(['Saison','Titel'],titles.map(x=>[e(x.season),e(x.name)])):''),
    {symbol:'cup'});
  return info+grid(board,room)+archive;
}
