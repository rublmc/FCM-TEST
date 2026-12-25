"""Generate a neutral MP3 test package outside the application. Requires ffmpeg."""
import subprocess,sys,zipfile,tempfile
from pathlib import Path
with zipfile.ZipFile(Path(__file__).parents[2]/'fixtures/v2.3.0/neutral-sound.zip') as src,zipfile.ZipFile(sys.argv[1],'w') as dst:
    dst.writestr('manifest.json',src.read('manifest.json'))
    dst.writestr('soundmap.json',src.read('soundmap.json').replace(b'neutral.wav',b'neutral.mp3'))
    with tempfile.TemporaryDirectory() as folder:
        mp3=Path(folder)/'neutral.mp3'
        subprocess.run(['ffmpeg','-loglevel','error','-f','lavfi','-i','sine=frequency=200:sample_rate=24000:duration=19.68',str(mp3)],check=True)
        dst.write(mp3,'audio/neutral.mp3')
