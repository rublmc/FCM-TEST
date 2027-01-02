const {Linter}=require('eslint'),fs=require('fs');
const lint=new Linter();
for(const name of process.argv.slice(2)){
 const messages=lint.verify(fs.readFileSync(name,'utf8'),{languageOptions:{globals:{...require('globals').browser,...require('globals').serviceworker,pako:'readonly'}},rules:{'no-undef':'error','no-unreachable':'error','no-dupe-keys':'error','no-dupe-args':'error'}});
 for(const m of messages)console.log(name,m.line,m.message);
 if(messages.length)process.exitCode=1;
}
