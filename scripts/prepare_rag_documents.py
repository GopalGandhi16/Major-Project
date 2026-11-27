import sys
import os
sys.stdout.reconfigure(encoding='utf-8')
import json
import re

INPUT_PATH = r"e:\Major-Project\data\extracted_all_companies.json"
SAMPLE_OUTPUT_PATH = r"e:\Major-Project\data\rag_documents_sample.json"
ALL_OUTPUT_PATH = r"e:\Major-Project\data\rag_documents_all.json"

def clean_section_text(text):
    if not text:
        return None
    # Strip out any remaining unicode replacement or artifact characters
    text = text.replace('\u200b', ' ').replace('\xa0', ' ').replace('\r', '')
    lines = [l.strip() for l in text.split('\n')]
    # Remove empty lines at start and end
    clean_lines = []
    for l in lines:
        if l or (clean_lines and clean_lines[-1] != ""):
            clean_lines.append(l)
    res = "\n".join(clean_lines).strip()
    return res if len(res) > 3 else None

def format_rag_document(rec):
    c_name = rec["company_name"]
    r_name = rec["role_name"]
    c_id = rec["company_id"]
    r_id = rec.get("record_id", f"{c_id}_{r_name.lower()}")
    doc_id = f"doc_{r_id}"

    overview = clean_section_text(rec.get("overview") or rec.get("company_overview"))
    job_desc = clean_section_text(rec.get("job_description"))
    skills = clean_section_text(rec.get("required_skills") or rec.get("competencies"))
    eligibility = clean_section_text(rec.get("eligibility"))
    academic = clean_section_text(rec.get("academic_requirements") or rec.get("cgpa_academic_criteria"))
    ctc = rec.get("ctc")
    stipend = rec.get("stipend")
    locations = rec.get("locations") or rec.get("location")
    selection = clean_section_text(rec.get("selection_process") or rec.get("selection_rounds"))

    # Build Markdown Content
    content_parts = []
    content_parts.append(f"# {c_name} — {r_name}\n")

    sections = {}

    if overview:
        content_parts.append(f"## Company Overview\n{overview}\n")
        sections["company_overview"] = overview

    if job_desc:
        content_parts.append(f"## Role Description & Responsibilities\n{job_desc}\n")
        sections["role_description"] = job_desc

    if skills:
        content_parts.append(f"## Required Skills & Competencies\n{skills}\n")
        sections["required_skills"] = skills

    # Combine eligibility and academic requirements cleanly
    elig_academic_parts = []
    if academic:
        elig_academic_parts.append(f"Academic Requirements & CGPA Criteria:\n{academic}")
    if eligibility and eligibility != academic:
        elig_academic_parts.append(f"General Eligibility:\n{eligibility}")
    if elig_academic_parts:
        comb_elig = "\n\n".join(elig_academic_parts)
        content_parts.append(f"## Academic & Eligibility Criteria\n{comb_elig}\n")
        sections["eligibility_criteria"] = comb_elig

    # Compensation & Location section
    comp_parts = []
    if ctc:
        comp_parts.append(f"- CTC / Package: {ctc}")
    if stipend:
        comp_parts.append(f"- Internship Stipend: {stipend}")
    if locations:
        comp_parts.append(f"- Job Location: {locations}")
    if comp_parts:
        comp_text = "\n".join(comp_parts)
        content_parts.append(f"## Compensation & Location\n{comp_text}\n")
        sections["compensation_and_location"] = comp_text

    if selection:
        content_parts.append(f"## Selection & Interview Process\n{selection}\n")
        sections["selection_process"] = selection

    full_content = "\n".join(content_parts).strip()

    metadata = {
        "doc_id": doc_id,
        "company_id": c_id,
        "company_name": c_name,
        "role_name": r_name,
        "role_index": rec.get("role_index", 1),
        "is_multi_role": rec.get("section_type") == "role_profile" or rec.get("role_index", 1) > 1,
        "document_type": "placement_job_specification",
        "page_start": rec.get("page_start"),
        "page_end": rec.get("page_end"),
        "duplicate_pages": [d["page_start"] for d in rec.get("duplicate_occurrences", [])],
        "ctc": ctc,
        "stipend": stipend,
        "locations": locations,
        "confidence": rec.get("confidence", 0.8),
        "extraction_status": rec.get("extraction_status", "extracted"),
        "review_required": rec.get("review_required", False),
        "section_headings": list(sections.keys())
    }

    words = full_content.split()
    text_stats = {
        "char_count": len(full_content),
        "word_count": len(words),
        "section_count": len(sections)
    }

    return {
        "doc_id": doc_id,
        "metadata": metadata,
        "content": full_content,
        "sections": sections,
        "text_stats": text_stats
    }


def prepare_documents():
    print(f"Loading extracted dataset from: {INPUT_PATH}")
    with open(INPUT_PATH, "r", encoding="utf-8") as f:
        records = json.load(f)
    print(f"Loaded {len(records)} extracted records.")

    all_docs = []
    for rec in records:
        doc = format_rag_document(rec)
        all_docs.append(doc)

    # Save full RAG document corpus
    with open(ALL_OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(all_docs, f, indent=2, ensure_ascii=False)
    print(f"Saved {len(all_docs)} RAG-ready documents to: {ALL_OUTPUT_PATH}")

    # Select 10 diverse representative sample roles for verification
    sample_company_keys = [
        ("Nutanix", "Systems Reliability Engineer (SRE) Role – Intern"),
        ("Cognizant", "GenC Developer"),
        ("Accenture", "Associate Software Engineer"),
        ("Infosys", "Specialist Programmer"),
        ("ZS Associates", "Platform Services Associate Analyst"),
        ("Varroc", "Graduate Engineer Trainee"),
        ("Quantiphi", "Data Engineer"),
        ("Philips", "Graduate Engineer Intern"),
        ("TravClan", "Business Development Associate"),
        ("Tata Advanced Systems Limited", "Graduate Engineer Trainee")
    ]

    sample_docs = []
    for comp_name, role_sub in sample_company_keys:
        for d in all_docs:
            if d["metadata"]["company_name"] == comp_name and (role_sub.lower() in d["metadata"]["role_name"].lower()):
                sample_docs.append(d)
                break

    # If some weren't matched exactly, fill up to 10
    if len(sample_docs) < 10:
        existing_ids = {d["doc_id"] for d in sample_docs}
        for d in all_docs:
            if d["doc_id"] not in existing_ids:
                sample_docs.append(d)
                if len(sample_docs) == 10:
                    break

    with open(SAMPLE_OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(sample_docs, f, indent=2, ensure_ascii=False)
    print(f"Saved {len(sample_docs)} sample RAG documents to: {SAMPLE_OUTPUT_PATH}")

    print("\n--- Sample RAG Document Summary ---")
    for idx, s in enumerate(sample_docs, 1):
        m = s["metadata"]
        st = s["text_stats"]
        print(f"[{idx:2}] {m['company_name']} - {m['role_name']}: {st['word_count']} words, {st['section_count']} sections (p{m['page_start']}-p{m['page_end']})")

if __name__ == "__main__":
    prepare_documents()
