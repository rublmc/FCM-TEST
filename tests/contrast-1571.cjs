const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium, webkit, devices } = require('playwright');
const root = path.resolve(process.env.FCM_SOURCE || 'source');
const metrics = {
    home: true, teams: [
        { xg: 2.68, shots:18, onTarget:7, cross:17, standard:1, turnovers:7, passes:100, complete:85 },
        { xg:.40, shots:2, turnovers:4, passes:100, complete:84 }
    ],
    phases:[{label:'1–15',xg:[.5,.1],shots:[3,1],poss:63,pressure:52,fit:95,n:15},
            {label:'16–30',xg:[.7,.3],shots:[4,1],poss:65,pressure:58,fit:90,n:15}],
    players:[{name:'Testspieler',role:'Innenverteidiger',suitability:95,used:15,shots:1,xg:.12}]
};
(async()=>{
    const css = (await Promise.all(['style.css','interface.css','clean.css','pwa.css'].map(n=>fs.readFile(path.join(root,n),'utf8')))).join('\n');
    await fs.mkdir('reports/screenshots',{recursive:true});
    const result=[];
    for (const [engine,browserType] of [['chromium',chromium],['webkit',webkit]]) {
        const browser = await browserType.launch();
        try {
            for(const [layout,opts] of [['iphone',{...devices['iPhone 13'], locale:'de-DE'}],['small-phone',{viewport:{width:320,height:680},isMobile:true,hasTouch:true,locale:'de-DE'}],['desktop',{viewport:{width:1280,height:900},locale:'de-DE'}]]){
                const context=await browser.newContext(opts);
                try {
                    for(const theme of ['win31','modern-dark']){
                        const page=await context.newPage();
                        await page.setContent(`<!doctype html><html lang="de" data-theme="${theme}"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style></head><body><div id="app-container" data-view="liveticker"><main id="main-viewport" class="bmh-panel"><div class="match-report-card" id="report"></div></main></div></body></html>`);
                        // Production markup functions; only fixture values and HTML-escaping dependency supplied.
                        await page.addScriptTag({content:`function escHtml(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}`});
                        for(const name of ['matchmetrics.js','matchplan.js'])await page.addScriptTag({path:path.join(root,name)});
                        await page.evaluate(m=>{
                            const an={metrics:m,buckets:[],verdict:{ic:'✅',t:'Matchplan aufgegangen'},bw:[3,2],poss:60,reasons:[]};
                            document.getElementById('report').innerHTML=buildMatchAnalysisHtml(an);
                        },metrics);
                        const card=page.locator('.match-metrics');
                        assert.equal(await card.locator('tbody tr').count(),12);
                        assert.deepEqual(await card.locator('tbody tr').first().locator('td').allTextContents(),['2,68','0,40']);
                        await card.getByText('Verlauf in 15-Minuten-Abschnitten',{exact:true}).click();
                        await card.getByText('Spieler und Rollen',{exact:true}).click();
                        assert.equal(await card.locator('details[open]').count(),2);
                        assert.equal(await card.locator('.metric-phases article').count(),2);
                        assert.equal(await card.locator('meter').count(),8);
                        const report=await card.evaluate(el=>{
                            const rgb=c=>c.match(/[\d.]+/g).map(Number);
                            const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
                            const bg=n=>{for(let p=n;p;p=p.parentElement){const c=rgb(getComputedStyle(p).backgroundColor);if(c.length===3||c[3]===1)return c;}return [255,255,255];};
                            const text=[...el.querySelectorAll('h3,th,td,p,li,summary,article strong,article label,article span')].map(n=>{
                                const fg=rgb(getComputedStyle(n).color),back=bg(n);const l1=lum(fg),l2=lum(back);return {text:n.textContent.slice(0,90),ratio:(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)};
                            });
                            const summary=[...el.querySelectorAll('summary')].map(n=>({display:getComputedStyle(n).display,height:n.getBoundingClientRect().height}));
                            return {minContrast:Math.min(...text.map(x=>x.ratio)),failures:text.filter(x=>x.ratio<4.5),summary,overflow:el.scrollWidth-el.clientWidth,tableOverflow:el.querySelector('table').getBoundingClientRect().right-el.getBoundingClientRect().right};
                        });
                        assert.deepEqual(report.failures,[],`${engine}/${layout}/${theme} contrast`);
                        assert.ok(report.summary.every(s=>s.display==='list-item'&&s.height>=44),JSON.stringify(report.summary));
                        assert.ok(report.overflow<=1&&report.tableOverflow<=1,JSON.stringify(report));
                        if(layout==='iphone')await card.screenshot({path:`reports/screenshots/${engine}-${theme}.png`});
                        result.push({engine,layout,theme,minContrast:Math.round(report.minContrast*100)/100,details:true,overflow:report.overflow});
                        await page.close();
                    }
                } finally {await context.close();}
            }
        } finally {await browser.close();}
    }
    console.log(JSON.stringify(result,null,2));
})().catch(err=>{console.error(err);process.exitCode=1;});
