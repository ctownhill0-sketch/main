from pathlib import Path
import json,hashlib,zipfile,datetime
root=Path(__file__).resolve().parents[1];errors=[]
def digest(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def members(d):
 for key in ['files','manifest']:
  if isinstance(d.get(key),list):return d[key]
 raise ValueError('No manifest array')
def tree(base,records):
 matched=0
 for f in records:
  p=root/base/f.get('path',f.get('file'));ok=p.is_file() and not p.is_symlink() and digest(p)==f['sha256'] and p.stat().st_size==f['bytes'];matched+=ok
  if not ok:errors.append(str(p))
 return {'root':str(base),'files':len(records),'matched':matched,'passed':matched==len(records)}
new=[];archives=[]
for p in sorted((root/'docs/five-new').glob('archive-*.json')):
 d=json.loads(p.read_text());new.append(tree(Path(d['root']),members(d)));a=Path(d['archive']);same=digest(a)==d['sha256'];crc=zipfile.ZipFile(a).testzip() is None;archives.append({'archive':str(a),'unchanged':same,'crcPass':crc})
prior=[]
for p in sorted((root/'docs/four-template').glob('archive-*.json')):
 d=json.loads(p.read_text());prior.append(tree(Path('references/four-template')/p.stem.replace('archive-',''),members(d)))
old=[]
for source in json.loads((root/'docs/simplification/archive-inventory.json').read_text())['templates']:
 slug=source['slug'];d=json.loads((root/('docs/simplification/archive-'+slug+'.json')).read_text());old.append(tree(Path('references/simplification')/slug,members(d)))
asset=tree(Path('site'),members(json.loads((root/'docs/ASSET_SOURCE_MANIFEST.json').read_text())))
models=[]
for f in json.loads((root/'docs/transformation/PRESERVED_MODEL_HASHES.json').read_text()):
 same=digest(root/f['file'])==f['sha256'];models.append({'file':f['file'],'unchanged':same})
report={'recordedUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'newSources':new,'archives':archives,'priorFiveSources':prior,'priorFifteenSources':old,'asset':asset,'models':models,'errors':errors,'checkpoint':'artifacts/five-new-20261118/native-before.tar.gz','backupPolicy':'No backup, database, authentication or secret contents opened/modified by this milestone.'};report['passed']=not errors and all(x['unchanged'] and x['crcPass'] for x in archives) and all(x['unchanged'] for x in models)
(root/'artifacts/five-new-20261118/preservation.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({'passed':report['passed'],'newFiles':sum(x['files'] for x in new),'priorFiveFiles':sum(x['files'] for x in prior),'priorFifteenFiles':sum(x['files'] for x in old),'asset':asset['matched'],'models':len(models),'errors':len(errors)}));assert report['passed']
