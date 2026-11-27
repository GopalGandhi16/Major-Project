import sys
sys.stdout.reconfigure(encoding='utf-8')
import json
import re
import pymupdf as fitz

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"
DATA_PATH = r"e:\Major-Project\data\extracted_all_companies.json"

doc = fitz.open(PDF_PATH)
with open(DATA_PATH, "r", encoding="utf-8") as f:
    records = json.load(f)

print(f"Total extracted records: {len(records)}")

# Group records by company_name
by_company = {}
for r in records:
    c = r["company_name"]
    by_company.setdefault(c, []).append(r)

print(f"Total unique companies: {len(by_company)}")

# 1. Audit Generic Roles
generic_roles = [r for r in records if r["role_name"] == "Technical Role"]
print(f"\n1. Generic Role 'Technical Role': {len(generic_roles)}")

# 2. Check for multi-roles that were collapsed or missed
# Let's inspect the raw text of each record to find undetected multi-roles
multi_role_candidates = []
for cname, rec_list in by_company.items():
    # If company has only 1 record, check if text has multiple role definitions
    if len(rec_list) == 1:
        raw = rec_list[0].get("extracted_raw_text", "")
        # Find all lines starting with Role, Job Role, Designation
        role_lines = re.findall(r'(?:\n|^)\s*(?:(?:Job\s+)?Roles?|Designation|Position(?:\s+Title)?)\s*[:\-–]\s*([^\n]+)', raw, re.I)
        # Filter out false positives
        cleaned_role_lines = [rl.strip() for rl in role_lines if not re.search(r'\b(responsibilities|purpose|expectations|description|offered)\b', rl, re.I)]
        if len(cleaned_role_lines) > 1:
            multi_role_candidates.append((cname, cleaned_role_lines, rec_list[0]["page_start"], rec_list[0]["page_end"]))

print(f"\n2. Single-record companies with multiple role markers in text: {len(multi_role_candidates)}")
for cname, rlines, ps, pe in multi_role_candidates:
    print(f"  - {cname} (p{ps}-p{pe}): {rlines}")

# 3. Check for companies that are actually the same (e.g. Quantiphi, Web Developer, Platform Engineer)
print(f"\n3. Check Unlabeled / Misattributed companies:")
for cname in by_company:
    if "unlabeled" in cname.lower() or "developer" in cname.lower() or "engineer" in cname.lower():
        print(f"  - Potential misattributed company: '{cname}'")

# 4. Check Field Completeness across all records
print("\n4. Field Completeness Statistics:")
fields = ["role_name", "company_overview", "job_description", "competencies", "eligibility", "cgpa_academic_criteria", "ctc", "stipend", "location", "selection_rounds"]
for fld in fields:
    present = sum(1 for r in records if r.get(fld) is not None and str(r.get(fld)).strip() != "")
    pct = (present / len(records)) * 100
    print(f"  - {fld:25}: {present:3}/{len(records)} ({pct:5.1f}%)")

# 5. Check duplicate occurrences
dup_count = sum(len(r.get("duplicate_occurrences", [])) for r in records)
print(f"\n5. Total duplicate occurrences tracked across Part 2: {dup_count}")

# 6. Check requires_manual_review count
review_count = sum(1 for r in records if r.get("confidence_flags", {}).get("requires_manual_review", False))
print(f"\n6. Total records flagged for manual review: {review_count}/{len(records)}")
