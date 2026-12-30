const {Linter}=require('eslint'),fs=require('fs');
const globals=Object.fromEntries('SpeechSynthesisUtterance pako AbortController Audio AudioContext Blob BroadcastChannel CSS CustomEvent DOMException DOMParser Event File FileReader FormData HTMLElement HTMLInputElement HTMLSelectElement Image IntersectionObserver MutationObserver Node NodeFilter Option ResizeObserver TextDecoder TextEncoder URL URLSearchParams Worker alert atob btoa cancelAnimationFrame clearInterval clearTimeout confirm console crypto devicePixelRatio dispatchEvent document fetch getComputedStyle history indexedDB innerHeight innerWidth localStorage location matchMedia navigator performance prompt queueMicrotask requestAnimationFrame scrollBy scrollTo scrollX scrollY sessionStorage setInterval setTimeout structuredClone window'.split(' ').map(g=>[g,'readonly']));
const linter=new Linter();
for(const name of ['app','career','match','team','statistics','club','kernel']){
 const problems=linter.verify(fs.readFileSync('candidates/v4.5.4/'+name+'.js','utf8'),{languageOptions:{globals},rules:{'no-undef':'error','no-unreachable':'error'}});
 for(const p of problems)console.log(name,p.line,p.message);
 if(problems.length)process.exitCode=1;
}
