import sys
import os
sys.stdout.reconfigure(encoding='utf-8')
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
import pymupdf as fitz
import re

doc = fitz.open(r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf")

with open('scripts/audit_part1.py', encoding='utf-8') as f:
    text = f.read()

match = re.search(r'companies_part1 = \[(.*?)\]\n\n', text, re.S)
companies_p1 = eval('[' + match.group(1) + ']')

print(f"Finding start markers for all {len(companies_p1)} companies in Part 1...")

missing_starts = []
for idx, (name, p_s, p_e) in enumerate(companies_p1):
    txt = doc[p_s - 1].get_text()
    
    # Try finding company name or clean name
    clean_name = re.sub(r'\(.*?\)', '', name).strip()
    words = clean_name.split()
    
    # Try whole name, first two words, first word
    m = None
    patterns_to_try = [
        r'\b' + re.escape(clean_name) + r'\b',
        r'Company\s+Name\s*:\s*' + re.escape(clean_name),
        r'About\s+(?:the\s+)?' + re.escape(clean_name),
        r'\b' + re.escape(" ".join(words[:2])) + r'\b' if len(words) >= 2 else None,
        r'\b' + re.escape(words[0]) + r'\b' if words else None
    ]
    
    for pat in patterns_to_try:
        if pat:
            m = re.search(pat, txt, re.I)
            if m:
                break
                
    if not m and p_s < p_e:
        # Check next page
        txt2 = doc[p_s].get_text()
        for pat in patterns_to_try:
            if pat:
                m = re.search(pat, txt2, re.I)
                if m:
                    break
                    
    if not m:
        missing_starts.append((idx + 1, name, p_s, p_e))

print(f"Companies with missing start markers: {len(missing_starts)}")
for idx, name, ps, pe in missing_starts:
    print(f"  {idx:3d}. {name:35} (P{ps}-P{pe})")
