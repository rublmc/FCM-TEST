// Static screening. Dynamic dispatch, user imports and dormant game modes require manual review.
const fs=require('fs'),{Linter}=require('eslint'),postcss=require('postcss'),path=require('path');
const root=process.argv[2]||'baseline',all=fs.readdirSync(root,{recursive:true}).filter(x=>fs.statSync(path.join(root,x)).isFile());
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const texts=all.filter(x=>/\.(js|html|css|webmanifest)$/.test(x)).map(read).join('\n'),program=all.filter(f=>/\.(js|html)$/.test(f)).map(read).join('\n');
const out={files:{},screening:{},css:{},dependencies:{},runtimeBytes:0},l=new Linter();
const globals={};
for(const file of all){
 const bytes=fs.statSync(path.join(root,file)).size;out.runtimeBytes+=bytes;
 const row=out.files[file]={bytes};
 if(/\.(js|css|html|webmanifest)$/.test(file)){
 const s=read(file);
 for(const [key,re] of Object.entries({handlers:/addEventListener\(/g,timers:/setTimeout\(|setInterval\(|requestAnimationFrame\(/g,storage:/localStorage|indexedDB|storeSet\(|saveGame\(/g,templates:/innerHTML|insertAdjacentHTML/g,console:/console\.\w+/g,styles:/style="/g,events:/\son\w+="/g}))row[key]=(s.match(re)||[]).length;
 if(file.endsWith('.html'))out.dependencies[file]=Array.from(s.matchAll(/(?:src|href)="([^"?]+)(?:\?[^"]*)?"/g),m=>m[1]);
 if(file.endsWith('.js')){
 const config={languageOptions:{sourceType:'script',ecmaVersion:'latest'},rules:{'no-unused-vars':'warn','no-dupe-keys':'error','no-redeclare':'error','no-unreachable':'error','no-dupe-args':'error','no-duplicate-case':'error','no-func-assign':'error','no-constant-binary-expression':'warn','no-debugger':'error'}};
 const a=l.verify(s,config);
 const src=l.getSourceCode();
 if(src)for(const v of src.scopeManager.globalScope.variables.filter(v=>v.defs.length)) (globals[v.name]??=[]).push(file);
 out.screening[file]=a.filter(x=>x.ruleId!=='no-unused-vars'||!x.message.includes('defined')||texts.split(x.message.split("'")[1]).length<=2).map(x=>[x.line,x.ruleId,x.message]);
 }
 if(file.endsWith('.css')){
 const selectors=[],repeat=[],missing=[],important=[],seen=new Set();
 postcss.parse(s).walkRules(rule=>{
 selectors.push(rule.selector);
 const id=rule.selector+':'+rule.toString().split('{').slice(1).join('{');
 if(seen.has(id))repeat.push(rule.source.start.line);seen.add(id);
 if(/^\[data-ng-style="ng-\w+"\]$/.test(rule.selector)&&!program.includes(rule.selector.split('"')[1]))missing.push(rule.selector);
 rule.walkDecls(d=>{if(d.important)important.push([rule.selector,d.prop])});
 });
 out.css[file]={rules:selectors.length,repeat,missing,important,selectors};
 }
 }
}
out.sharedNames=Object.fromEntries(Object.entries(globals).filter(([,v])=>v.length>1));
fs.writeFileSync('reports/v2.3.2/'+root+'-audit.json',JSON.stringify(out,null,1));
console.log(all.length,out.runtimeBytes,out.sharedNames);
for(const [f,v] of Object.entries(out.css))console.log(f,v.rules,v.repeat.length,v.missing.length,v.important.length);
for(const [f,v] of Object.entries(out.screening))if(v.length)console.log(f,v.length,v.map(x=>x[0]+':'+x[2].split(' ').slice(0,2).join(' ')).join(',').slice(0,190));
