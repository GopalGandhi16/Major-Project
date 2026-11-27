import sys
import os
sys.stdout.reconfigure(encoding='utf-8')
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
import pymupdf as fitz
import re
import json

from scripts.extract_prototype import clean_text, is_blank_or_label, extract_field_block, extract_single_line_field, parse_company_profile

doc = fitz.open(r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf")

with open('scripts/audit_part1.py', encoding='utf-8') as f:
    text = f.read()

match = re.search(r'companies_part1 = \[(.*?)\]\n\n', text, re.S)
companies_p1 = eval('[' + match.group(1) + ']')

print("Testing extraction on first 15 companies in Part 1...")
all_test_records = []
for idx, (name, p_s, p_e) in enumerate(companies_p1[:15]):
    pages_text = [doc[p - 1].get_text() for p in range(p_s, p_e + 1)]
    raw_combined = "\n".join(pages_text)
    
    # Clean company name
    clean_cname = re.sub(r'\(.*?\)', '', name).strip()
    recs = parse_company_profile(clean_cname, raw_combined, p_s, p_e)
    all_test_records.extend(recs)
    print(f"{idx+1:2d}. {name:30} -> {len(recs)} roles extracted.")
    for r in recs:
        print(f"    - Role: {r['role_name']:35} | CTC: {str(r['ctc'])[:20]} | Loc: {str(r['location'])[:20]}")

print(f"\nTotal roles extracted from 15 companies: {len(all_test_records)}")
