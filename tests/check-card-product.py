#!/usr/bin/env python3
"""Private PDF preflight. Run locally with PyMuPDF; never commit the paid PDFs.
Checks text/layout and raster equality of card-only vs pack; not artwork identity or rights.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import unicodedata
import fitz

NUM = re.compile(r'(?m)^[MR]-\d{2}$')
MM = 25.4 / 72
CHAPTER = ['第一章', '第二章', '第三章', '第四章']


def require(condition, message):
    if not condition:
        raise ValueError(message)


def compact(s):
    return re.sub(r'[\s()（）]', '', unicodedata.normalize('NFKC', s))


def frames(page):
    # Outer printed trim strokes of the current 3 x 3 layout.
    rects = [d['rect'] for d in page.get_drawings()
             if d['type'] == 's' and abs(d['rect'].width * MM - 63) <= .5
             and abs(d['rect'].height * MM - 88) <= .5]
    require(len(rects) == 9, 'expected 9 trim frames on PDF page ' + str(page.number + 1))
    return sorted(rects, key=lambda r: (round(r.y0, 1), r.x0))


def check(pack, cards, standalone=None):
    require(len(cards) == 27 and [c['number'] for c in cards] ==
            [f'{"M" if i < 24 else "R"}-{i+1:02d}' for i in range(27)], 'app card numbering')
    with fitz.open(pack) as pdf:
        require(len(pdf) == 6, 'pack must have 6 pages')
        for p in pdf:
            require(abs(p.rect.width * MM - 210) < .5 and abs(p.rect.height * MM - 297) < .5, 'A4 page size')
        sizes, dpis, all_numbers = [], [], []
        for i in range(3):
            p = pdf[i+1]
            expected = cards[i*9:(i+1)*9]
            require(NUM.findall(p.get_text()) == [c['number'] for c in expected], 'front number order')
            for frame, c in zip(frames(p), expected):
                lines = p.get_text(clip=frame).splitlines()
                require(c['number'] in lines and c['name'] in lines, c['number'] + ' name/number')
                tool = [l for l in lines if l.startswith('正体')]
                require(len(tool) == 1 and compact(tool[0][2:]) == compact(c['tool']), c['number'] + ' tool')
                chapter = '特別レア' if c['rare'] else CHAPTER[c['chapter']-1]
                require(any(l.startswith(chapter) for l in lines), c['number'] + ' chapter')
                pictures = [im for im in p.get_image_info() if im['width'] >= 250 and im['height'] >= 250
                            and frame.contains(fitz.Rect(im['bbox']))]
                require(len(pictures) == 1, c['number'] + ' expected one main image')
                im = pictures[0]; rect = fitz.Rect(im['bbox'])
                dpi = min(im['width'] * 72 / rect.width, im['height'] * 72 / rect.height)
                require(dpi >= 250, c['number'] + ' low effective image resolution')
                sizes.append((frame.width * MM, frame.height * MM)); dpis.append(dpi); all_numbers.append(c['number'])
        back = frames(pdf[4]); require(len(back) == 9, 'back layout')
        require(all(max(abs(x-y) for x,y in zip(a,b)) < .1 for a,b in zip(frames(pdf[1]), back)), 'front/back trim position')
        log = pdf[5].get_text()
        entries = re.split(r'(?m)^([MR]-\d{2})[\s\u3000]+[^\n]*\n', log)
        require(entries[1::2] == all_numbers, 'checklist numbers')
        for c, entry in zip(cards, entries[2::2]):
            lines = entry.splitlines()
            require(len(lines) >= 2 and lines[0] == c['name'] and compact(lines[1]) == compact(re.split(r'[（(]', c['tool'])[0]), c['number'] + ' checklist name/tool')
        identical = None
        if standalone:
            with fitz.open(standalone) as fronts:
                require(len(fronts) == 3, 'card-only page count')
                identical = all(pdf[i+1].get_pixmap().samples == fronts[i].get_pixmap().samples for i in range(3))
                require(identical, 'standalone front raster differs from pack')
        return {'packSha256': hashlib.sha256(Path(pack).read_bytes()).hexdigest(), 'pages': 6,
                'frontCards': len(all_numbers), 'checklistCards': len(cards), 'backFrames': len(back),
                'trimWidthMm': [round(min(x for x,y in sizes),3),round(max(x for x,y in sizes),3)],
                'trimHeightMm': [round(min(y for x,y in sizes),3),round(max(y for x,y in sizes),3)],
                'minEffectiveImageDpi': round(min(dpis),1), 'standaloneRasterMatch': identical,
                'artIdentity': 'manual review required', 'physicalPrintAndRights': 'not verified'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pack', type=Path)
    parser.add_argument('--cards-only', type=Path)
    parser.add_argument('--manifest', type=Path, help='optional exported CARD_SET JSON; otherwise read local missions.js')
    args = parser.parse_args()
    if args.manifest:
        cards = json.loads(args.manifest.read_text(encoding='utf-8'))
    else:
        app = Path(__file__).resolve().parents[1] / 'missions.js'
        cards = json.loads(subprocess.check_output(['node','-e','process.stdout.write(JSON.stringify(require(process.argv[1]).CARD_SET))', str(app)], encoding='utf-8'))
    print(json.dumps(check(args.pack, cards, args.cards_only), ensure_ascii=False, indent=2))

if __name__ == '__main__':
    try:
        main()
    except (ValueError, RuntimeError, OSError, subprocess.SubprocessError) as error:
        print('FAIL:', error, file=sys.stderr)
        sys.exit(1)
