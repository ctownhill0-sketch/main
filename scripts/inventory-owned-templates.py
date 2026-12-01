"""Inspect and retain supplied published exports without running their launchers."""
import collections, hashlib, json, os, pathlib, re, zipfile
from bs4 import BeautifulSoup

root = pathlib.Path(__file__).resolve().parent.parent
# Original owned-template ZIPs live in private archive storage. Point OWNED_TEMPLATE_ARCHIVE_DIR at them.
archive_dir = pathlib.Path(os.environ.get("OWNED_TEMPLATE_ARCHIVE_DIR", "~/Desktop/aaaa")).expanduser()
templates = [
    ('plainrate', 'plainrate.framer.website-full.zip'),
    ('lumiere', 'lumiere.framer.wiki-full.zip'),
    ('lumora', 'lumorax.framer.website-full.zip'),
    ('dreelio', 'dreelio.framer.website-full.zip'),
    ('payflux', 'numerical-others-389143.framer.app-full.zip'),
]
hash_bytes = lambda value: hashlib.sha256(value).hexdigest()
records = []
for slug, name in templates:
    archive = archive_dir / name
    with zipfile.ZipFile(archive) as bundle:
        if bundle.testzip() is not None:
            raise ValueError('Corrupted archive: ' + name)
        files = [entry for entry in bundle.infolist() if not entry.is_dir()]
        destination = root / 'references/owned-templates' / slug
        manifest, pages = [], []
        for entry in files:
            relative = pathlib.PurePosixPath(entry.filename)
            if relative.is_absolute() or '..' in relative.parts or '\\' in str(relative) or (entry.external_attr >> 16) & 0o170000 == 0o120000:
                raise ValueError('Unsafe archive entry: ' + entry.filename)
            data = bundle.read(entry)
            target = destination / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            if target.exists():
                if target.read_bytes() != data:
                    raise ValueError('Refusing to replace changed source: ' + str(target))
            else:
                target.write_bytes(data)
            manifest.append({'file': str(relative), 'bytes': len(data), 'sha256': hash_bytes(data)})
            if relative.suffix == '.html':
                text = data.decode('utf-8')
                soup = BeautifulSoup(text, 'html.parser')
                canonical = soup.select_one('link[rel=canonical]')
                sections = []
                for element in soup.select('section[data-framer-name], main > [data-framer-name], #main > [data-framer-name] > [data-framer-name]'):
                    sections.append({'name': element.get('data-framer-name'), 'tag': element.name, 'selector': '.' + '.'.join(element.get('class', [])), 'headings': [n.get_text(' ', strip=True) for n in element.select('h1,h2,h3')][:12], 'images': len(element.select('img')), 'vectors': len(element.select('svg,use')), 'controls': len(element.select('button,input,select,textarea')), 'links': len(element.select('a'))})
                pages.append({'file': str(relative), 'route': '/' + str(relative).removesuffix('index.html').rstrip('/'), 'title': soup.title.get_text() if soup.title else '', 'canonical': canonical.get('href') if canonical else None, 'sections': sections, 'images': len(soup.select('img')), 'vectors': len(soup.select('svg,use')), 'controls': len(soup.select('button,input,select,textarea')), 'mediaQueries': len(re.findall('@media', text)), 'framerNames': dict(collections.Counter(n.get('data-framer-name') for n in soup.select('[data-framer-name]')))})
        record = {'slug': slug, 'archive': str(archive), 'archiveSha256': hash_bytes(archive.read_bytes()), 'crc': 'PASS', 'files': len(files), 'bytes': sum(f.file_size for f in files), 'extensions': dict(collections.Counter(pathlib.Path(f.filename).suffix for f in files)), 'sourceDirectory': str(destination.relative_to(root)), 'pages': pages, 'manifest': manifest, 'authorization': 'Owner explicitly states templates are owned or authorized for STONEWARD. No separate redistribution rights are inferred.', 'execution': 'Supplied preview launchers and service worker retained as source only; never executed.'}
        records.append(record)
        print(slug, len(files), 'files;', len(pages), 'pages;', 'CRC PASS;', pages[0]['title'] if pages else '')
output = root / 'docs/owned-templates/ARCHIVE_INVENTORY.json'
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(json.dumps({'templates': records}, indent=2) + '\n')
