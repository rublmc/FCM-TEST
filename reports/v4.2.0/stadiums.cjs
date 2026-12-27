const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, webkit } = require('playwright');

const engine = process.argv[2] || 'chromium';
const base = process.env.BASE || 'http://127.0.0.1:4201/';
const version = v => base + 'candidates/v' + v + '/';
const privatePath = process.env.FCM_STADIUMS;
const dbPath = process.env.FCM_DATABASE;
const fixtures = 'fixtures/v2.3.0';
const bundledIds = 'fcb bvb b04 rbl vfb sge scf m05 bmg svw tsg fcu fca koe hsv s04 scp sve'.split(' ').sort();
const data = async file => (await fs.readFile(file)).toString('base64');

const hook = `
export const qa = {
    career() {
        const d=core.prepare(1);
        return d.create('Stadionprobe',['DE'],'DE','fcb');
    },
    saveText() {return serializeGameState();},
    snapshot() {
        const fields=JSON.parse(serializeGameState());
        return Object.fromEntries(['activeClubId','players','clubs','schedule','finance','stadiumProject'].map(k=>[k,fields[k]]));
    },
    async verify() {
        const installed=PackageStore.get('stadiums');
        const decoded={};
        for(const [id,entry] of Object.entries(installed.data.stadiums)){
            const image=new Image();
            image.src=PackageStore.stadiumPhoto(id);
            await image.decode();
            if(image.naturalWidth!==entry.width||image.naturalHeight!==entry.height)throw Error(id);
            decoded[id]=[image.naturalWidth,image.naturalHeight];
        }
        core.releaseStadiumPhoto();
        return decoded;
    },
    async future(bytes) {
        const leagues=new Set(['bl1','en1','es1','it1','fr1']);
        const db=PackageStore.get('database:fcm27-2026-27').data;
        const ids=Object.values(db.clubs).filter(c=>leagues.has(c.leagueId)).map(c=>c.id);
        const tile=Uint8Array.from(atob(bytes),c=>c.charCodeAt(0));
        const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',tile)),n=>n.toString(16).padStart(2,'0')).join('');
        const entry={path:'stadiums/shared.webp',sha256,width:80,height:40};
        const stadiums=Object.fromEntries(ids.map(id=>[id,entry]));
        const manifest={schemaVersion:1,packageType:'stadiums',packageId:'fcm27-stadiums',name:'Neutrale Testflächen',version:'1.4.0',
            compatibleGameVersions:'>=4.2.0 <5.0.0',entryPoint:'stadiums.json'};
        const zip=()=>PackageZip.createStored({'manifest.json':JSON.stringify(manifest),'stadiums.json':JSON.stringify({stadiums}),[entry.path]:tile});
        const good=zip();
        const failures={};
        const bad=async (label,pattern,file) => {
            try { await core.install(file,'stadiums'); failures[label]=false; }
            catch(err){ failures[label]=pattern.test(err.message); }
        };
        await bad('zip',/ZIP/,new File(['Fehlerhaftes ZIP'],'kaputt.zip'));
        entry.sha256='0'.repeat(64);
        await bad('sha',/SHA-256/,zip());
        entry.sha256=sha256;
        stadiums.fcb={...entry,path:'stadiums/../shared.webp'};
        await bad('path',/Stadionbildpfad/,zip());
        stadiums.fcb=entry;
        stadiums.FCB=entry;
        await bad('duplicate',/doppelte/,zip());
        delete stadiums.FCB;
        manifest.compatibleGameVersions='9.0.0';
        await bad('version',/kompatibel/,zip());
        return {good:Array.from(new Uint8Array(await good.arrayBuffer())),failures};
    },
    naming(enabled) {
        GameState.sponsors.naming=enabled?{stadiumName:'Quantis Arena'}:null;
    },
    async switchClub(id){
        const original=getCareerContractOffers;
        const careers=ensureCareerInitialized();
        careers.lastSwitchSeason=null;
        if(!careerProfile(careers).seasons)recordCareerSeason(5,18,false,false,'Test');
        GameState.meta.phase='preseason';
        GameState.meta.preseasonWeek=1;
        GameState.agenda=[];
        getCareerContractOffers=()=>[{clubId:id,salary:700000,years:2,goal:'mid'}];
        try{return await acceptCareerOffer(id);}
        finally{getCareerContractOffers=original;}
    },
    unpicturedClub() {
        return Object.keys(GameState.clubs).find(id=>GameState.clubs[id].leagueId==='bl2'&&!PackageStore.get('stadiums').data.stadiums[id]);
    },
    build() {
        const before=clubOps.stadium().facilities.capacity;
        const available=clubOps.stadium().offers.find(o=>!o.blocked&&/platz/i.test(o.title));
        if(!available)throw Error('Keine Ausbauoption');
        clubOps.action('stadium-build',available.id);
        GameState.meta.currentDate=GameState.stadiumProject.etaISO;
        processStadiumProject();
        return [before,clubOps.stadium().facilities.capacity];
    }
};`;

async function scenario(browser){
    const viewport=engine==='webkit'?{width:390,height:844}:{width:1280,height:800};
    const context=await browser.newContext({serviceWorkers:'block',acceptDownloads:true,viewport});
    const oldHook='\nexport const qa={'+
        'career(){const d=core.prepare(1);return d.create("Stadionprobe",["DE"],"DE","fcb");},'+
        'saveText(){return serializeGameState();}};';
    for(const [v,suffix] of [['4.1.1',oldHook],['4.2.0',hook]]) {
        const code=await fs.readFile('candidates/v'+v+'/kernel.js','utf8');
        await context.route('**/candidates/v'+v+'/kernel.js',r=>r.fulfill({contentType:'application/javascript',body:code+suffix}));
    }
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const q=(name,...args)=>page.evaluate(async({name,args})=>(await import('./kernel.js')).qa[name](...args),{name,args});
    const pkg=async (filename,kind) => page.evaluate(async({bytes,kind})=>{
        const {core}=await import('./kernel.js');
        const file=new File([Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))],kind+'.zip',{type:'application/zip'});
        const at=performance.now(),p=await core.install(file,kind);
        return {name:p.manifest.name,ms:Math.round(performance.now()-at),count:p.count,version:p.manifest.version};
    },{bytes:await data(filename),kind});
    await page.goto(version('4.1.1'));
    await page.locator('[data-action=career]').waitFor();
    await pkg(dbPath,'database');
    await q('career');
    const oldSave=await q('saveText');
    await page.goto(version('4.2.0'));
    await page.locator('[data-action=career]').waitFor();
    await pkg(dbPath,'database');
    await pkg(fixtures+'/neutral-graphics.zip','graphics');
    await pkg(fixtures+'/neutral-sound.zip','sound');
    const saveId=await page.evaluate(async text=>{
        const {core}=await import('./kernel.js');
        const id=await core.import(new File([text],'4.1.1.json'));
        await core.open(id);
        return id;
    },oldSave);
    assert(saveId);
    const route=async hash=>{
        await page.evaluate(hash=>location.hash=hash,hash);
        await page.waitForSelector('[data-route="'+hash.split('/')[0]+'"]');
    };
    const image=page.locator('.individual-stadium img');
    await route('home');
    await page.locator('.stadium-art svg').waitFor();
    assert.equal(await image.count(),0);
    const original=await q('snapshot');
    const installed=await pkg(privatePath,'stadiums');
    assert.equal(installed.count,18); assert.equal(installed.version,'1.0.0');
    assert.deepEqual(await q('snapshot'),original);
    assert.doesNotMatch(await q('saveText'), /stadiums\/|blob:/);
    const decoded=await q('verify');
    assert.deepEqual(Object.keys(decoded).sort(),bundledIds);
    await route('stadium');
    await image.waitFor();
    const picture=()=>image.evaluate(async el=>{await el.decode();return [el.src,el.naturalWidth,el.naturalHeight];});
    assert.deepEqual((await picture()).slice(1),decoded.fcb);
    await q('naming',true);
    await route('home');
    await page.getByText('Quantis Arena · Stadionprobe').waitFor();
    const bayern=await picture();
    assert.deepEqual(await q('switchClub','bvb'),{ok:true,clubId:'bvb'});
    await route('stadium');
    const dortmund=await picture();
    assert.notEqual(dortmund[0],bayern[0]);
    assert.deepEqual(dortmund.slice(1),decoded.bvb);
    assert.equal(await page.evaluate(async url=>fetch(url).then(()=>true,()=>false),bayern[0]),false);
    const noPicture=await q('unpicturedClub');
    assert.deepEqual(await q('switchClub',noPicture),{ok:true,clubId:noPicture});
    await route('home');
    await page.locator('.stadium-art svg').waitFor();
    assert.equal(await image.count(),0);
    assert.deepEqual(await q('switchClub','fcb'),{ok:true,clubId:'fcb'});
    await q('naming',false);
    const [beforeCapacity,afterCapacity]=await q('build');
    assert(afterCapacity>beforeCapacity);
    await route('stadium');
    await page.locator('[data-action="club:stadium-view:"]').click();
    await page.locator('.stadium-viewer canvas').waitFor();
    const canvas=await page.locator('.stadium-viewer canvas').getAttribute('aria-label');
    assert.match(canvas, new RegExp(afterCapacity.toLocaleString('de-DE').replace(/\./g,'\\.')+' Plätze'));
    await page.locator('#dialog header button').click();
    const result=await q('future',await data(process.env.NEUTRAL_WEBP));
    assert.deepEqual(result.failures,{zip:true,sha:true,path:true,duplicate:true,version:true});
    const current=()=>page.evaluate(async()=> (await import('./kernel.js')).core.packages());
    assert.equal((await current()).find(p=>p.key==='stadiums').version,'1.0.0');
    const download=page.waitForEvent('download');
    await page.evaluate(async()=> (await import('./kernel.js')).core.download('stadiums'));
    const exported=await (await download).path();
    assert.deepEqual(await fs.readFile(exported),await fs.readFile(privatePath));
    await page.evaluate(async()=> (await import('./kernel.js')).core.removePackage('stadiums'));
    await route('home');
    await page.locator('.stadium-art svg').waitFor();
    assert.equal(await image.count(),0);
    assert.deepEqual((await current()).map(p=>p.key).sort(),['database:fcm27-2026-27','graphics','sound']);
    await pkg(exported,'stadiums');
    await page.evaluate(async(bytes)=>{
        const {core}=await import('./kernel.js');
        await core.install(new File([new Uint8Array(bytes)],'future.zip'),'stadiums');
        await core.save();
    },result.good);
    const future=(await current()).find(p=>p.key==='stadiums');
    assert.deepEqual([future.version,future.images,future.count],['1.4.0',1,96]);
    assert.equal(Object.keys(await q('verify')).length,96);
    await page.goto(version('4.2.0'));
    await page.locator('[data-action=continue]').first().click();
    await route('home');
    await picture();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.setViewportSize({width:320,height:680});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.setViewportSize({width:1440,height:900});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine,installed,decoded:Object.keys(decoded).length,upgrade:[beforeCapacity,afterCapacity],
        future:future.count,unique:future.images,negative:result.failures,fixtureClubChange:true}));
    await context.close();
}

(async()=>{
    const browser=engine==='webkit'?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
    try{await scenario(browser);}finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
