export const stages = [
  {name:'Sportplatz', capacity:4800, rings:1, sides:1},
  {name:'Kleine Tribüne', capacity:9600, rings:1, sides:2},
  {name:'Stadion', capacity:22000, rings:2, sides:4},
  {name:'Arena', capacity:42000, rings:3, sides:4},
  {name:'Großarena', capacity:65000, rings:4, sides:4}
];

const names = 'Klein Adler Hartmann Seidel Brandt Werner Voigt Koch Reuter Scherer König Frank Baumann Richter Winter Beck Fuchs Lenz Roth Kraus Wolf Böhm Lorenz Kurz Scholz'.split(' ');
const positions = 'TW RV IV IV LV DM ZM OM RA ST LA TW IV RV LV ZM ZM OM LA ST RA TW IV ST DM'.split(' ');
export const players = names.map((name,i)=>({
  id:i+1, name:'M. '+name, surname:name, pos:positions[i], age:19+i%13,
  rating:(6.5+(i*3%18)/10).toFixed(1), fit:77+(i*11%24),
  value:400000+(i*713000%5600000)
}));
export const clubs = ['Eintracht Karlsfeld','SV Darmstadt','VfL Rheinstadt','SC Höhenfeld','SV Lindenau'];
export const table = [
  [clubs[2],12,'34:10',31],[clubs[3],12,'27:14',27],[clubs[0],12,'22:15',24],
  [clubs[1],12,'21:16',23],[clubs[4],12,'20:15',22]
];
export const fixtures = [
  [19,'Dez','1. Bundesliga',clubs[1],'15:30'],[21,'Dez','Training','Regeneration','10:00'],
  [23,'Dez','DFB-Pokal',clubs[3],'20:30'],[9,'Jan','1. Bundesliga',clubs[4],'15:30']
];
export const messages = [
  ['Stadion','Stadionausbau','Die nächste Bauphase startet.','19.12.'],
  ['Jugend','Talent aus der Jugend','Ein Junior steht vor dem Profidebüt.','18.12.'],
  ['Verträge','Vertragsgespräche','Die Gespräche mit Leistungsträgern laufen.','17.12.'],
  ['Training','Trainingsbericht','Die Mannschaft hat ihre Trainingswoche abgeschlossen.','16.12.']
];
export const tasks = [['Spielvorbereitung abschließen','prep'],['Training festlegen','training'],['Scouting-Berichte prüfen','academy']];
export const market = players.slice(13).map((player,i)=>({...player,id:101+i,club:clubs[1+i%4]}));
export const events = [
  [8,'Anpfiff','Das Spiel läuft.'],[17,'Tor','Scherer trifft für Eintracht Karlsfeld.'],
  [31,'Gelb','Verwarnung für den SV Darmstadt.'],[45,'Halbzeit','Karlsfeld führt 1:0.'],
  [62,'Tor','Falk gleicht für den SV Darmstadt aus.'],[74,'Tor','Reuter bringt Karlsfeld wieder in Führung.'],
  [89,'Tor','Scherer erzielt seinen zweiten Treffer.'],[90,'Abpfiff','Eintracht Karlsfeld gewinnt 3:1.']
];
export const stats = [['Ballbesitz',56,44,'%'],['Torschüsse',14,8],['Schüsse aufs Tor',6,3],['Ecken',5,3],['Fouls',9,11],['Gelbe Karten',1,2]];
export const finance = [[5,'Juli'],[9,'Aug'],[12,'Sep'],[11,'Okt'],[14,'Nov'],[18.4,'Dez']];
export const euro = value => new Intl.NumberFormat('de-DE',{maximumFractionDigits:2}).format(value/1000000)+' Mio. €';
