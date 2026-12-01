"""Refinement pass (20 Nov 2026): optimised derivatives of owner-purchased template photographs.

Two kinds of output, both written to media/refinement-20261120/ and recorded with source and
output SHA-256 hashes in lib/refinement-media.mjs (generated; do not edit by hand):

1. Product-signature photographs: new, previously unused owned photographs selected for the
   Nexus, Aegis, Strata, Meridian and Home compositions. Each has a large and a small rendition.
2. Responsive variants of the existing /__story-asset/ photographs (800 px and 1200 px wide)
   so phones and 1x screens stop downloading 2048-2560 px originals. The original file remains
   the largest srcset candidate, so wide/retina screens keep full sharpness.

Source files are only read. Run:  python3 -I scripts/build-refinement-media.py
"""
import hashlib, json, os, re, sys
from PIL import Image, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = 'media/refinement-20261120'
LICENCE = 'Owner-purchased Framer template media ({t}); confirm the underlying stock-photo licence before public launch.'
QUALITY = 80

# name, source, crop box as fractions (left, top, right, bottom) or None, widths, alt, use
SIGNATURES = [
    ('nexus-portal', 'references/owned-templates/lumiere/assets/239d74ad.png', (0, .30, 1, .80), (1600, 960),
     'A concrete portal standing alone in a misted valley', 'nexus-hero'),
    ('nexus-colonnade', 'references/five-new/lateral/assets/09d4c66b.jpg', None, (2400, 1200),
     'Fluted stone columns supporting a classical portico', 'nexus-foundation'),
    ('aegis-prism', 'references/four-template/focusbrand/assets/16175647.jpg', None, (1600, 800),
     'A glass prism held up in the dark, dividing a beam of light into its spectrum', 'aegis-hero'),
    ('strata-dunes', 'references/owned-templates/lumiere/assets/31a16d32.png', None, (2400, 1200),
     'Low sun picking out layered bands across an open landscape', 'strata-section'),
    ('strata-ridge', 'references/owned-templates/lumiere/assets/2b9507cb.png', None, (1600, 800),
     'A mountain ridge emerging from cloud', 'strata-hero'),
    ('meridian-horizon', 'references/simplification/verkas/assets/237f42b7.jpg', (0, .08, 1, .92), (2400, 1200),
     'A city skyline across the water at dusk', 'meridian-hero'),
    # Diversification of the most repeated architecture (36ed3f58, 70b82966, ae347d84), cropped to their frames.
    ('support-documentation', 'references/five-new/lateral/assets/9c3028d5.jpg', (0, .18, 1, .80), (2048, 1200),
     'Classical and glass facades rising along a narrow city street', 'support-documentation'),
    ('support-resources', 'references/five-new/vectura/assets/021688dc.jpg', (0, .25, 1, .89), (2400, 1200),
     'A glass-fronted building beneath a pale sky', 'support-resources'),
    ('company-vision', 'references/four-template/accrue/assets/324646f1.png', (0, .18, 1, .80), (1644, 900),
     'Figures on the terraces of a white modernist building', 'company-vision'),
    # Industry heroes (22 Nov 2026): each sector gets its own photograph instead of sharing four.
    ('industry-investment-banking', 'references/simplification/ballance/assets/8085f969.jpg', (0, .05, 1, .75), (1365, 800),
     'A classical dome above a colonnaded facade', 'industry-investment-banking'),
    ('industry-asset-management', 'references/owned-templates/lumiere/assets/a93f851b.png', None, (2400, 1200),
     'A wide canyon under low golden light', 'industry-asset-management'),
    ('industry-sports-finance', 'references/simplification/ballance/assets/c34d73cb.jpg', None, (2048, 1200),
     'Curved copper walls of a large interior, with a figure at the rail', 'industry-sports-finance'),
    ('industry-digital-assets', 'references/owned-templates/lumiere/assets/a386bfc0.png', (0, .1, 1, .85), (1808, 900),
     'A city seen from far above at night', 'industry-digital-assets'),
    ('industry-corporate-finance', 'references/simplification/ballance/assets/0451234a.jpg', (0, .08, 1, .78), (1600, 900),
     'A residential tower against a clear sky', 'industry-corporate-finance'),
    ('industry-private-equity', 'references/four-template/focusbrand/assets/0cb77b14.jpg', (0, .1, 1, .82), (1600, 900),
     'Daylight through a stone doorway into an old courtyard', 'industry-private-equity'),
    ('home-dusk-house', 'references/owned-templates/lumiere/assets/a688c3f4.png', None, (1365, 800),
     'A lit doorway in a concrete house at dusk', 'home-trust'),
]
STORY_WIDTHS = (800, 1200)


def dither_smooth(im):
    soft = im.filter(ImageFilter.GaussianBlur(2.2))
    edges = soft.convert('L').filter(ImageFilter.FIND_EDGES).point(lambda v: 255 if v > 6 else int(v * 42))
    edges = edges.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2))
    return Image.composite(im, soft, edges)


def sha(path):
    with open(os.path.join(ROOT, path), 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def save(im, rel):
    path = os.path.join(ROOT, rel)
    im.save(path, 'JPEG', quality=QUALITY, optimize=True, progressive=True)
    return {'file': rel, 'sha256': sha(rel), 'width': im.width, 'height': im.height, 'bytes': os.path.getsize(path)}


def resized(im, width):
    if im.width <= width:
        return im.copy()
    return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)


def main():
    os.makedirs(os.path.join(ROOT, OUT), exist_ok=True)
    signatures, story = {}, {}
    for name, source, crop, widths, alt, use in SIGNATURES:
        raw = Image.open(os.path.join(ROOT, source))
        palette = raw.mode == 'P'
        im = raw.convert('RGB')
        # Lumiere ships 8-bit palette PNGs whose dithering shows as speckle in smooth skies.
        # Edge-aware smoothing: blur, then keep the original wherever the blurred image has real
        # structure (edges), so only flat gradients are smoothed. Palette sources only.
        if palette:
            im = dither_smooth(im)
        if crop:
            w, h = im.size
            im = im.crop((round(crop[0] * w), round(crop[1] * h), round(crop[2] * w), round(crop[3] * h)))
        template = source.split('/')[-3]
        renditions = []
        for width in widths:
            out = save(resized(im, width), f'{OUT}/{name}-{min(width, im.width)}.jpg')
            renditions.append({'url': '/media/r/' + os.path.basename(out['file']), **out})
        signatures[use] = {'name': name, 'paletteDenoised': palette, 'source': source, 'sourceSha256': sha(source), 'crop': crop, 'alt': alt,
                           'licence': LICENCE.format(t=template), 'renditions': renditions}
    text = open(os.path.join(ROOT, 'lib/marketing-assets.mjs')).read()
    groups = re.findall(r"\.\.\.\[([^\]]+)\]\.map\(file=>\['/__story-asset/([a-z]+)/'\+file,'([^']+)'\+file\]\)", text)
    for files, slug, base in groups:
        for file in re.findall(r"'([a-f0-9]{8})\.jpg'", files):
            source = base + file + '.jpg'
            im = Image.open(os.path.join(ROOT, source)).convert('RGB')
            if im.width < 1400:
                continue
            variants = []
            for width in STORY_WIDTHS:
                out = save(resized(im, width), f'{OUT}/story-{slug}-{file}-{width}.jpg')
                variants.append({'url': '/media/r/' + os.path.basename(out['file']), **out})
            story[f'/__story-asset/{slug}/{file}.jpg'] = {'source': source, 'sourceSha256': sha(source),
                                                          'originalWidth': im.width, 'originalBytes': os.path.getsize(os.path.join(ROOT, source)),
                                                          'variants': variants}
    body = ('/** GENERATED by scripts/build-refinement-media.py (20 Nov 2026). Do not edit by hand.\n'
            ' * Exact allowlist of optimised derivatives; source files are never modified. */\n'
            f'export const productSignatureMedia=Object.freeze({json.dumps(signatures, indent=1)});\n'
            f'export const storyVariants=Object.freeze({json.dumps(story, indent=1)});\n')
    with open(os.path.join(ROOT, 'lib/refinement-media.data.mjs'), 'w') as f:
        f.write(body)
    total = sum(r['bytes'] for s in signatures.values() for r in s['renditions']) + sum(v['bytes'] for s in story.values() for v in s['variants'])
    print(f'{len(signatures)} signature photographs, {len(story)} story photographs with variants, {total/1048576:.2f} MB written')


if __name__ == '__main__':
    sys.exit(main())
