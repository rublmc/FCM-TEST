import {createPrototypeModel} from './model.js';
import {routes,direct,groups,tabs} from './routes.js';
import {renderPage} from './views.js';
import {icon,crest,btn,link,select,row,escape} from './ui.js';

const model=createPrototypeModel(), {state,data}=model;
const app=document.querySelector('#app'), dialog=document.querySelector('#dialog');
const activeTabs={}, filters={};
let route='home', timer, modalTrigger;
const name=id=>routes[id]?.[0]||'Verein';
const symbol=id=>routes[id]?.[1]||'shield';
const primaryGroup={training:'squad',prep:'prep',live:'prep',report:'prep',league:'prep',calendar:'prep',academy:'club',finance:'club',sponsor:'club',office:'club',stadium:'club',settings:'club'};
const navItem=([id,label],active)=>`<a href="#${id}" ${active?'aria-current="page"':''}>${icon(symbol(id))}<span>${label}</span></a>`;
const menu=()=>groups.map(([label,ids])=>`<section class="menu-group"><h3>${label}</h3><div>${ids.map(id=>link(name(id),id,{icon:symbol(id)})).join('')}</div></section>`).join('');
const brand=`<a class="brand" href="#start">FC MANAGER <em>27</em><small>TEST · 3.1.0</small></a>`;
function currentTab() {return tabs[route]?.[activeTabs[route]||0]||'';}
function currentFilter() {return filters[route]||={};}
function renderContent() {
  const filter={...currentFilter(),watch:currentTab()==='Beobachtung'};
  document.querySelector('#content').innerHTML=renderPage(route,currentTab(),model,filter);
}
function render(scroll=false) {
  const initial=!app.firstChild;
  const oldY=window.scrollY;
  const active=primaryGroup[route]||route;
  document.title=`${name(route)} · FC Manager 27`;
  document.documentElement.dataset.compact=String(state.compact);
  app.dataset.route=route;
  app.innerHTML=`
    <aside class="rail">${brand}${groups.map(([label,ids])=>`<nav aria-label="${label}"><h2>${label}</h2>${ids.map(id=>navItem([id,name(id)],id===route)).join('')}</nav>`).join('')}</aside>
    <div class="frame"><div class="chrome"><header class="topbar">
      ${btn(icon('menu'),'menu',{className:'icon-button',attrs:'aria-label="Menü öffnen"'})}${brand}<a class="icon-button notification" href="#office" aria-label="${state.unread.length} ungelesene Nachrichten">${icon('mail')}${state.unread.length?`<sup aria-hidden="true">${state.unread.length>99?"99+":state.unread.length}</sup>`:''}</a></header>
      ${route==='start'?'':`<section class="clubbar"><div>${crest()}<span><b>${data.clubs[0]}</b><small>1. Bundesliga</small></span></div><div>${icon('calendar')}<span><small>Saison</small><b>2026 / 2027</b></span></div><div>${icon('pitch')}<span><small>Spieltag</small><b>12 / 34</b></span></div></section>`}</div>
      <main id="main">${route==='start'?'':`<header class="page-title">${icon(symbol(route))}<h1>${name(route)}</h1>${route==='home'?btn(icon('gear'),'layout',{className:'icon-button',attrs:'aria-label="Bereiche anordnen"'}):''}</header>`}
       ${tabs[route]?`<nav class="tabs" aria-label="Unteransichten">${tabs[route].map((t,i)=>btn(t,'tab:'+i,{attrs:`aria-pressed="${t===currentTab()}"`})).join('')}</nav>`:''}
       <div id="content"></div></main>
       <nav class="dock" aria-label="Hauptnavigation">${direct.map(item=>navItem(item,item[0]===active)).join('')}</nav>
    </div>`;
  if(route==='club') document.querySelector('#content').innerHTML=menu();else renderContent();
  if(scroll||initial)window.scrollTo(0,0);else window.scrollTo(0,oldY);
}
function show(title,contents) {
  if(!dialog.open)modalTrigger=document.activeElement;
  document.querySelector('#dialog-title').textContent=title;
  document.querySelector('#dialog-body').innerHTML=contents;
  if(!dialog.open)dialog.showModal();
}
dialog.addEventListener('close',()=>{if(modalTrigger?.isConnected)modalTrigger.focus()});
function go(id){if(dialog.open)dialog.close(); if(route===id){render(true);return;}location.hash=id;}
function routeFromHash() {
  const id=location.hash.substring(1);
  route=Object.hasOwn(routes,id)||id==='club'?id:'home';
  if(route!=='live')state.playing=false;
  if(dialog.open)dialog.close();
  render(true);
}
function updateTicker() {
  clearInterval(timer);
  if(!state.playing)return;
  timer=setInterval(()=>{model.advance();renderContent();if(!state.playing)clearInterval(timer);},state.speed==='Schnell'?800:1800);
}
function layout(){
  const titles={next:'Nächstes Spiel',table:'Tabelle',news:'Nachrichten',tasks:'Aufgaben'};
  show('Zentrale anordnen',`<label class="toggle">Kompakte Ansicht <input type="checkbox" data-setting="compact" ${state.compact?'checked':''}></label>`+state.dashboardOrder.map(key=>`<div class="layout-line"><b>${titles[key]}</b>${btn('↑','arrange:'+key+',-1',{attrs:`aria-label="${titles[key]} nach oben"`})}${btn('↓','arrange:'+key+',1',{attrs:`aria-label="${titles[key]} nach unten"`})}</div>`).join(''));
}
function act(action) {
  const split=action.indexOf(':');
  const key=split<0?action:action.slice(0,split), value=split<0?'':action.slice(split+1);
  if(key==='menu'){show('Menü',menu());return;}
  if(key==='go'){go(value);return;}
  if(key==='tab'){activeTabs[route]=Number(value);render();return;}
  if(key==='watch'){
    const id=Number(value);
    state.watch=state.watch.includes(id)?state.watch.filter(x=>x!==id):[...state.watch,id];
    renderContent();return;
  }
  if(key==='player'){
    const p=[...data.players,...data.market].find(p=>p.id===Number(value));
    if(p)show(p.name,`<dl class="facts"><dt>Position</dt><dd>${p.pos}</dd><dt>Alter</dt><dd>${p.age}</dd><dt>Stärke</dt><dd>${p.rating}</dd><dt>Fitness</dt><dd>${p.fit} %</dd><dt>Marktwert</dt><dd>${data.euro(p.value)}</dd></dl>`);
    return;
  }
  if(key==='pick'){
    const id=Number(value);
    if(state.selected!==null)model.swap(state.selected,id);else state.selected=id;
    renderContent();
    document.querySelector(`[data-action="pick:${id}"]`)?.focus({preventScroll:true});
    return;
  }
  if(key==='message'){
    const index=Number(value);
    const [,title,desc,date]=data.messages[index];
    state.unread=state.unread.filter(i=>i!==index);
    const number=app.querySelector('.notification sup');
    if(number)number.textContent=state.unread.length||'';
    show(title,`<small>${date}</small><p>${desc}</p>`);return;
  }
  if(key==='mark-read'){state.unread=[];render();return;}
  if(key==='month'){const month=new Date(state.year,state.month+Number(value),1);state.month=month.getMonth();state.year=month.getFullYear();renderContent();return;}
  if(key==='date'||key==='fixture'){
    const fixture=data.fixtures.find(x=>x[0]===Number(value)&&(key==='fixture'||state.month===11&&x[1]==='Dez'));
    show(fixture?`${fixture[0]}. ${fixture[1]}`:'Termin',fixture?`<p>${fixture[2]} · ${fixture[3]} · ${fixture[4]}</p>`:'<p>Kein Termin eingetragen.</p>');return;
  }
  if(key==='start-live'||key==='reset-live'){
    Object.assign(state,{tick:0,playing:false,chosenTalk:''});updateTicker();
    if(key==='start-live'){activeTabs.live=0;go('live');}else renderContent();
    return;
  }
  if(key==='advance'||key==='resume'||key==='toggle-live'){
    if(key==='advance')model.advance();
    if(key==='resume'){model.advance();state.playing=true;}
    if(key==='toggle-live')state.playing=!state.playing;
    updateTicker();renderContent();return;
  }
  if(key==='talk'){
    show('Kabinenansprache',['Ruhig bleiben','Leistung loben','Mehr Einsatz fordern'].map(t=>row(t,'Ansprache wählen','choose-talk:'+t,'mail')).join(''));return;
  }
  if(key==='choose-talk'){state.chosenTalk=value;dialog.close();renderContent();return;}
  if(key==='layout'){layout();return;}
  if(key==='arrange'){const [id,direction]=value.split(',');model.moveSection(id,Number(direction));render();layout();dialog.querySelector(`[data-action="arrange:${value}"]`)?.focus();return;}
  if(key==='import'){show('Daten importieren','<p>Die Dateiauswahl demonstriert den Importdialog. Dateien werden nicht eingelesen.</p>'+select('Paketart','package',['Datenbank','Grafiken','Sound','Spielstand'],state.package)+'<label class="field">Datei auswählen<input type="file" accept=".zip,.json" data-demo-file></label><p id="file-result" role="status"></p>');return;}
  if(key==='export'){
    const url=URL.createObjectURL(new Blob([JSON.stringify(model.exportExample(),null,2)],{type:'application/json'}));
    const a=Object.assign(document.createElement('a'),{href:url,download:'FCM27_Prototypbeispiel.json'});
    a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
  }
  if(key==='career'||key==='load'){
    show(key==='career'?'Neue Karriere':'Spielstand laden',`<p>Beispielkarriere · Deutschland · 1. Bundesliga</p>${link(data.clubs[0],'home',{primary:true,icon:'shield'})}`);return;
  }
  if(key==='speed'){show('Spieltempo',select('Tempo','speed',['Normal','Schnell'],state.speed));return;}
  if(key==='language'){show('Sprache','<p>Deutsch</p>');return;}
  if(key==='offline'){show('App & Offline','<p>Diese Vorschau läuft als eigenständige Website. Offline-Installation gehört zur späteren Integration.</p>');return;}
  if(key==='about'){show('FC Manager 27','<p>Version 3.1.0 · Designprototyp</p><p>Beispielkarriere mit fiktiven Vereinen und Daten.</p>');return;}
  if(key==='info')show(value,'<p>Detailansicht der Beispielkarriere.</p>');
}
document.addEventListener('click',event=>{
  const action=event.target.closest('[data-action]');
  if(action)act(action.dataset.action);
});
document.addEventListener('change',event=>{
  const input=event.target, key=input.dataset.setting;
  if(input.hasAttribute('data-demo-file')){
    document.querySelector('#file-result').textContent=input.files[0]?.name||'';
    return;
  }
  if(!key)return;
  if(key==='filter-pos'){currentFilter().pos=input.value;renderContent();document.querySelector('[data-setting="filter-pos"]')?.focus();return;}
  state[key]=input.type==='checkbox'?input.checked:input.type==='range'||key==='stadium'?Number(input.value):input.value;
  if(key==='compact')render();
  else if(!dialog.open){renderContent();document.querySelector(`[data-setting="${key}"]`)?.focus({preventScroll:true});}
});
document.addEventListener('input',event=>{
  const input=event.target;
  if(input.dataset.filter!=='query')return;
  currentFilter().query=input.value;
  const position=input.selectionStart;
  renderContent();
  const next=app.querySelector('[data-filter="query"]');
  next.focus({preventScroll:true});next.setSelectionRange(position,position);
});
window.addEventListener('hashchange',routeFromHash);
routeFromHash();
