import argparse, hashlib, io, json, subprocess, time, urllib.request
from pathlib import Path
from PIL import Image, ImageOps
p=argparse.ArgumentParser()
p.add_argument('photo',type=Path);p.add_argument('collection',choices=['weddings','commercial','newborn-baby','portraits','family-maternity','events','creative-editorial']);p.add_argument('position',type=int)
p.add_argument('--alt-en',required=True);p.add_argument('--alt-es',required=True);p.add_argument('--rights-confirmed',action='store_true',required=True);p.add_argument('--dry-run',action='store_true')
a=p.parse_args()
root=Path(__file__).resolve().parent
def git(*args):return subprocess.check_output(['git','-C',str(root),*args],text=True).strip()
def require(ok,msg):
 if not ok:raise SystemExit(msg)
require(git('branch','--show-current')=='miguel-portfolio','Wrong branch')
require(git('status','--porcelain')=='','Working tree must be clean; preserve pending changes first')
require(git('remote','get-url','origin').rstrip('/').removesuffix('.git').lower() in ('https://github.com/robertdorlan/miguel-morales-photography','git@github.com:robertdorlan/miguel-morales-photography'),'Wrong remote')
if not a.dry_run:
 git('pull','--ff-only','origin','miguel-portfolio')
 require(git('rev-list','--count','origin/miguel-portfolio..HEAD')=='0','Unexpected unpublished commits')
for alt in (a.alt_en,a.alt_es):require(1<=len(alt.strip())<=250 and all(ord(c)>=32 for c in alt),'Invalid alt')
def open_photo(path):
 if path.suffix.lower() in ('.arw','.cr2','.cr3','.nef','.dng','.raf','.rw2'):
  import rawpy
  with rawpy.imread(str(path)) as raw:
   return Image.fromarray(raw.postprocess(use_camera_wb=True, output_bps=8))
 return Image.open(path)
with open_photo(a.photo) as im:
 require(getattr(im,'n_frames',1)==1,'Animated image not supported')
 im=ImageOps.exif_transpose(im).convert('RGB');im.thumbnail((1800,1800))
 clean=Image.new('RGB',im.size);clean.paste(im);buf=io.BytesIO();clean.save(buf,format='WEBP',quality=85)
blob=buf.getvalue();require(len(blob)<=5000000,'Image too large')
digest=hashlib.sha256(blob).hexdigest();rel=a.collection+'/'+digest+'.webp'
manifest=root/'portfolio/manifest.json';data=json.loads(manifest.read_text(encoding='utf-8-sig'));rows=data[a.collection]
require(1<=a.position<=len(rows)+1 and len(rows)<100,'Invalid position or collection full')
require(not any(r['file']==rel for group in data.values() for r in group),'Duplicate photo')
target=root/'portfolio'/rel;require(not target.exists(),'File already exists')
rows.insert(a.position-1,dict(file=rel,alt_en=a.alt_en,alt_es=a.alt_es,rights_confirmed=True))
print('Validated insertion',a.collection,a.position,digest,flush=True)
if a.dry_run:raise SystemExit(0)
target.write_bytes(blob);manifest.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
git('add','--','portfolio/manifest.json','portfolio/'+rel)
git('diff','--cached','--check')
git('-c','user.name=Miguel Morales','-c','user.email=366526023+smouphotography@users.noreply.github.com','commit','-m','Publish portfolio photo: '+a.collection)
git('push','origin','HEAD:refs/heads/miguel-portfolio')
print('Push complete. Waiting for production.',flush=True)
url='https://robertdorlan.github.io/miguel-morales-photography/'
asset='assets/portfolio-'+digest+'.webp'
for i in range(60):
 try:
  with urllib.request.urlopen(url+'portfolio-data.js?check='+str(time.time_ns()),timeout=15) as r: published=json.loads(r.read().decode().split(' = ',1)[1].strip().rstrip(';'))
  index=['weddings','commercial','newborn-baby','portraits','family-maternity','events','creative-editorial'].index(a.collection)
  if published['collectionPhotos'][index][a.position-1]==asset and asset in published['originals']:
   with urllib.request.urlopen(url+asset,timeout=15) as r: require(hashlib.sha256(r.read()).hexdigest()==digest,'Published image hash mismatch')
   print('PUBLISHED',url+asset,flush=True);raise SystemExit(0)
 except (OSError,ValueError,IndexError,KeyError):pass
 time.sleep(30)
print('Push successful; production not yet verified. Do not repeat insertion.',flush=True)
raise SystemExit(2)
