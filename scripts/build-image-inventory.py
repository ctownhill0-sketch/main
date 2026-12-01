# Builds docs/stoneward-visual-motion-20261119/IMAGE_INVENTORY.json (19 Nov 2026).
# Inputs: artifacts/stoneward-visual-motion-20261119/{visible-media-after.json,allowlist.json}
# and artifacts/new-framer-20261119/image-hashes.json. Run with: python3 -I scripts/build-image-inventory.py
import json, os, hashlib, re, collections, glob
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
A = 'artifacts/stoneward-visual-motion-20261119'
allow = json.load(open(f'{A}/allowlist.json'))
after = json.load(open(f'{A}/visible-media-after.json'))
os.makedirs(f'{A}/atlas-thumbs', exist_ok=True)
use = collections.defaultdict(lambda: {'routes': set(), 'sections': set(), 'n': 0, 'rmax': 0, 'alt': ''})
for r, v in after['routes'].items():
    for i in v['items']:
        if i['kind'] != 'raster': continue
        u = use[i['src']]; u['routes'].add(r); u['sections'].add((i['heading'] or i['section'])[:50]); u['n'] += 1; u['rmax'] = max(u['rmax'], i['rendered'][0]); u['alt'] = i['alt']
def resolve(src):
    if src in allow: return allow[src]['file']
    m = re.search(r'framerusercontent\.com/images/([^/]+)$', src) or re.search(r'^/images/([^/]+)$', src)
    if m:
        hits = glob.glob('site/**/' + m.group(1), recursive=True); return hits[0] if hits else None
    return None
CAT = {}
for k in '36ed3f58 70b82966 ae347d84 5bea76ed 2a146982 1f3a9eb4 c72af580 aba2d01c a75979b0 28e38e09 e20699b7 79fe0d98 08d8ac20 6053bc35 2d482299 ac7a18de 2174b64b'.split(): CAT[k] = 'monumental architecture'
for k in '45388331 4d38b343 546d6ba7 14788d40'.split(): CAT[k] = 'city / infrastructure'
for k in '0f4d9abb 95dce46e 3f5fb158 1ac0937e ab15e709'.split(): CAT[k] = 'atmospheric / landscape'
for k in 'c587ff7b 1b409c36 a853a17f bb67079f 8f6e5938'.split(): CAT[k] = 'editorial finance (people / documents)'
for k in 'dbe09528 5deac810 60c6ce3a e5e57c00 c0fd3c23 eb368c74 224ebdff 2893f23a 822e0254 089bfe01 dec3178c d0594d3b 9fea174d d95b5280 08e3d026 8c6c8fb6 db8c4188 e602e853 d360fd57 9dcb4cf0 3f6435bf 60295035'.split(): CAT[k] = 'reject / retired'
def idof(src):
    m = re.search(r'([a-f0-9]{8})\.(?:jpe?g|png)$', src); return m.group(1) if m else None
def thumb(im, key):
    t = f'{A}/atlas-thumbs/{key}.jpg'
    if not os.path.exists(t):
        th = im.convert('RGB'); th.thumbnail((360, 360)); th.save(t, 'JPEG', quality=78)
    return t
items, seen = [], set()
for src, u in sorted(use.items(), key=lambda x: -x[1]['n']):
    f = resolve(src); i = idof(src); seen.add(src)
    rec = {'src': src, 'file': f, 'id': i, 'category': CAT.get(i, 'software UI / template artwork' if ('framerusercontent' in src or src.startswith('/images/')) else 'other'), 'visibleInstances': u['n'], 'routes': sorted(u['routes']), 'sections': sorted(u['sections'])[:6], 'alt': u['alt'], 'maxRenderedWidth': u['rmax']}
    if f and os.path.exists(f):
        b = open(f, 'rb').read(); im = Image.open(f)
        rec.update({'bytes': len(b), 'sha256': hashlib.sha256(b).hexdigest(), 'width': im.width, 'height': im.height, 'format': im.format, 'resolutionHeadroom': round(im.width / max(1, u['rmax']), 2), 'thumb': thumb(im, i or hashlib.sha1(src.encode()).hexdigest()[:8])})
    src_l = (allow.get(src) or {}).get('source') or f or ''
    rec['sourceArchive'] = next((n for n in ['verkas', 'focusbrand', 'ballance', 'augment', 'lateral', 'vectura', 'accrue', 'strand'] if n in src_l), 'Asset (site/)' if src_l.startswith('site/') else 'unknown')
    rec['licence'] = 'Asset template export (owner-purchased); illustrative artwork' if rec['sourceArchive'] == 'Asset (site/)' else 'Owner-purchased Framer template media; underlying stock-photo terms unverified'
    h = rec.get('resolutionHeadroom', 1); d = []
    if rec['category'].startswith('reject'): d.append('REMOVE')
    elif i == '8f6e5938': d.append('REPLACE (cliché scales & gavel; low priority)')
    elif i == 'ab15e709': d.append('KEEP (WebGL fallback poster only; shown when WebGL is unavailable)')
    elif h < 1.0: d.append('REPLACE (low resolution)')
    else: d.append('KEEP')
    if rec.get('bytes', 0) > 300_000 and h > 3: d.append('OPTIMIZE (serve a smaller rendition / srcset)')
    if rec['sourceArchive'] != 'Asset (site/)': d.append('LICENSE REVIEW')
    rec['decision'] = d; items.append(rec)
for src, a in allow.items():
    if src in seen: continue
    i = idof(src); f = a['file']
    rec = {'src': src, 'file': f, 'id': i, 'category': CAT.get(i, 'other'), 'visibleInstances': 0, 'routes': [], 'decision': ['REMOVE from public use (already not visible)' if CAT.get(i, '').startswith('reject') else 'NOT VISIBLE (allowlisted; srcset candidate, retained for attribution or private views)']}
    if f and os.path.exists(f):
        im = Image.open(f); rec.update({'bytes': os.path.getsize(f), 'width': im.width, 'height': im.height})
        if i: rec['thumb'] = thumb(im, i)
    items.append(rec)
hashes = json.load(open('artifacts/new-framer-20261119/image-hashes.json'))
out = {'recorded': '2026-11-19 (final code of the visual/motion pass)', 'method': 'Visible usage from scripts/inventory-visible-media.mjs at 1440px across 41 routes; files resolved through the public allowlists and site/; perceptual duplicates from artifacts/new-framer-20261119/image-hashes.json', 'visibleDistinct': sum(1 for r in items if r['visibleInstances']), 'allowlistedNotVisible': sum(1 for r in items if not r['visibleInstances']), 'perceptualDuplicates': hashes['perceptualNearDuplicates'], 'exactDuplicateGroups': hashes['exactDuplicateGroups'], 'images': items}
json.dump(out, open('docs/stoneward-visual-motion-20261119/IMAGE_INVENTORY.json', 'w'), indent=1)
c = collections.Counter(r['decision'][0].split(' (')[0] for r in items)
print(out['visibleDistinct'], 'visible;', out['allowlistedNotVisible'], 'not visible;', dict(c))
