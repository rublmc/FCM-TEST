import {connectStatistics,statisticsPage} from './statistics.js';
import {clubPage,clubRoutes,connectClub,negotiationAt} from './club.js';
import {matchOps} from './kernel.js';
import {matchPage,matchRoutes,connectMatch} from './match.js';
import {teamPage, teamRoutes, filterRoster, view as teamView} from './team.js';
import {connectTeam} from './team-actions.js';
import {core,restOps} from './kernel.js';
import {careerPage,notification,clubbar} from './career.js';
import {connect} from './actions.js';
import {createPrototypeModel} from './model.js';
import {routes,direct,groups,tabs} from './routes.js';
import {renderPage} from './views.js';
import {icon,crest,btn,link,select,row,escape,displayDate,formatVisibleDates} from './ui.js';

const model=createPrototypeModel(), {state,data}=model;
const app=document.querySelector('#app'), dialog=document.querySelector('#dialog');
const activeTabs={}, filters={};
let route='home', timer, modalTrigger;
const name=id=>routes[id]?.[0]||'Verein';
const symbol=id=>routes[id]?.[1]||'shield';
const primaryGroup={training:'squad',prep:'prep',live:'prep',report:'prep',league:'prep',statistics:'prep',calendar:'prep',academy:'club',finance:'club',sponsor:'club',office:'club',stadium:'club',settings:'club'};
const navItem=([id,label],active)=>`<a href="#${id}" ${active?'aria-current="page"':''}>${icon(symbol(id))}<span>${label}</span></a>`;
const menu=()=>groups.map(([label,ids])=>`<section class="menu-group"><h3>${label}</h3><div>${ids.map(id=>link(name(id),id,{icon:symbol(id)})).join('')}</div></section>`).join('');
const brand=`<a class="brand" href="#start">FC MANAGER <em>27</em><small>TEST · 3.6.3</small></a>`;
function currentTab() {return tabs[route]?.[activeTabs[route]||0]||'';}
function currentFilter() {return filters[route]||={};}
const integrated=['home','start','office','settings'];
function renderContent(snapshot) {
  matchOps.resumeAudio();
  const filter={...currentFilter(),watch:currentTab()==='Beobachtung'};
  document.querySelector('#content').innerHTML=integrated.includes(route)
    ?careerPage(route,currentTab(),snapshot??core.snapshot(),state)
    :route==='statistics'?statisticsPage(currentTab())
    :matchRoutes.includes(route)?negotiationAt(route,currentTab())+matchPage(route,currentTab())
    :teamRoutes.includes(route)?teamPage(route,currentTab())
    :clubRoutes.includes(route)?clubPage(route,currentTab())
    :'<p class="preview-note">Designvorschau · Beispieldaten · nicht integriert</p>'+renderPage(route,currentTab(),model,filter);
  formatVisibleDates(document.querySelector('#content'));
  if(route==='squad')filterRoster();
  if(['home','office','calendar'].includes(route)){
    const title=matchOps.celebration();
    if(title)document.querySelector('#content').insertAdjacentHTML('afterbegin','<section class="panel panel-body"><p>'+escape(title.name)+'</p>'+btn('Weiter','match-celebrate')+'</section>');
  }
}
function render(scroll=false) {
  const snapshot=core.snapshot();
  const initial=!app.firstChild;
  const oldY=window.scrollY;
  const active=primaryGroup[route]||route;
  document.title=`${name(route)} · FC Manager 27`;
  document.documentElement.dataset.compact=String(state.compact);
  app.dataset.route=route;
  app.innerHTML=`
    <aside class="rail">${brand}${groups.map(([label,ids])=>`<nav aria-label="${label}"><h2>${label}</h2>${ids.map(id=>navItem([id,name(id)],id===route)).join('')}</nav>`).join('')}</aside>
    <div class="frame"><div class="chrome"><header class="topbar">
      ${btn(icon('menu'),'menu',{className:'icon-button',attrs:'aria-label="Menü öffnen"'})}${brand}${notification(snapshot?.unread||0)}</header>
      ${route==='start'?'':clubbar(snapshot)}</div>
      <main id="main">${route==='start'?'':`<header class="page-title">${icon(symbol(route))}<h1>${name(route)}</h1>${(route==='home'||(snapshot&&teamRoutes.includes(route)))?btn(icon('gear'),route==='home'?'layout':'team-layout',{className:'icon-button',attrs:'aria-label="Bereiche anordnen"'}):''}</header>`}
       ${tabs[route]?`<nav class="tabs" aria-label="Unteransichten">${tabs[route].map((t,i)=>btn(t,'tab:'+i,{attrs:`aria-pressed="${t===currentTab()}"`})).join('')}</nav>`:''}
       <div id="game-status" role="status"></div><div id="content"></div></main>
       <nav class="dock" aria-label="Hauptnavigation">${direct.map(item=>navItem(item,item[0]===active)).join('')}</nav>
    </div>`;
  formatVisibleDates(document.querySelector('.chrome'));
  if(route==='club') document.querySelector('#content').innerHTML=menu();else renderContent(snapshot);
  if(scroll||initial)window.scrollTo(0,0);else window.scrollTo(0,oldY);
}
function show(title,contents) {
  if(!dialog.open)modalTrigger=document.activeElement;
  document.querySelector('#dialog-title').textContent=displayDate(title);
  document.querySelector('#dialog-body').innerHTML=contents;
  formatVisibleDates(document.querySelector('#dialog-body'));
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
dialog.addEventListener('close',()=>{if(modalTrigger?.isConnected)modalTrigger.focus()});
function go(target,tab){
  const [id]=target.split('/');
  const hash=tab===undefined?target:id+'/'+encodeURIComponent(tabs[id]?.[tab]||'');
  if(dialog.open)dialog.close();
  if(location.hash==='#'+hash){routeFromHash();return;}
  location.hash=hash;
}
function routeFromHash() {
  const [id,encodedTab='']=location.hash.substring(1).split('/');
  const index=tabs[id]?.findIndex(tab=>encodeURIComponent(tab)===encodedTab||tab===encodedTab);
  if(index>=0)activeTabs[id]=index;
  teamView.selected=null;teamView.editing=false;teamView.philosophy=null;
  const live=matchOps.live();
  if(!core.current&&id==='live'){location.replace('#start');return}
  if(live&&id!=='live'){location.replace('#live');return}
  if(!live&&matchOps.nationalFixture()&&id!=='tactics'){location.replace('#tactics');return}
  if(matchOps.interview()&&id!=='interview'){location.replace('#interview');return}
  route=Object.hasOwn(routes,id)||id==='club'?id:'start';
  if(route!=='live')state.playing=false;
  if(dialog.open)dialog.close();
  render(true);
}
function updateTicker() {
  clearInterval(timer);
  if(!state.playing)return;
  timer=setInterval(()=>{model.advance();renderContent();if(!state.playing)clearInterval(timer);},state.speed==='Schnell'?800:1800);
}
function saveLayout(){
  core.preference('dashboard',{order:[...state.dashboardOrder],compact:state.compact})
    .catch(error=>show('Anordnung nicht gespeichert',escape(error.message)));
}
function layout(){
  const titles={next:'Nächstes Spiel',table:'Tabelle',news:'Nachrichten',tasks:'Aufgaben'};
  show('Zentrale anordnen',`<label class="toggle">Kompakte Ansicht <input type="checkbox" data-setting="compact" ${state.compact?'checked':''}></label>`+state.dashboardOrder.map(key=>`<div class="layout-line"><b>${titles[key]}</b>${btn('↑','arrange:'+key+',-1',{attrs:`aria-label="${titles[key]} nach oben"`})}${btn('↓','arrange:'+key+',1',{attrs:`aria-label="${titles[key]} nach unten"`})}</div>`).join(''));
}
function act(action) {
  const split=action.indexOf(':');
  const key=split<0?action:action.slice(0,split), value=split<0?'':action.slice(split+1);
  if(matchCommand(action)||teamCommand(action)||clubCommand(action)||command(key,value))return;
  if(key==='office'){
    const [action,choice]=value.split(':');
    try{if(restOps.officeAction(action,choice))render();}catch(err){show('Büro','<p>'+escape(err.message)+'</p>');}
    return;
  }
  if(key==='menu'){show('Menü',menu());return;}
  if(key==='go'){go(value);return;}
  if(key==='tab'){
    teamView.selected=null;teamView.editing=false;activeTabs[route]=Number(value);
    if(route==='live'&&currentTab()==='Aufstellungen')matchOps.pauseForTactics();
    render();return;
  }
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
  if(key==='arrange'){const [id,direction]=value.split(',');model.moveSection(id,Number(direction));saveLayout();render();layout();dialog.querySelector(`[data-action="arrange:${value}"]`)?.focus();return;}
  if(key==='info')show(value,'<p>Detailansicht der Beispielkarriere.</p>');
}
document.addEventListener('click',event=>{
  const action=event.target.closest('[data-action]');
  if(action?.isConnected&&!action.disabled)act(action.dataset.action);
});
document.addEventListener('change',event=>{
  const input=event.target, key=input.dataset.setting;
  if(!key||key.startsWith('club-'))return;
  if(key==='filter-pos'){currentFilter().pos=input.value;renderContent();document.querySelector('[data-setting="filter-pos"]')?.focus();return;}
  state[key]=input.type==='checkbox'?input.checked:input.type==='range'||key==='stadium'?Number(input.value):input.value;
  if(key==='compact'){saveLayout();render();}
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
const teamCommand=connectTeam({show,refresh:render,currentRoute:()=>route});
const command=connect({show,go,render});
const matchCommand=connectMatch({show,refresh:renderContent});
const clubCommand=connectClub({show,go,refresh:renderContent,currentView:()=>[route,currentTab()]});
connectStatistics(renderContent);
for(const event of ['touchend','click','keydown'])document.addEventListener(event,()=>matchOps.unlock(),{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{
  matchOps.visibility();
  if(!document.hidden)void core.awake();
});
const coreRoutes={liveticker:'live',weekplan:'prep',matchprep:'prep',intl:'league',trainer:'career-block'};
let shownLivePhase;
window.addEventListener('fcm-match',event=>{
  const target=event.detail.route;
  if(target){go(coreRoutes[target]||target,target==='intl'?tabs.league.indexOf('Nationalteams'):target==='tactics'?0:undefined);return;}
  const live=route==='live'?matchOps.live():null;
  const phase=live?.phase;
  const samePhase=phase===shownLivePhase;
  shownLivePhase=phase;
  if(route==='live'&&samePhase&&document.activeElement?.matches('[data-match-change]')){
    const next=document.createElement('template');
    next.innerHTML=matchPage(route,currentTab());
    const score=next.content.querySelector('[data-live-score]');
    if(score){formatVisibleDates(score);document.querySelector('[data-live-score]')?.replaceWith(score);}
    return;
  }
  renderContent();
});
window.addEventListener('fcm-status',event=>{
  const node=document.querySelector('#game-status');
  if(node&&typeof event.detail==='string')node.textContent=displayDate(event.detail);
});
window.addEventListener('fcm-inbox',()=>{
  const snapshot=core.snapshot();
  if(!snapshot)return;
  document.querySelector('.notification')?.replaceWith(
    document.createRange().createContextualFragment(notification(snapshot.unread)));
  if(['home','office'].includes(route))renderContent(snapshot);
});
try{
  await core.initialize();
  const saved=core.profile().dashboard;
  if(Array.isArray(saved?.order)&&saved.order.length===state.dashboardOrder.length&&
    state.dashboardOrder.every(id=>saved.order.includes(id)))state.dashboardOrder=saved.order;
  state.compact=saved?.compact===true;
  window.addEventListener('hashchange',routeFromHash);
  routeFromHash();
}catch(err){
  console.error(err);
  show('Start fehlgeschlagen','<p>'+escape(err.message)+'</p><a class="button" href="./">Erneut versuchen</a>');
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(error=>console.warn(error));
