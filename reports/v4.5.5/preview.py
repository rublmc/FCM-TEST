"""Private ZIP-Hörprobe. Nur auf dem eigenen Gerät starten, mit Strg+C beenden."""
import html,json,sys,zipfile,secrets
from http.server import BaseHTTPRequestHandler,HTTPServer
pack=zipfile.ZipFile(sys.argv[1])
data=json.loads(pack.read('soundmap.json'))
sounds=data if isinstance(data,list) else data['sounds']
token='/'+secrets.token_urlsafe(24)+'/'
rows=[]
for i,s in enumerate(sounds):
    fields=[s.get(k,'') for k in ('id','file','category','event','phaseHint','clubId','conditions')]
    fields+=['aktiv' if s.get('enabled') else 'deaktiviert','markiert' if s.get('reviewed') else 'Hörprüfung offen']
    rows.append(f'<option value="{i}">'+html.escape(' · '.join(map(str,fields)))+'</option>')
page=('''<!doctype html><meta charset=utf-8><title>Lokale Hörprobe</title>
<style>body{background:#071e2b;color:white;font:18px system-ui}select,input,audio{width:100%;margin:12px 0}button{padding:10px}</style>
<h1>Lokale Hörprobe</h1>Die Markierung stammt aus der Soundmap. Sie bestätigt keine eigene Hörprüfung.
<input type=search placeholder="ID, Datei, Kategorie, Stil, Phase, Verein" id=q>
<div id=count></div><select id=s>'''+''.join(rows)+'''</select><div id=info></div>
<button id=play>Abspielen</button> <button id=stop>Stopp</button> <button id=random>Zufall im Filter</button>
<audio controls id=a></audio><script>
const el=id=>document.getElementById(id),s=el('s'),a=el('a'),all=[...s.options];
function show(){a.pause();el('info').textContent=s.selectedOptions[0]?.text||''}
function filter(){s.replaceChildren(...all.filter(o=>o.text.toLowerCase().includes(el('q').value.toLowerCase())));el('count').textContent=s.length+' Einträge';show()}
el('q').oninput=filter;s.onchange=show;filter();
el('play').onclick=()=>{if(s.value){a.src='./'+s.value;a.play()}};
el('stop').onclick=()=>{a.pause();a.currentTime=0};
el('random').onclick=()=>{s.selectedIndex=Math.floor(Math.random()*s.length);show();el('play').click()};
</script>''').encode()
class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith(token):return self.send_error(404)
        key=self.path[len(token):]
        if not key:body,mime=page,'text/html'
        elif key.isdecimal() and int(key)<len(sounds):
            name=sounds[int(key)]['file']
            mime={'wav':'audio/wav','mp3':'audio/mpeg'}.get(name.split('.')[-1].lower())
            if not mime or name not in pack.namelist():return self.send_error(404)
            body=pack.read(name)
        else:return self.send_error(404)
        self.send_response(200)
        for k,v in [('Content-Type',mime),('Content-Length',str(len(body))),('Cache-Control','no-store'),('Referrer-Policy','no-referrer'),('X-Content-Type-Options','nosniff')]:self.send_header(k,v)
        self.end_headers()
        self.wfile.write(body)
    def log_message(self,*args):pass
server=HTTPServer(('127.0.0.1',0),Handler)
print('http://127.0.0.1:'+str(server.server_port)+token,flush=True)
server.serve_forever()
