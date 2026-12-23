// Adapt the original DOM callbacks by replacing form reads and removing old view callbacks.
function adaptClubCallbacks(read, acorn){
  const cases=[
    ['submitTransfer','transfers.js','bindTransferNegotiationPanel'],
    ['submitTransferFee','transfers.js','bindTransferFeeNegotiation'],
    ['submitSale','transfers.js','bindSaleNegotiation'],
    ['submitLoan','loans.js','bindLoanNegotiation'],
    ['submitLoanPlayer','loans.js','bindLoanPlayerNegotiation'],
    ['submitContract','squad.js','renderContractsView','const club=managedClub(),squad=getClubPlayers(),seasonEnd=getCurrentSeasonEndYear();'],
    ['submitYouth','squad.js','bindYouthNegotiation'],
    ['submitCoach','coach.js','bindCoachNegotiation'],
    ['submitStaff','staff.js','bindStaffTabEvents','const club=managedClub();'],
    ['submitSponsor','sponsors.js','renderSponsorsView','const club=managedClub(),seasonEnd=getCurrentSeasonEndYear();']
  ];
  const readNumber=(name,fallback)=>`Number(values[${JSON.stringify(name)}]??${fallback})`;
  return cases.map(([name,file,fn,prelude=''])=>{
    const source=read(file);
    const decl=acorn.parse(source,{ecmaVersion:2024}).body.find(d=>d.id?.name===fn);
    if(!decl)throw Error('Missing callback owner '+fn);
    const original=source.slice(decl.start,decl.end);
    const marker='onSubmit: () => ';
    const start=original.indexOf(marker);
    if(start<0||original.indexOf(marker,start+1)>=0)throw Error('Ambiguous callback for '+fn);
    const body=acorn.parseExpressionAt(original,start+marker.length-6,{ecmaVersion:2024}).body;
    const block=original.slice(body.start+1,body.end-1)
      .replace(/readPlayerNegoSelection\(\)/g,`({years:${readNumber('nego-years',2)},salary:${readNumber('nego-salary',1)},bonus:${readNumber('nego-bonus',0)}})`)
      .replace(/readLoanSelection\(\)/g,`({fee:${readNumber('nego-loan-fee',1)},share:${readNumber('nego-loan-share',1)},option:${readNumber('nego-loan-option',0)}})`)
      .replace(/document.getElementById\('([^']+)'\)\.value/g,(_,key)=>`values[${JSON.stringify(key)}]`)
      .replace("const shareEl = document.getElementById('nego-sp-share');","const shareEl = slot==='kit';")
      .replace('parseFloat(shareEl.value)',"parseFloat(values['nego-sp-share'])")
      .replace(/\b(?:rerender\(\)|renderContractsView\(viewport\)|renderSponsorsView\(viewport\));/g,'')
      .replace(/^[ \t]+$/gm,'');
    if(/\bdocument\b|\bviewport\b/.test(block))throw Error('DOM dependency in '+fn);
    return `// ${file} · ${fn}\nfunction ${name}(values){\n${prelude}\n${block}\n}\n`;
  }).join('\n');
}
module.exports=adaptClubCallbacks;
