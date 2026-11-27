import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import re
import json

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def analyze_part1():
    doc = fitz.open(PDF_PATH)
    
    # We want to identify every company profile in Part 1 (Pages 1 to 160)
    # Let's inspect the text of every page from 1 to 160
    # and print page boundaries, headings, and company names.
    
    pages_data = []
    for i in range(160):
        page = doc[i]
        text = page.get_text()
        images = page.get_images()
        lines = [l.strip() for l in text.split('\n') if l.strip()]
        pages_data.append({
            "page": i + 1,
            "images": len(images),
            "lines": lines
        })

    # Let's find company start pages
    # Common company start indicators:
    # 1. Company Name logo / image on top of page
    # 2. "Company Name: [XYZ]" or "Company Name:\n[XYZ]"
    # 3. "About [Company]:" or "About us:" or "About [Company]"
    # 4. Brand names at top of page followed by "Job Role:" or "Role:" or "CTC:" or "Stipend:"
    
    print("Extracting company sections across Part 1 (Pages 1-160)...")
    
    company_starts = []
    for p in pages_data:
        p_num = p["page"]
        lines = p["lines"]
        if not lines:
            continue
            
        # Check for explicit "Company Name:"
        found_cn = False
        for idx, l in enumerate(lines):
            if re.match(r'^Company\s+Name\s*:', l, re.I):
                # could be "Company Name: XYZ" or next line
                m = re.match(r'^Company\s+Name\s*:\s*(.*)', l, re.I)
                name = m.group(1).strip()
                if not name and idx + 1 < len(lines):
                    name = lines[idx + 1].strip()
                if name:
                    company_starts.append((p_num, name, "explicit_tag"))
                    found_cn = True
                    break
        if found_cn:
            continue
            
        # Check line 0 or line 1
        for idx in range(min(3, len(lines))):
            l = lines[idx]
            # Check "About [Company]"
            m_about = re.match(r'^About\s+(?:the\s+Company|us)?\s*:?\s*(.*)', l, re.I)
            if m_about and m_about.group(1).strip():
                c_name = m_about.group(1).strip().rstrip(':')
                if len(c_name) < 40 and not re.match(r'^(the|our|this|a|an)\b', c_name, re.I):
                    company_starts.append((p_num, c_name, "about_tag"))
                    break
                    
            # Check if line is a known company or clean header followed by Role/CTC
            # Look at subsequent lines in the page for Role/CTC/Job Description
            if idx == 0 and len(l) < 45 and not re.match(r'^(Job|Role|Designation|CTC|Selection|Round|Eligibility|●|•|\-|\d)', l, re.I):
                has_ctc = any(re.match(r'^(CTC|Stipend|Package|Remuneration)\s*:', line, re.I) for line in lines)
                has_role = any(re.match(r'^(Job\s+Role|Role|Position|Designation)\s*:', line, re.I) for line in lines)
                if has_ctc or has_role:
                    # check if it's a section continuation or new company
                    # if previous line was a sentence continuation, then no
                    company_starts.append((p_num, l, "header_role_ctc"))
                    break

    print(f"Total potential company starts identified: {len(company_starts)}")
    for p, name, method in company_starts:
        print(f"  Page {p:3d} [{method:15}]: {name}")

if __name__ == "__main__":
    analyze_part1()
