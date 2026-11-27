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

def find_company_start_pos(text, company_name):
    clean_name = re.sub(r'\(.*?\)', '', company_name).strip()
    words = clean_name.split()
    
    # Custom aliases
    aliases = {
        "Turing": ["Turning", "Turing"],
        "Quantiphi": ["Quantiphi"],
        "Emami": ["GET – Electrical", "Emami", "Ayurvedic Division"],
        "Hitachi Energy": ["Hitachi Energy", "Management Trainee", "Hitachi"],
        "Alphawave Semi": ["Alphawave", "IC building process", "DFT (Design"],
        "Larsen & Toubro Infotech (LTI)": ["Larsen & Toubro", "LTI"],
        "Principal Global Services": ["Principal Global", "PGS"],
        "Happy Reliable Surgeries (HRS Navigation)": ["Happy Reliable", "HRS Navigation"],
        "Solar Industries India Limited": ["Solar Industries"],
        "Tata Advanced Systems Limited": ["Tata Advanced Systems", "TASL"],
        "AFCONS Infrastructure Limited": ["AFCONS"],
        "Blue Star India Limited": ["Blue Star"],
        "Grindwell Norton Limited": ["Grindwell Norton"]
    }
    
    patterns = []
    if company_name in aliases:
        for a in aliases[company_name]:
            patterns.append(r'\b' + re.escape(a) + r'\b')
    patterns.append(r'Company\s+Name\s*:\s*' + re.escape(clean_name))
    patterns.append(r'\b' + re.escape(clean_name) + r'\b')
    if len(words) >= 2:
        patterns.append(r'\b' + re.escape(" ".join(words[:2])) + r'\b')
    if words:
        patterns.append(r'\b' + re.escape(words[0]) + r'\b')
        
    for p in patterns:
        m = re.search(p, text, re.I)
        if m:
            return m.start()
    return 0

print("Testing boundary detection on shared pages...")
shared_pages = []
for i in range(len(companies_p1) - 1):
    c1, s1, e1 = companies_p1[i]
    c2, s2, e2 = companies_p1[i + 1]
    if e1 == s2:
        shared_pages.append((e1, c1, c2))

print(f"Total shared pages in Part 1: {len(shared_pages)}")
for page, c1, c2 in shared_pages:
    page_txt = doc[page - 1].get_text()
    pos2 = find_company_start_pos(page_txt, c2)
    print(f"  Page {page:3d}: '{c1}' ends, '{c2}' starts at char {pos2}")
    if pos2 == 0:
        print(f"    WARNING: start of '{c2}' was 0 on shared page {page}!")
