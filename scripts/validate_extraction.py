import sys
import os
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import json
import re

COMPANIES_FILE = r"e:\Major-Project\data\extracted_all_companies.json"
SUMMARY_FILE = r"e:\Major-Project\data\extraction_summary.json"
PDF_FILE = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def validate_extraction():
    print("==================================================")
    print("      ALIGNPREP EXTRACTION VALIDATION SUITE       ")
    print("==================================================")

    # 1. JSON Validity Check
    print("\n[Check 1] Validating JSON Files Syntax...")
    try:
        with open(COMPANIES_FILE, "r", encoding="utf-8") as f:
            companies_data = json.load(f)
        print(f"  ✓ {COMPANIES_FILE} is valid JSON. Total records: {len(companies_data)}")
    except Exception as e:
        print(f"  ✗ Failed to load {COMPANIES_FILE}: {e}")
        return False

    try:
        with open(SUMMARY_FILE, "r", encoding="utf-8") as f:
            summary_data = json.load(f)
        print(f"  ✓ {SUMMARY_FILE} is valid JSON.")
    except Exception as e:
        print(f"  ✗ Failed to load {SUMMARY_FILE}: {e}")
        return False

    # 2. Missing Company Names
    print("\n[Check 2] Checking for Missing Company Names...")
    missing_cnames = [r for r in companies_data if not r.get("company_name") or not str(r["company_name"]).strip()]
    if missing_cnames:
        print(f"  ✗ Found {len(missing_cnames)} records with missing company names!")
        for r in missing_cnames:
            print("    Record ID:", r.get("record_id"))
    else:
        print("  ✓ Zero missing company names. 100% valid.")

    # 3. Missing Role Names
    print("\n[Check 3] Checking for Missing Role Names...")
    missing_roles = [r for r in companies_data if not r.get("role_name") or not str(r["role_name"]).strip()]
    if missing_roles:
        print(f"  ✗ Found {len(missing_roles)} records with missing role names!")
    else:
        print("  ✓ Zero missing role names. 100% valid.")

    # 4. Duplicate Company-Role Combinations
    print("\n[Check 4] Checking for Duplicate (Company, Role) Combinations...")
    seen_keys = set()
    duplicate_combinations = []
    for r in companies_data:
        key = (r["company_id"], re.sub(r'[^a-z0-9]+', '_', r["role_name"].lower()).strip('_'))
        if key in seen_keys:
            duplicate_combinations.append(key)
        seen_keys.add(key)

    if duplicate_combinations:
        print(f"  ✗ Found {len(duplicate_combinations)} duplicate company-role combinations in final dataset!")
        for d in duplicate_combinations:
            print("    Duplicate:", d)
    else:
        print(f"  ✓ Zero duplicates in final dataset! All {len(companies_data)} records are unique.")

    # 5. Invalid Page Numbers
    print("\n[Check 5] Validating Page Number Bounds (1 to 323)...")
    invalid_pages = []
    for r in companies_data:
        ps = r.get("page_start")
        pe = r.get("page_end")
        if not isinstance(ps, int) or not isinstance(pe, int) or ps < 1 or pe > 323 or ps > pe:
            invalid_pages.append((r["record_id"], ps, pe))
    if invalid_pages:
        print(f"  ✗ Found {len(invalid_pages)} records with invalid page numbers!")
    else:
        print("  ✓ All page numbers strictly within valid bounds [1, 323].")

    # 6. Description and Content Density
    print("\n[Check 6] Inspecting Field Content Density...")
    with_ctc = sum(1 for r in companies_data if r.get("ctc") is not None)
    with_elig = sum(1 for r in companies_data if r.get("eligibility") is not None)
    with_cgpa = sum(1 for r in companies_data if r.get("cgpa_academic_criteria") is not None)
    with_skills = sum(1 for r in companies_data if r.get("competencies") is not None)
    with_rounds = sum(1 for r in companies_data if r.get("selection_rounds") is not None)
    with_jd = sum(1 for r in companies_data if r.get("job_description") is not None)
    with_overview = sum(1 for r in companies_data if r.get("company_overview") is not None)

    print(f"  - CTC / Compensation populated: {with_ctc} / {len(companies_data)} ({with_ctc/len(companies_data)*100:.1f}%)")
    print(f"  - Eligibility populated:       {with_elig} / {len(companies_data)} ({with_elig/len(companies_data)*100:.1f}%)")
    print(f"  - CGPA / Academics populated:   {with_cgpa} / {len(companies_data)} ({with_cgpa/len(companies_data)*100:.1f}%)")
    print(f"  - Competencies / Skills:        {with_skills} / {len(companies_data)} ({with_skills/len(companies_data)*100:.1f}%)")
    print(f"  - Selection Rounds populated:   {with_rounds} / {len(companies_data)} ({with_rounds/len(companies_data)*100:.1f}%)")
    print(f"  - Job Description populated:    {with_jd} / {len(companies_data)} ({with_jd/len(companies_data)*100:.1f}%)")
    print(f"  - Company Overview populated:   {with_overview} / {len(companies_data)} ({with_overview/len(companies_data)*100:.1f}%)")

    # 7. Check for Cross-Company Section Merging (Leakage test)
    print("\n[Check 7] Checking for Section Merging & Leakage...")
    leakage_issues = []
    # Test that Nutanix doesn't have Cognizant, Vconstruct doesn't have ZS, etc.
    pairs = [
        ("nutanix", "Cognizant"),
        ("bristlecone", "Vconstruct"),
        ("vconstruct", "Platform Services Associate Analyst"),
        ("larsen_toubro_infotech", "Specialist Programmer"),
        ("delaplex", "Deloitte")
    ]
    for cid, bad_str in pairs:
        for r in companies_data:
            if r["company_id"] == cid:
                raw = r.get("extracted_raw_text", "")
                if re.search(r'\b' + re.escape(bad_str) + r'\b', raw):
                    leakage_issues.append((cid, bad_str))
    if leakage_issues:
        print(f"  ✗ Detected potential boundary leakage: {leakage_issues}")
    else:
        print("  ✓ Zero cross-company section bleed detected on key boundary test points.")

    # 8. Accuracy Verification against PDF for sample companies
    print("\n[Check 8] Spot Verification Against Original PDF Text...")
    doc = fitz.open(PDF_FILE)
    test_cases = [
        {"name": "Nutanix", "page": 3, "expected_ctc": "22 LPA", "expected_role": "Systems Reliability Engineer"},
        {"name": "Vconstruct", "page": 23, "expected_ctc": "6.75 LPA", "expected_role": "Virtual Builder"},
        {"name": "Darwinbox", "page": 237, "expected_ctc": "16,30,000 LPA", "expected_role": "Product Development"},
        {"name": "Infosys", "page": 13, "expected_ctc": "9.5 LPA", "expected_role": "Specialist Programmer"},
        {"name": "Tata Advanced Systems Limited", "page": 160, "expected_ctc": "5 LPA", "expected_role": "Core Role"},
        {"name": "Avaada Group", "page": 321, "expected_ctc": "5 LPA", "expected_role": "GET"}
    ]

    spot_all_passed = True
    for tc in test_cases:
        matched = False
        for r in companies_data:
            if tc["name"].lower() in r["company_name"].lower() and tc["expected_role"].lower() in r["role_name"].lower():
                pdf_text = doc[tc["page"] - 1].get_text()
                ctc_match = tc["expected_ctc"] in (r.get("ctc") or "")
                pdf_ctc_match = tc["expected_ctc"] in pdf_text
                if ctc_match and pdf_ctc_match:
                    print(f"  ✓ {tc['name']} ({r['role_name']}): CTC '{r['ctc']}' exactly verified against PDF page {tc['page']}.")
                    matched = True
                    break
        if not matched:
            print(f"  ✗ Spot check verification failed for {tc['name']}!")
            spot_all_passed = False

    print("\n==================================================")
    if not missing_cnames and not missing_roles and not duplicate_combinations and not invalid_pages and not leakage_issues and spot_all_passed:
        print("   >>> ALL 8 VALIDATION CHECKS PASSED (100%) <<<   ")
    else:
        print("   >>> SOME CHECKS REQUIRE ATTENTION <<<   ")
    print("==================================================")

if __name__ == "__main__":
    validate_extraction()
