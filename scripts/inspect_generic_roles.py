import sys
import os
sys.stdout.reconfigure(encoding='utf-8')
import json
import re
import pymupdf as fitz

PDF_FILE = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"
COMPANIES_FILE = r"e:\Major-Project\data\extracted_all_companies.json"

doc = fitz.open(PDF_FILE)
with open(COMPANIES_FILE, "r", encoding="utf-8") as f:
    records = json.load(f)

generic_records = [r for r in records if r["role_name"] == "Technical Role"]
print(f"Investigating {len(generic_records)} companies with 'Technical Role'...")

for r in generic_records:
    cname = r["company_name"]
    ps = r["page_start"]
    pe = r["page_end"]
    
    full_text = "\n".join([doc[p - 1].get_text() for p in range(ps, pe + 1)])
    
    # Search for role indicators
    role_matches = re.findall(r'(?:(?:Job\s+)?Role|Designation|Position(?:\s+Title)?|Profile)\s*[:\-–]?\s*([^\n]+)', full_text, re.I)
    ctc_role_matches = re.findall(r'CTC\s*:.*?(?:●\s*|•\s*|^\s*)([A-Za-z0-9\s\/\(\)]+?(?:Trainee|Engineer|Role|GET|AUT|Developer|Analyst|Consultant))\s*[:\-–]?\s*\d+', full_text, re.S | re.M)
    
    print(f"\n[{cname}] (p{ps}-p{pe})")
    print(f"  Found role matches: {role_matches[:3]}")
    if ctc_role_matches:
        print(f"  Found CTC role matches: {ctc_role_matches[:3]}")
    
    # Print first few lines of text
    lines = [l.strip() for l in full_text.split('\n') if l.strip()][:5]
    print(f"  Preview: {lines[:2]}")
