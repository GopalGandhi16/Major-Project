import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import re

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def analyze_companies_list():
    doc = fitz.open(PDF_PATH)
    
    # Let's extract all company names that appear as major headers or logos in Part 1 and Part 2
    # In both parts, companies have a distinct layout:
    # Often an image, or a company name followed by "About...", "Job Role:", "CTC:", "Eligibility", etc.
    
    def extract_company_candidates(start_page, end_page):
        companies = []
        for p in range(start_page, end_page + 1):
            page = doc[p - 1]
            text = page.get_text()
            lines = [l.strip() for l in text.split('\n') if l.strip()]
            
            # Check first few lines for company name
            # Often company name is line 0 or line 1 if an image preceded it
            for i, line in enumerate(lines[:6]):
                # If line is not a standard keyword
                if re.match(r'^(Job\s+Role|Role|Designation|CTC|Stipend|Selection|Eligibility|About|Round|Requirements|Skills|Location|Compensation|Package|Note|Position|Key|What|Who|Basic|How|Experience|Overview|Department)', line, re.I):
                    continue
                # If line has bullet or number
                if re.match(r'^[●•\-\*▪–\d\.\>\➔\◆\❖]', line):
                    continue
                # If length is reasonable for a company name
                if 2 <= len(line) <= 60 and not line.endswith(':'):
                    # Check if next lines contain role, CTC, eligibility, or about
                    has_jd_content = any(re.search(r'\b(CTC|Role|Stipend|Job Description|Eligibility|Selection Process|About us|About the Company)\b', l, re.I) for l in lines)
                    if has_jd_content:
                        companies.append((p, line))
                        break
        return companies

    part1_comps = extract_company_candidates(1, 160)
    part2_comps = extract_company_candidates(161, 323)

    print(f"Candidate company headers found in Part 1 (1-160): {len(part1_comps)}")
    print(f"Candidate company headers found in Part 2 (161-323): {len(part2_comps)}")
    
    print("\nSample Part 1 candidates:")
    for p, c in part1_comps[:20]:
        print(f"  P{p:3d}: {c}")

    print("\nSample Part 2 candidates:")
    for p, c in part2_comps[:20]:
        print(f"  P{p:3d}: {c}")

if __name__ == "__main__":
    analyze_companies_list()
