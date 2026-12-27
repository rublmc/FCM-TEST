// Test-only fixture source evaluated alongside the kernel by the browser harness.
module.exports = `
function neutralRowDatabase(legacy){
        const state={clubs:legacy.clubs,leagues:legacy.leagues};
        migrateWorldClubs(state);
        const row=Object.values(state.worldClubs);
        const positions='TW TW IV IV LV RV DM ZM OM LM RM LA RA ST ST IV LV RV DM ZM OM LM RM LA RA'.split(' ');
        return {...legacy,worldClubs:state.worldClubs,
            worldRosters:Object.fromEntries(row.map((club,i)=>[club.id,positions.map((pos,j)=>({
                id:'rowp_fixture_'+i+'_'+j,clubId:club.id,name:'TEST ROW '+i+' '+j,pos,age:19+j%12,
                rating:6+j%7/10,contractUntil:2027+j%4,salary:50000,nat:'DE',
                ...(j===0?{research:{nationalTeam:{code:'DE',source:'https://example.invalid/test-fixture'}}}:{})
            }))]))};
}`;
