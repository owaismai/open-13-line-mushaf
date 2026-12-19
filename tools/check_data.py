#!/usr/bin/env python3
"""Checks the Open 13-line Mushaf data. Run on every pull request (.github/workflows/checks.yml); no packages needed.

- every page file is there and has its lines numbered 1..lines_per_page;
- the words run in the Quran's order across all pages, each word once (a word the print splits over two lines may repeat at once);
- every row of the correction lists points at a page that exists and a word that is on it (at the line given where it says one).
"""
import csv, json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
errors = []
def err(msg):
    errors.append(msg)
    if len(errors) <= 60: print('ERROR', msg)

meta = json.load(open(os.path.join(ROOT, 'data', 'meta.json'), encoding='utf-8'))
mushaf = meta['mushaf']
m = next(x for x in meta['mushafs'] if x['id'] == mushaf)
pages, per = m['pages'], m['lines_per_page']
where = {}   # loc -> set of (page, line)
order = []
for n in range(1, pages + 1):
    f = os.path.join(ROOT, 'data', mushaf, f'{n:03d}.json')
    if not os.path.exists(f): err(f'page {n}: file missing'); continue
    p = json.load(open(f, encoding='utf-8'))
    if p.get('page') != n: err(f'page {n}: says page {p.get("page")}')
    lines = [l['line'] for l in p['lines']]
    if lines != list(range(1, per + 1)): err(f'page {n}: lines {lines}, expected 1..{per}')
    for l in p['lines']:
        if l['type'] not in ('ayah', 'surah_name', 'basmallah'): err(f'page {n} line {l["line"]}: unknown type {l["type"]}')
        for w in l['words']:
            loc = w.get('loc') or ''
            if not re.fullmatch(r'\d{1,3}:\d{1,3}:\d{1,3}', loc): err(f'page {n} line {l["line"]}: bad loc {loc!r}'); continue
            where.setdefault(loc, set()).add((n, l['line']))
            if w.get('kind') == 'word' and (not order or order[-1] != loc): order.append(loc)
key = lambda loc: tuple(int(x) for x in loc.split(':'))
for a, b in zip(order, order[1:]):
    if key(b) <= key(a): err(f'words out of order or repeated: {a} then {b}')
if len(order) < 77000: err(f'only {len(order)} words')

def rows(name):
    path = os.path.join(ROOT, 'corrections', name)
    with open(path, encoding='utf-8') as fh:
        return list(csv.DictReader((l for l in fh if not l.startswith('#') and l.strip()), delimiter='\t'))
for name in ('print_waw_taj13.tsv', 'print_wawgap_taj13.tsv', 'print_forms_taj13.tsv', 'print_glyphs_taj13.tsv'):
    for r in rows(name):
        p, ln = int(r['page']), int(r['line'])
        # print_waw names the line the و is carried TO: its word starts the next line (or the next page's first line)
        at = ((p, ln + 1) if ln < per else (p + 1, 1)) if name.startswith('print_waw_') else (p, ln)
        if at not in where.get(r['loc'], ()): err(f'{name}: {r["loc"]} is not on page {at[0]} line {at[1]}')
for r in rows('print_breaks_taj13.tsv'):
    p = int(r['page'])
    if not any(abs(pg - p) <= 1 for pg, _ in where.get(r['loc'], ())): err(f'print_breaks: {r["loc"]} is not near page {p}')
for r in rows('juz_quarters_taj13.tsv'):
    p, ln = int(r['page']), int(r['line'])
    if not (1 <= p <= pages and 1 <= ln <= per): err(f'juz_quarters: page {p} line {ln} out of range')
    if not re.fullmatch(r'\d{1,3}:\d{1,3}', r['ayah']): err(f'juz_quarters: bad ayah {r["ayah"]}')

print(f'{pages} pages, {len(order)} words, {len(errors)} errors')
sys.exit(1 if errors else 0)
