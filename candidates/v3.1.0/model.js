import * as demo from './data.js';

// Replace this adapter in a later integration. The UI only receives this interface.
export function createPrototypeModel() {
  const state = {
    stadium:3, players:demo.players.map(p=>p.id), formation:'4-2-3-1',
    mentality:'Ausgewogen', press:'Normal', selected:null, tick:5, playing:false,
    chosenTalk:'', sound:false, volume:70, compact:false, unread:[0,1,2],
    dashboardOrder:['next','table','news','tasks'], watch:[], month:11, year:2026
  };
  return {
    data:demo,
    state,
    swap(first, second) {
      const lineup=state.players;
      const a=lineup.indexOf(first), b=lineup.indexOf(second);
      if(a>=0 && b>=0) [lineup[a],lineup[b]]=[lineup[b],lineup[a]];
      state.selected=null;
    },
    advance() {
      if(state.tick<demo.events.length-1) state.tick++;
      if([3,demo.events.length-1].includes(state.tick)) state.playing=false;
    },
    moveSection(id,direction) {
      const from=state.dashboardOrder.indexOf(id), to=from+direction;
      if(from<0 || to<0 || to>=state.dashboardOrder.length)return;
      [state.dashboardOrder[from],state.dashboardOrder[to]]=[state.dashboardOrder[to],state.dashboardOrder[from]];
    },
    exportExample() {
      return {prototype:'3.0.0',configuration:{formation:state.formation,volume:state.volume,stadium:state.stadium}};
    }
  };
}
