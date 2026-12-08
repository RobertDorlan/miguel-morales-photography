import json, hashlib, re, sys, shutil, stat, html
from pathlib import Path
from PIL import Image
ROOT=Path(sys.argv[1]).resolve(); IN=Path(sys.argv[2]).absolute(); OUT=Path(sys.argv[3]).resolve()
SLUGS=['weddings','commercial','newborn-baby','portraits','family-maternity','events','creative-editorial']
def require(ok,msg):
 if not ok: raise ValueError(msg)
require(not OUT.exists(),'Output must not exist')
require(IN.is_dir() and not IN.is_symlink(),'Invalid input')
manifest=IN/'manifest.json'; require(manifest.is_file() and not manifest.is_symlink() and manifest.stat().st_size<=500000,'Invalid manifest')
m=json.loads(manifest.read_text());require(type(m) is dict and set(m)==set(SLUGS),'Seven collections required')
base=json.loads((ROOT/'portfolio-data.js').read_text().split(' = ',1)[1].strip().rstrip(';')); data=dict(collectionPhotos=[],imageAlt={},stockAuthor={},originals=[]); seen=set(); hashes=set(); copies=[]
for i,slug in enumerate(SLUGS):
 rows=m[slug];require(type(rows) is list and 1<=len(rows)<=100,'Collection size'); group=[]
 for row in rows:
  require(type(row) is dict,'Invalid row'); path=row.get('file');require(type(path) is str,'Invalid path')
  if path in base['collectionPhotos'][i]:
   require(set(row)=={'file'},'Existing photo metadata immutable'); target=path; data['imageAlt'][target]=base['imageAlt'][path]
   if path in base['stockAuthor']:data['stockAuthor'][target]=base['stockAuthor'][path]
  else:
   require(set(row)=={'file','alt_en','alt_es','rights_confirmed'} and row['rights_confirmed'] is True,'Rights and alt required');require(re.fullmatch(slug+r'/[a-zA-Z0-9_-]+\.webp',path),'Invalid image path'); p=IN/path;require(not p.is_symlink() and not p.parent.is_symlink() and p.is_file() and p.stat().st_size<=5_000_000,'Invalid image file');
   with Image.open(p) as im:
    require(im.format=='WEBP' and max(im.size)<=1800 and min(im.size)>0 and getattr(im,'n_frames',1)==1 and not any(k in im.info for k in ('exif','xmp')),'Invalid image format or metadata');im.load()
   for k in ('alt_en','alt_es'):require(type(row[k]) is str and 1<=len(row[k].strip())<=250 and not any(ord(c)<32 for c in row[k]),'Invalid alt')
   target='assets/portfolio-'+hashlib.sha256(p.read_bytes()).hexdigest()+'.webp';copies.append((p,target));data['imageAlt'][target]=[row['alt_en'],row['alt_es']];data['originals'].append(target)
  digest=hashlib.sha256((ROOT/target if path in base['collectionPhotos'][i] else p).read_bytes()).hexdigest();require(target not in seen and digest not in hashes,'Duplicate image');seen.add(target);hashes.add(digest);group.append(target)
 data['collectionPhotos'].append(group)
require(sum(p.stat().st_size for p,target in copies)<=200_000_000,"Portfolio exceeds 200 MB new image budget")
shutil.copytree(ROOT,OUT,ignore=shutil.ignore_patterns('.git','.github','tools','portfolio','__pycache__','portfolio-seed.json','.DS_Store','client-docs'))
for p,target in copies:shutil.copyfile(p,OUT/target)
(OUT/'portfolio-data.js').write_text('window.SMOU_PORTFOLIO = '+json.dumps(data,ensure_ascii=True,separators=(',',':'))+';\n')
print('Validated',len(seen),'images;',len(copies),'originals')

old_inventory=json.loads((ROOT/'image-seo-inventory.json').read_text())
inventory={}
for i,group in enumerate(data['collectionPhotos']):
 for pos,target in enumerate(group,1):
  with Image.open(OUT/target) as im: width,height=im.size
  entry=dict(old_inventory.get(target,{}))
  if target in data['originals']: entry.update(status='client-authorised-original',author='Miguel Morales',source=None,license=None,source_description=None,final_alt_pending=False,final_filename_pending=True)
  entry.update(collection=old_inventory[base['collectionPhotos'][i][0]]['collection'],position=pos,width=width,height=height,alt_en=data['imageAlt'][target][0],alt_es=data['imageAlt'][target][1]);inventory[target]=entry
(OUT/'image-seo-inventory.json').write_text(json.dumps(inventory,ensure_ascii=True,indent=2))
credits=json.loads((ROOT/'sample-photo-credits.json').read_text());(OUT/'sample-photo-credits.json').write_text(json.dumps([c for c in credits if c['file'] in seen],ensure_ascii=True,indent=2))
for lang in ('en','es'):
 folder=OUT/('es/services' if lang=='es' else 'services')
 for page in folder.rglob('index.html'):
  source=page.read_text(); index=1 if lang=='es' else 0
  def update(match):
   tag=match.group(1); old=re.search(r'src="([^"]+)"',tag).group(1); path='assets/'+old.rsplit('/',1)[-1]
   groups=[i for i,g in enumerate(base['collectionPhotos']) if path in g]
   if not groups:return match.group(0)
   i=groups[0]; group=data['collectionPhotos'][i]; target=path if path in group else group[0]
   if any(x in data['originals'] for x in group):target=next(x for x in group if x in data['originals'])
   e=inventory[target];prefix=old[:old.index('assets/')]; tag=re.sub(r'src="[^"]+"',lambda _: 'src="'+prefix+target+'"',tag);tag=re.sub(r'alt="[^"]*"',lambda _: 'alt="'+html.escape(data['imageAlt'][target][index],quote=True)+'"',tag)
   for key in ('width','height'):tag=re.sub(key+r'="[0-9]+"',lambda _:key+'="'+str(e[key])+'"',tag)
   credit=match.group(3)
   if target in data['originals']:credit='Fotografía de Miguel Morales' if index else 'Photograph by Miguel Morales'
   elif target in data['stockAuthor']:credit=('Fotografía de muestra — Autor: ' if index else 'Sample photograph — Photographer: ')+html.escape(data['stockAuthor'][target])
   elif target!=path:credit='Imagen de muestra' if index else 'Illustrative sample'
   return tag+match.group(2)+credit+'</span>'
  result=re.sub(r'(<img[^>]+>)([\s\S]*?<span class="credit">)([^<]*)</span>',update,source);page.write_text(result)

# Deterministic release marker, excluding the marker itself.
h=hashlib.sha256()
for f in sorted(OUT.rglob('*')):
 if f.is_file():
  h.update(str(f.relative_to(OUT)).encode()+b'\0'+hashlib.sha256(f.read_bytes()).digest())
(OUT/'portfolio-release.txt').write_text(h.hexdigest()+'\n')
