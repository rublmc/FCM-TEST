"""Repeatable fixtures. All graphics and audio are generated here."""
from pathlib import Path
import io
import math
import struct
import wave
import zlib
from export_legacy import write_package

output=Path(__file__).resolve().parents[2]/"fixtures"/"v2.1.0"
output.mkdir(exist_ok=True)
positions=['TW','TW','LV','LV','RV','RV','IV','IV','IV','IV','DM','DM','ZM','ZM','OM','LM','RM','LA','RA','ST','ST','ST']
clubs={}
players=[]
for i in range(6):
    id=f'neutral-{i}'
    clubs[id]={'id':id,'name':f'Neutralstadt {i+1}','leagueId':'bl1','budget':18000000,
               'stadium':{'name':f'Arena {i+1}','capacity':21000}}
    for j,pos in enumerate(positions):
        players.append({'id':f'{id}-{j+1}','name':f'Meranor Falquin {j+1}','clubId':id,'pos':pos,'age':20+j%10,
                        'rating':7-j/40,'nat':'DE','salary':400000,'contractUntil':2029})
db={'leagues':{'bl1':{'id':'bl1','name':'Testliga','country':'DE','tier':1}},'clubs':clubs,'players':players}
write_package(output/'neutral-database.zip','database','neutral-database','Fiktive Testliga','database.json',db)

audio=io.BytesIO()
with wave.open(audio,'wb') as output_wave:
    output_wave.setparams((1,2,16000,0,'NONE','not compressed'))
    output_wave.writeframes(b''.join(struct.pack('<h', int(1550*math.sin(2*math.pi*220*i/16000))) for i in range(11200)))
path='audio/neutral.wav'
sounds=[]
for name,category,event,more in [
    ('talk','teamTalk','praise',{}),('neutral-home','events','goal',{'side':'home'}),
    ('away-chant','chants','cheer',{'clubId':'neutral-1','side':'away'}),
    ('offer','negotiation','lowOffer',{}),('old-mapping','studio','unknown',{})]:
    sounds.append({'id':name,'file':path,'name':name,'category':category,'event':event,
                   'enabled':True,'pauseTicker':category=='teamTalk','cooldownMs':0,**more})
write_package(output/'neutral-sound.zip','sound','neutral-sound','Neutrales Testsignal','soundmap.json',{'sounds':sounds},{path:audio.getvalue()})

def chunk(kind, data):
    return struct.pack('>I',len(data))+kind+data+struct.pack('>I',zlib.crc32(kind+data)&0xffffffff)
png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',4,4,8,2,0,0,0))+chunk(b'IDAT',zlib.compress((b'\x00'+b'\x35\xd6\xa0'*4)*4))+chunk(b'IEND',b'')
club='graphics/clubs/neutral.png'
player='graphics/players/neutral.png'
write_package(output/'neutral-graphics.zip','graphics','neutral-graphics','Neutrale Testgrafiken','graphicsmap.json',
              {'clubs':{'neutral-0':club},'players':{'neutral-0-1':player}},{club:png,player:png})
