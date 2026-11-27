import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import re

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def find_companies():
    doc = fitz.open(PDF_PATH)
    
    # Let's inspect page 2 and page 3 table of contents
    p2_text = doc[1].get_text()
    p3_text = doc[2].get_text()
    toc_text = p2_text + "\n" + p3_text.split("Nutanix")[0]
    print("=== Table of Contents / Header Listing on Pages 2-3 ===")
    print(toc_text)

    # Let's see what company names are in this TOC
    # Lines before "Desired Competencies:" or "CTC:" or "Selection Process:"
    lines = [l.strip() for l in toc_text.split('\n') if l.strip()]
    toc_companies = []
    skip_keywords = ['designation:', 'role:', 'selection process:', 'eligibility', 'description:', 'desired competencies:', 'ctc:', 'round', 'includes']
    
    for i, line in enumerate(lines):
        is_heading = True
        for kw in skip_keywords:
            if line.lower().startswith(kw):
                is_heading = False
                break
        if is_heading and len(line) < 50:
            toc_companies.append(line)

    print("\nIdentified items in TOC:")
    for c in toc_companies:
        print("  -", c)

if __name__ == "__main__":
    find_companies()
