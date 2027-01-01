const {Linter}=require('eslint'),globals=require('globals'),fs=require('node:fs');
for(const f of ['actions','app','career','kernel','app-update','personal-view','release','manual','match','office','sw']){
 const src=fs.readFileSync('candidates/v4.9.1/'+f+'.js','utf8');
 const issues=new Linter().verify(src,{languageOptions:{globals:f==='sw'?globals.serviceworker:{...globals.browser,pako:'readonly'}},rules:{'no-undef':'error','no-unreachable':'error','no-dupe-keys':'error'}});
 console.log(f,issues.length,issues.slice(0,8).map(x=>[x.line,x.message]));
 if(issues.length)process.exitCode=1;
}
