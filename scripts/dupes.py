#!/usr/bin/env python3
"""Print, per case study, the images that repeat a picture already shown on that page.

The CMS has the same photo saved under different names (hero.webp = g01.webp, "-1" copies),
so a perceptual hash (16x16 dHash) catches what a file-name check can't. Order matches the
page: the lead image (when there's no film), the challenge image, a feature image, the gallery.
scripts/build.mjs runs this and bakes the list into each case page.
"""
import glob
import json
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAME = 20  # max differing bits (of 256) for two files to count as the same picture
_hashes = {}


def is_video(m):
    return bool(m) and (m.get('type') == 'video' or str(m.get('src', '')).lower().split('?')[0].endswith(('.mp4', '.webm', '.mov')))


def dhash(src, n=16):
    if src not in _hashes:
        path = os.path.join(ROOT, src.split('?')[0].lstrip('/'))
        if not os.path.exists(path):
            _hashes[src] = None
        else:
            px = list(Image.open(path).convert('L').resize((n + 1, n), Image.LANCZOS).getdata())
            bits = 0
            for r in range(n):
                for c in range(n):
                    bits = (bits << 1) | (px[r * (n + 1) + c] > px[r * (n + 1) + c + 1])
            _hashes[src] = bits
    return _hashes[src]


def repeats(case):
    hero, feat = case.get('hero'), case.get('feature')
    has_film = is_video(feat) or is_video(hero)
    order = [None if has_film else hero, (case.get('challenge') or {}).get('media'), None if is_video(feat) else feat] + (case.get('gallery') or [])
    seen, kept, skip = set(), [], []
    for m in order:
        if not m or not m.get('src') or m['src'] in seen or is_video(m):
            continue
        seen.add(m['src'])
        h = dhash(m['src'])
        if h is None:
            continue
        if any(bin(h ^ k).count('1') <= SAME for k in kept):
            skip.append(m['src'])
        else:
            kept.append(h)
    return skip


def main():
    out = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'content', 'projects', '*.json'))):
        case = json.load(open(f, encoding='utf-8'))
        slug = case.get('slug') or os.path.splitext(os.path.basename(f))[0]
        r = repeats(case)
        if r:
            out[slug] = r
    json.dump(out, sys.stdout)


if __name__ == '__main__':
    main()
