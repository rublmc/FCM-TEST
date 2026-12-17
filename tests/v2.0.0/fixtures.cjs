// Fixtures use the legacy match report and ticker shapes from 1.58.0.
const comprehensive = {
    key: 'C:test:0:0', mode: 'cup', label: 'Pokal · Testbericht', matchday: 1, date: '2026-07-12',
    match: {homeId:'fcb',awayId:'bvb',homeName:'FC Bayern München',awayName:'Borussia Dortmund',
        homeGoals:3,awayGoals:3,pens:'5:4',et:true,isHome:true,events:[
            {type:'goal',side:'home',minute:17,playerName:'Harry Kane'},
            {type:'goal',side:'away',minute:45,playerName:'Serhou Guirassy'},
            {type:'goal',side:'home',minute:46,playerName:'Harry Kane'},
            {type:'goal',side:'away',minute:78,playerName:'Eigentor'},
            {type:'goal',side:'home',minute:90,playerName:'Michael Olise'},
            {type:'goal',side:'away',minute:112,playerName:'Serhou Guirassy'},
            {type:'pen-goal',side:'home',minute:120,playerName:'Schütze im Elfmeterschießen'}
        ]},
    highlights:[
        {min:"17'",type:'goal',text:'⚽ TOR FÜR FC BAYERN MÜNCHEN! <strong>Harry Kane</strong> trifft! 1:0!'},
        {min:"45+3'",type:'opp-goal',text:'⚽ TOR FÜR BORUSSIA DORTMUND! <strong>Serhou Guirassy</strong> trifft! 1:1.'},
        {min:"46'",type:'goal',text:'⚽ TOR FÜR FC BAYERN MÜNCHEN! Strafstoß! <strong>Harry Kane</strong> trifft! 2:1!'},
        {min:"78'",type:'opp-goal',text:'⚽ TOR FÜR BORUSSIA DORTMUND! Eigentor! 2:2.'},
        {min:"90+4'",type:'goal',text:'⚽ TOR FÜR FC BAYERN MÜNCHEN! <strong>Michael Olise</strong> trifft! 3:2!'},
        {min:"112'",type:'opp-goal',text:'⚽ TOR FÜR BORUSSIA DORTMUND! <strong>Serhou Guirassy</strong> trifft! 3:3.'}
    ],
    stats:{homePossession:52,homeShots:13,awayShots:11,homeCorners:5,awayCorners:4,
        homeYellows:2,awayYellows:3,homeReds:0,awayReds:1,homeBallWins:8,awayBallWins:7},
    analysis:{headline:{ic:'🏁',t:'Spannender Pokalabend'},verdict:{ic:'✅',t:'Matchplan aufgegangen'},reasons:[],
        buckets:[{l:'01–15',sf:1,sa:0}],metrics:{home:true,philosophy:'balanced',formation:'4-4-2',
            teams:[{shots:13,onTarget:7,offsides:2,xg:1.55},{shots:11,onTarget:6,offsides:1,xg:1.27}],
            players:[{name:'Harry Kane',role:'Zielspieler',xg:.43}],phases:[{n:15,xg:[.18,.08]}]}},
    grades:[],netBalance:180000
};

const legacy = {
    key:'L:bl1:2:0',mode:'league',matchday:2,date:'2026-07-13',
    match:{homeName:'Borussia Dortmund',awayName:'FC Bayern München',homeGoals:1,awayGoals:2,isHome:false,
        events:[{type:'goal',side:'away',minute:105,playerName:'Älterer Name <Test>'},
            {type:'goal',side:'away',minute:13,playerName:'Harry Kane'},
            {type:'goal',side:'home',playerName:''}]},
    stats:{homePossession:0,homeShots:0,awayShots:6,homeCorners:0,awayCorners:4,homeReds:0,awayReds:0},
    analysis:{headline:{ic:'⚽',t:'Alte Analyse'},metrics:{teams:[{xg:.7},{xg:2.1}]}},highlights:[],grades:[]
};

async function ready(page) {
    await page.waitForFunction(()=>window.FCM_APP_LOADED && GameState.activeClubId && document.querySelector('#main-viewport').childElementCount);
}

async function startCareer(page, base, manager='Berichtprüfung') {
    await page.goto(base+'/start.html');
    await page.waitForFunction(()=>packSync.done&&!packSync.running,null,{timeout:90000});
    await page.locator('#btn-new-game').click();
    await page.locator('#input-manager-name').fill(manager);
    await page.locator('#btn-step1-next').click();
    await page.locator('#btn-world-next').click();
    await page.locator('.country-select-btn[data-country="DE"]').click();
    await page.locator('.club-pick-btn[data-club="fcb"]').click();
    await ready(page);
}

module.exports={comprehensive,legacy,ready,startCareer};
