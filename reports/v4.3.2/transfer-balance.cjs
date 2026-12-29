const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function run(version, scenario) {
  const kernel = fs.readFileSync(`candidates/v${version}/kernel.js`, 'utf8');
  const functions = kernel.slice(kernel.indexOf('const POS_GROUP_OF ='), kernel.indexOf('function maybeUnsolicitedOffer()'));
  const buyer = {id:'row_buyer',leagueId:'test',budget:1_000_000};
  const seller = {id:'seller',leagueId:'test',budget:10_000_000};
  const position = (club,pos,ratings) => ratings.map((rating,i) => ({id:`${club}_${pos}_${i}`,clubId:club,pos,rating,age:21,contractUntil:2029}));
  const buyerPlayers = ['TW','ZM','ST'].flatMap(pos=>position(buyer.id,pos,
    Array(pos==='ZM'?7:pos==='TW'?2:4).fill(7.1))).concat(position(buyer.id,'IV',[5.9,5.9,5.9,5.9,5.9]));
  const defenders = scenario==='cover' ? [6.8,4,4,4] : [6.4,6.8,6.9,4,4];
  const sellerPlayers = position(seller.id,'IV',defenders).concat(position(seller.id,'ZM',Array(15).fill(6)));
  sellerPlayers[0].loanFee = 900_000;
  if (scenario==='loans') {
    sellerPlayers[1].loanFee = 60_000;
    sellerPlayers[2].loanFee = 70_000;
  }
  const loans=[];
  const context = {
    GameState:{clubs:{[buyer.id]:buyer,[seller.id]:seller},leagues:{test:{tier:1}},players:[...buyerPlayers,...sellerPlayers],
      meta:{season:'2026/27',phase:'summer',currentDate:'2026-07-01'},activeClubId:'manager'},
    isTransferWindowOpen:()=>true,getCurrentSeasonEndYear:()=>2027,getTransferClubs:()=>[buyer,seller],
    getTransferClub:id=>id===buyer.id?buyer:id===seller.id?seller:null,
    movePlayerToClub:(player,to)=>{player.clubId=to;},
    getAiTransferLiquidity:()=>({available:600_000,reserve:400_000}),
    calculateTransferFee:()=>scenario==='cover'?200_000:2_000_000,
    loanBaseFee:p=>p.loanFee,calculateExpectedSalary:()=>120_000,
    executeRivalLoan:(player,contract,owner)=>{loans.push({id:player.id,fee:contract.fee});player.clubId=contract.clubId;player.loanFrom=owner;return true;},
    getInternationalTransferProfile:()=>({domestic:false,weight:0}),
    aiPositionAllows:()=>true,addInbox:()=>{},getLeagueCountry:()=>'',getClubCountry:()=>'',
    isWorldClubId:id=>id.startsWith('row_'),MAX_SQUAD_SIZE:30,
    getAnyClubName:id=>id,updateStatisticsTransfer:()=>{},recordInternationalTransfer:()=>{},
    checkNewspaperTransfer:()=>{},chronicleTransfer:()=>{},formatMoneyShort:String
  };
  vm.createContext(context);
  vm.runInContext('Math.random=()=>0.1;\n'+functions+'\nrunAiTransferRound("summer",0);',context);
  return {loans,defendersLeft:sellerPlayers.filter(p=>p.clubId===seller.id&&p.pos==='IV').length,buyerBudget:buyer.budget};
}

assert.equal(run('4.3.1','cover').defendersLeft,3);
const cover=run('4.3.2','cover');
assert.equal(cover.defendersLeft,4);
assert.equal(cover.buyerBudget,1_000_000);
assert.deepEqual(run('4.3.1','loans').loans,[]);
assert.deepEqual(run('4.3.2','loans').loans,[{id:'seller_IV_2',fee:70_000}]);
console.log('Transfervergleich bestanden: Abwehrbesetzung geschützt und beste bezahlbare Leihe gewählt.');
