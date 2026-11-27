import sys
import os
sys.stdout.reconfigure(encoding='utf-8')
import json
import re
import pymupdf as fitz

COMPANIES_FILE = r"e:\Major-Project\data\extracted_all_companies.json"
PDF_FILE = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def audit():
    with open(COMPANIES_FILE, "r", encoding="utf-8") as f:
        records = json.load(f)

    doc = fitz.open(PDF_FILE)
    print(f"Auditing {len(records)} records...")

    issues = {
        "generic_roles": [],
        "generic_company_names": [],
        "combined_multi_roles": [],
        "suspicious_text_artefacts": [],
        "field_completeness_issues": [],
        "short_descriptions": [],
        "unusual_page_spans": []
    }

    for r in records:
        cid = r["company_id"]
        cname = r["company_name"]
        rname = r["role_name"]
        ps = r["page_start"]
        pe = r["page_end"]

        # 1. Generic Role Names
        if rname in ["Technical Role", "Single Role"] or rname.lower().startswith("role"):
            issues["generic_roles"].append({
                "record_id": r["record_id"],
                "company_name": cname,
                "role_name": rname,
                "pages": f"p{ps}-p{pe}"
            })

        # 2. Generic Company Names
        if "unlabeled" in cname.lower() or len(cname) <= 2:
            issues["generic_company_names"].append({
                "record_id": r["record_id"],
                "company_name": cname,
                "pages": f"p{ps}-p{pe}"
            })

        # 3. Multiple roles combined into one record
        raw = r.get("extracted_raw_text", "")
        # Look for "Role 2:" or "2. " or "Job Role 2" within raw text if role_index == 1 and not multi-role
        if r.get("section_type") == "company_role_profile":
            m_mult = re.search(r'(?:(?:Job\s+)?Role\s*2\s*:|(?:\n|^)\s*2\.\s+[A-Z][A-Za-z0-9\s–—\-]+(?:Engineer|Specialist|Developer|Analyst|Trainee))\b', raw, re.I)
            if m_mult:
                issues["combined_multi_roles"].append({
                    "record_id": r["record_id"],
                    "company_name": cname,
                    "matched_pattern": m_mult.group(0),
                    "pages": f"p{ps}-p{pe}"
                })

        # 4. Suspicious text artefacts in fields
        for fld in ["ctc", "stipend", "location", "role_name"]:
            val = r.get(fld)
            if val:
                # Check for stray header labels or noise
                if re.search(r'^(?:Company Name:|Role Offered:|Job Location:|Eligibility:)\b', val, re.I):
                    issues["suspicious_text_artefacts"].append({
                        "record_id": r["record_id"],
                        "field": fld,
                        "value": val[:60]
                    })
                # Check if CTC has long paragraph
                if fld == "ctc" and len(val.split('\n')) > 4:
                    issues["suspicious_text_artefacts"].append({
                        "record_id": r["record_id"],
                        "field": "ctc_too_long",
                        "value": val[:80]
                    })

        # 5. Page span sanity check
        if (pe - ps) > 4:
            issues["unusual_page_spans"].append({
                "record_id": r["record_id"],
                "company_name": cname,
                "pages": f"p{ps}-p{pe}"
            })

    print(f"\nAudit Summary:")
    print(f"- Generic Role Names: {len(issues['generic_roles'])}")
    for g in issues["generic_roles"]:
        print(f"    {g['company_name']}: {g['role_name']} ({g['pages']})")

    print(f"\n- Generic / Unlabeled Company Names: {len(issues['generic_company_names'])}")
    for g in issues["generic_company_names"]:
        print(f"    {g['company_name']} ({g['pages']})")

    print(f"\n- Potentially Combined Multi-Roles: {len(issues['combined_multi_roles'])}")
    for g in issues["combined_multi_roles"]:
        print(f"    {g['company_name']}: Matched '{g['matched_pattern']}' ({g['pages']})")

    print(f"\n- Suspicious Text Artefacts: {len(issues['suspicious_text_artefacts'])}")
    for s in issues["suspicious_text_artefacts"]:
        print(f"    {s['record_id']} [{s['field']}]: {repr(s['value'])}")

    print(f"\n- Unusual Page Spans (>4 pages): {len(issues['unusual_page_spans'])}")
    for u in issues["unusual_page_spans"]:
        print(f"    {u['company_name']}: {u['pages']}")

    return issues

if __name__ == "__main__":
    audit()
