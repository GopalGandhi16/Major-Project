import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import re
import json

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def detect_company_starts():
    doc = fitz.open(PDF_PATH)
    total_pages = len(doc)
    
    # Let's inspect where company sections start in Part 1 (pages 1-160)
    # We can detect:
    # 1. Images positioned at top of page (or near top)
    # 2. Company name text blocks
    # 3. Known keywords indicating start of profile:
    #    "Company Name:", "About [Company]:", "About Us:", "About the Company:",
    #    or prominent company titles followed by "CTC:" or "Job Role:"
    
    page_starts = []
    
    for p_idx in range(total_pages):
        page_num = p_idx + 1
        page = doc[p_idx]
        text = page.get_text()
        images = page.get_images()
        lines = [l.strip() for l in text.split('\n') if l.strip()]
        
        # Look for explicit "Company Name: XYZ"
        cn_matches = [l for l in lines if re.match(r'^Company\s+Name\s*:\s*(.+)', l, re.I)]
        
        page_starts.append({
            "page": page_num,
            "images": len(images),
            "lines_count": len(lines),
            "first_line": lines[0] if lines else "",
            "company_name_tag": cn_matches[0] if cn_matches else None
        })

    print(f"Total Pages Analyzed: {total_pages}")
    
    # Pages with "Company Name:"
    cn_pages = [p for p in page_starts if p["company_name_tag"]]
    print(f"\nPages with explicit 'Company Name:' label: {len(cn_pages)}")
    for p in cn_pages:
        print(f"  P{p['page']}: {p['company_name_tag']}")

if __name__ == "__main__":
    detect_company_starts()
