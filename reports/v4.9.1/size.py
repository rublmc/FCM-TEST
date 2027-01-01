import sys,pathlib
p=pathlib.Path('candidates/v'+sys.argv[1])
files=[f for f in p.rglob('*') if f.is_file()]
def size(ff):return sum(f.stat().st_size for f in ff)
print(len(files),size(files))
for ext in ['.js','.css','.html']:
 ff=[f for f in files if f.suffix==ext]
 print(ext,len(ff),sum(len(f.read_bytes().splitlines()) for f in ff),size(ff))
