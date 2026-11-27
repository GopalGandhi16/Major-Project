import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import re

doc = fitz.open(r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf")

with open('scripts/audit_part1.py', encoding='utf-8') as f:
    text = f.read()

match = re.search(r'companies_part1 = \[(.*?)\]\n\n', text, re.S)
companies_p1 = eval('[' + match.group(1) + ']')

print(f"Checking boundaries of all {len(companies_p1)} companies in Part 1...")
gaps = []
overlaps = []
for i in range(len(companies_p1) - 1):
    c1, s1, e1 = companies_p1[i]
    c2, s2, e2 = companies_p1[i + 1]
    if s2 > e1 + 1:
        gaps.append((c1, e1, c2, s2))
    elif s2 < e1:
        overlaps.append((c1, s1, e1, c2, s2, e2))

print(f"Gaps found: {len(gaps)}")
for g in gaps:
    print(f"  GAP between {g[0]} (end p{g[1]}) and {g[2]} (start p{g[3]})")

print(f"Overlaps (shared pages) found: {len(overlaps)}")
for o in overlaps[:10]:
    print(f"  Shared page: {o[0]} ({o[1]}-{o[2]}) and {o[3]} ({o[4]}-{o[5]})")
