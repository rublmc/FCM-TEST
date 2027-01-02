// Cost per participant in EUR before stadium scaling. Effects run only on completion.
const rows=[
 ['personalTalk','Einzelgespräch mit einem Spieler','boss',0,7,'Anliegen klären · Motivation +2','mot',2],
 ['barbecue','Mannschaftsgrillen','boss team',70,21,'Lockere Runde · Motivation +1','mot',1],
 ['outing','Teambuilding-Ausflug','boss team',340,42,'Gemeinsame Aufgaben · Motivation +3','mot',3],
 ['video','Videoanalyse','boss team',22,14,'Gegneranalyse · taktisches Verständnis +1','analysis',1],
 ['youthTraining','Training mit Jugendspielern','youth academy integrated',25,21,'Gemeinsame Einheit · Motivation der jungen Profis +1','young',1],
 ['opening','Saisoneröffnungsfest','boss team crowd',750,42,'Saisonauftakt · Fans +3 und Trikotnachfrage','fans',3],
 ['tour','Stadionführung für Fans','fanrep stadium',45,21,'Blick hinter die Kulissen · Fans +1','fans',1],
 ['school','Besuch einer Schulklasse','fanrep',180,21,'Schulbesuch · Fans +1','fans',1],
 ['conference','Pressekonferenz','boss media',200,14,'Aktuelle Vereinslage erläutern · Presse +2','press',2],
 ['playerInterview','Interview mit einzelnen Spielern','media',180,14,'Bekanntheit des Spielers und Presse +1','press',1],
 ['shoot','Sponsor-Fotoshooting','clubPartner media',400,28,'Werbeauftritt · Vorbereitung der nächsten Sponsorenrunde','partner',1],
 ['teamPhoto','Mannschaftsfoto','team media',35,42,'Offizielles Saisonfoto · Presse +1','press',1],
 ['kitLaunch','Trikotpräsentation','boss media crowd',600,42,'Saisontrikots vorstellen · Fans +2 und Trikotnachfrage','fans',2],
 ['observe','Beobachtung des Jugendtrainings','boss youth academy',80,14,'Einschätzung der eigenen Jugendabteilung','report',1],
 ['assembly','Mitgliederversammlung','boss board',950,42,'Austausch mit Mitgliedern · Präsidium +1','board',1],
 ['hospital','Besuch im Krankenhaus','fanrep',210,28,'Zeit mit Patienten · Ansehen bei Fans +1','fans',1],
 ['social','Besuch einer sozialen Einrichtung','fanrep',230,28,'Hilfe vor Ort · Presse +1','press',1],
 ['charity','Wohltätigkeitsveranstaltung','boss team crowd',310,42,'Vereinsaktion · Fans +2, keine private Spende','fans',2]
];
export const individual=['personalTalk','school','playerInterview','shoot','hospital','social','medical'];
export const integrated=['fanday','fan_opentraining','youthTraining'];
export const additions=Object.fromEntries(rows.map(([key,label,roles,rate,cooldownDays,desc,effect,value])=>[key,{
 label,roles:roles.split(' '),rate,cooldownDays,desc,effect,value,group:'club',icon:'📅',cost:0,
 oncePerSeason:['opening','teamPhoto','kitLaunch'].includes(key),
 ...(individual.includes(key)?{needsPlayer:true,pick:'own'}:{})
}]));
export function cost(t,size,capacity){
 if(t.rate==null)return t.cost;
 const count=t.roles.includes('team')||t.roles.includes('integrated')?size+1:t.roles.length+(t.needsPlayer?1:0);
 return 10*Math.round(t.rate*count*Math.max(.6,Math.min(3,Math.sqrt((capacity||15000)/15000)))/10);
}
const groups=[['barbecue','outing','teamevent'],['video','special'],['hospital','social','charity','school'],['press','conference','playerInterview'],['fanday','fan_opentraining','opening','fan_signing','fan_clubs'],['personalTalk','contract']];
export const similar=(a,b)=>a!==b&&groups.some(g=>g.includes(a)&&g.includes(b));
export const resources={media:'Medienteam',academy:'Jugendmannschaft',integrated:'Training',crowd:'Fanprogramm',stadium:'Stadion',board:'Präsidium'};
