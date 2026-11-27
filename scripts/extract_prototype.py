import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import re
import json
import os

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

# Known section headers used to delineate sections in both template and freeform layouts
SECTION_HEADERS_REGEX = (
    r"(?:\n|^)\s*(?:"
    r"Company\s+Name\s*:?|"
    r"Company\s+Overview\s*:?|"
    r"About\s+(?:the\s+)?Company\s*:?|"
    r"About\s+us\s*:?|"
    r"Role\s+Offered\s*:?|"
    r"Job\s+Roles?\s*:?|"
    r"Job\s+title\s*:?|"
    r"(?:Job\s+)?Role\s*\d*\s*:|"
    r"Position(?:\s+Title)?\s*:?|"
    r"Designation\s*:?|"
    r"CTC\s*:|"
    r"Compensation\s*:|"
    r"Package\s*:|"
    r"Stipend\s*:|"
    r"(?:Job|Work)\s+Location\s*:?|"
    r"Location\s*:|"
    r"Job\s+Description(?:\s*\/\s*Responsibilities)?\s*:?|"
    r"Roles?\s+(?:&|and)\s+Responsibilities\s*:?|"
    r"Key\s+Responsibilities\s*:?|"
    r"Responsibilities\s*:?|"
    r"What\s+You’ll\s+Do\s*:?|"
    r"Requirements\s*\/\s*Skills\s*:?|"
    r"Desired\s+Competencies\s*:?|"
    r"Competencies\s*:?|"
    r"Skills\s+(?:and|&)\s+Qualification\s*:?|"
    r"Requirements\s*:|"
    r"Skills\s+Required\s*:?|"
    r"Technical\s+Skills\s*:?|"
    r"Eligibility(?:\s+Criteria)?\s*:?|"
    r"Academic\s+Requirements?\s*:?|"
    r"Selection\s+Process(?:\s*\(Online\))?\s*:?|"
    r"Selection\s+Rounds?\s*:?|"
    r"Interview\s+Process\s*:?"
    r")"
)

HEADER_LABEL_ONLY_RE = re.compile(
    r"^(?:Company\s+Name|Company\s+Overview|About\s+(?:the\s+)?Company|Role\s+Offered|Job\s+Roles?|Job\s+title|Role|Position|"
    r"CTC|Compensation|Package|Stipend|Job\s+Location|Work\s+Location|Location|Job\s+Description|"
    r"Requirements\s*\/\s*Skills|Desired\s+Competencies|Competencies|Skills\s+and\s+Qualification|Requirements|"
    r"Eligibility(?:\s+Criteria)?|Selection\s+Process|Selection\s+Rounds?)[:\s–—\-]*$",
    re.I
)

def clean_text(t):
    if not t:
        return ""
    # Normalize zero-width spaces, non-breaking spaces, and carriage returns
    t = t.replace('\u200b', ' ').replace('\xa0', ' ').replace('\r', '')
    # Strip trailing whitespace on each line
    lines = [re.sub(r'[ \t]+', ' ', l).strip() for l in t.split('\n')]
    return '\n'.join(lines)

def is_blank_or_label(val):
    if not val:
        return True
    cleaned = val.strip()
    if not cleaned:
        return True
    if HEADER_LABEL_ONLY_RE.match(cleaned):
        return True
    return False

def extract_field_block(text, start_pattern, stop_pattern=SECTION_HEADERS_REGEX):
    """
    Extracts content beginning at start_pattern up to the next section header.
    Handles both same-line and multiline values.
    Returns cleaned text or None if empty or label-only.
    """
    m = re.search(start_pattern, text, re.I)
    if not m:
        return None
    
    start_pos = m.end()
    remaining = text[start_pos:]
    
    # Find next section stop
    m_stop = re.search(stop_pattern, remaining, re.I)
    content = remaining[:m_stop.start()] if m_stop else remaining
    
    content = content.strip()
    # Strip leading colon, dash if left over
    content = re.sub(r'^[ :\-–—]+\s*', '', content).strip()
    
    if is_blank_or_label(content):
        return None
    return content

def extract_single_line_field(text, start_pattern):
    """
    Extracts a short field value (like CTC, Stipend, Location) that is typically one or few lines.
    """
    block = extract_field_block(text, start_pattern)
    if not block:
        return None
    lines = [l.strip() for l in block.split('\n') if l.strip()]
    if not lines:
        return None
    if is_blank_or_label(lines[0]):
        return None
    
    # If multiple lines, only combine if they look like continuation or tiered packages
    val_lines = []
    for l in lines[:4]:
        if HEADER_LABEL_ONLY_RE.match(l):
            break
        val_lines.append(l)
        
    res = "\n".join(val_lines).strip()
    return res if not is_blank_or_label(res) else None


def parse_company_profile(company_name, raw_text, page_start, page_end):
    text = clean_text(raw_text)
    lines = [l for l in text.split('\n') if l.strip()]

    # 1. Company Overview
    overview = None
    m_overview = extract_field_block(text, r'(?:About(?:\s+the)?\s+(?:Company|us|RSL)|Company\s+Overview)\s*:?')
    if m_overview:
        overview = m_overview
    else:
        # Fallback to introductory paragraph before any section headers
        intro_paras = []
        for l in lines:
            if re.match(r'^(?:Nutanix|Cognizant|Accenture|Delaplex|Vconstruct|Zepto|Tata\s+Advanced|Avaada)\s*$', l, re.I):
                continue
            if HEADER_LABEL_ONLY_RE.match(l) or re.search(r'^(?:CTC|Stipend|Job\s+Description|Role|Selection|Eligibility):', l, re.I):
                break
            intro_paras.append(l)
        if intro_paras:
            candidate_overview = " ".join(intro_paras).strip()
            if len(candidate_overview) > 30 and not is_blank_or_label(candidate_overview):
                overview = candidate_overview

    # Check for multi-role layout
    role_headers = []
    for i, l in enumerate(lines):
        # Match "Role 1: Intern...", "Role 2: Assistant..."
        m_r1 = re.match(r'^(?:Job\s+)?Role\s*(\d+)\s*:\s*(.+)$', l, re.I)
        if m_r1 and not re.search(r'\b(expectations|purpose|responsibilities)\b', m_r1.group(2), re.I):
            role_headers.append((i, l, m_r1.group(2).strip()))
            continue
            
        # Match "1. Project Engineer – Virtual Builder", "2. Software Engineer..."
        m_r2 = re.match(r'^(\d+)\.\s+([A-Z][A-Za-z0-9\s–—\-]+(?:Solutions|Engineer|Builder|DSA|Specialist|Trainee|Analyst|Consultant|Developer)[A-Za-z0-9\s–—\-]*)$', l)
        if m_r2:
            role_headers.append((i, l, m_r2.group(2).strip()))
            continue

    # If no multi-roles found, detect single role title
    if not role_headers:
        # Check "Role Offered:" (Type B template)
        m_offered = re.search(r'Role\s+Offered\s*:\s*([^\n]+)', text, re.I)
        if not m_offered or is_blank_or_label(m_offered.group(1)):
            m_offered_next = re.search(r'Role\s+Offered\s*:?\s*\n\s*([^\n]+)', text, re.I)
            if m_offered_next and not is_blank_or_label(m_offered_next.group(1)):
                r_title = m_offered_next.group(1).strip()
            else:
                r_title = None
        else:
            r_title = m_offered.group(1).strip()

        # Check "Job title: Engineer Trainee"
        if not r_title:
            m_jt = re.search(r'(?:Job\s+title|Designation|Position(?:\s+Title)?)\s*:\s*([^\n]+)', text, re.I)
            if m_jt and not is_blank_or_label(m_jt.group(1)):
                r_title = m_jt.group(1).strip()

        # Check "Job Description: Systems Reliability Engineer (SRE) Role – Intern"
        if not r_title:
            m_jd_title = re.search(r'Job\s+Description\s*:\s*([^\n]+)', text, re.I)
            if m_jd_title and not is_blank_or_label(m_jd_title.group(1)):
                candidate = m_jd_title.group(1).strip()
                if len(candidate) < 70 and not candidate.endswith('.'):
                    r_title = candidate

        # Check CTC lines with embedded role: "● Graduate Engineer Trainee (GET): 5 LPA" or "● Graduate Engineer / Core Role: 5 LPA"
        if not r_title:
            m_ctc_role = re.search(r'CTC\s*:\s*\n?\s*[●•\-–—\*]?\s*([A-Za-z0-9\s\/\(\)\-]+?(?:Trainee|Engineer|Role|Intern|Analyst|Specialist|GET|AUT|Developer)[A-Za-z0-9\s\/\(\)\-]*)\s*:\s*(\d+[^\n]*)', text, re.I)
            if m_ctc_role:
                r_title = m_ctc_role.group(1).strip()

        if not r_title:
            r_title = "Technical Role"

        role_headers.append((0, "Single Role", r_title))

    # Parse each role
    records = []
    is_multi = len(role_headers) > 1 and role_headers[0][1] != "Single Role"

    if is_multi:
        for idx, (line_idx, full_l, r_name) in enumerate(role_headers):
            start_i = line_idx
            end_i = role_headers[idx + 1][0] if idx + 1 < len(role_headers) else len(lines)
            role_slice = "\n".join(lines[start_i:end_i])

            rec = parse_single_role_record(
                company_name=company_name,
                role_name=r_name,
                role_index=idx + 1,
                overview=overview,
                role_slice_text=role_slice,
                full_company_text=text,
                page_start=page_start,
                page_end=page_end,
                is_multi_role=True
            )
            records.append(rec)
    else:
        r_name = role_headers[0][2]
        rec = parse_single_role_record(
            company_name=company_name,
            role_name=r_name,
            role_index=1,
            overview=overview,
            role_slice_text=text,
            full_company_text=text,
            page_start=page_start,
            page_end=page_end,
            is_multi_role=False
        )
        records.append(rec)

    return records


def parse_single_role_record(company_name, role_name, role_index, overview, role_slice_text, full_company_text, page_start, page_end, is_multi_role):
    primary = role_slice_text
    
    # 1. CTC & Stipend
    ctc = extract_single_line_field(primary, r'(?:CTC|Compensation|Package|Remuneration)\s*:')
    if not ctc and not is_multi_role:
        ctc = extract_single_line_field(full_company_text, r'(?:CTC|Compensation|Package|Remuneration)\s*:')
    elif not ctc and is_multi_role:
        m_shared_ctc = re.search(r'(?:\n|^)\s*CTC\s*:\s*([^\n]+)', full_company_text, re.I)
        if m_shared_ctc and not is_blank_or_label(m_shared_ctc.group(1)):
            ctc = m_shared_ctc.group(1).strip()

    stipend = extract_single_line_field(primary, r'(?:\n|^)\s*Stipend\s*:')
    if not stipend and not is_multi_role:
        stipend = extract_single_line_field(full_company_text, r'(?:\n|^)\s*Stipend\s*:')
    elif not stipend and is_multi_role:
        m_shared_stipend = re.search(r'(?:\n|^)\s*Stipend\s*:\s*([^\n]+)', full_company_text, re.I)
        if m_shared_stipend and not is_blank_or_label(m_shared_stipend.group(1)):
            stipend = m_shared_stipend.group(1).strip()

    # 2. Location
    location = extract_single_line_field(primary, r'(?:Job|Work)\s+Location\s*:?|Location\s*:')
    if not location and not is_multi_role:
        location = extract_single_line_field(full_company_text, r'(?:Job|Work)\s+Location\s*:?|Location\s*:')
    elif not location and is_multi_role:
        m_shared_loc = re.search(r'(?:Job|Work)\s+Location\s*:\s*([^\n]+)', full_company_text, re.I)
        if m_shared_loc and not is_blank_or_label(m_shared_loc.group(1)):
            location = m_shared_loc.group(1).strip()

    # 3. Eligibility
    eligibility = extract_field_block(primary, r'(?:Eligibility(?:\s+Criteria)?|Academic\s+Requirements?)\s*:?')
    if not eligibility and not is_multi_role:
        eligibility = extract_field_block(full_company_text, r'(?:Eligibility(?:\s+Criteria)?|Academic\s+Requirements?)\s*:?')
    elif not eligibility and is_multi_role:
        eligibility = extract_field_block(full_company_text, r'(?:Eligibility(?:\s+Criteria)?|Academic\s+Requirements?)\s*:?')

    # 4. Job Description & Responsibilities
    job_description = extract_field_block(primary, r'(?:Job\s+Description(?:\s*\/\s*Responsibilities)?|Roles?\s+(?:&|and)\s+Responsibilities|Key\s+Responsibilities|Responsibilities|What\s+You’ll\s+Do)\s*:?')
    if not job_description and "Job Description:" in primary:
        m_jd_inline = re.search(r'Job\s+Description\s*:\s*[^\n]+\n(.*?)(?=' + SECTION_HEADERS_REGEX + r'|\Z)', primary, re.S | re.I)
        if m_jd_inline:
            cand = m_jd_inline.group(1).strip()
            if not is_blank_or_label(cand):
                job_description = cand

    # 5. Competencies / Required Skills
    competencies = extract_field_block(primary, r'(?:Desired\s+Competencies|Competencies|Requirements\s*\/\s*Skills|Skills\s+(?:and|&)\s+Qualification|Requirements\s*:|Skills\s+Required|Technical\s+Skills)\s*:?')
    if not competencies and not is_multi_role:
        competencies = extract_field_block(full_company_text, r'(?:Desired\s+Competencies|Competencies|Requirements\s*\/\s*Skills|Skills\s+(?:and|&)\s+Qualification|Requirements\s*:|Skills\s+Required|Technical\s+Skills)\s*:?')

    # 6. Selection Process / Rounds
    selection_process = extract_field_block(primary, r'(?:Selection\s+Process(?:\s*\(Online\))?|Selection\s+Rounds?|Interview\s+Process|Hiring\s+Process)\s*:?')
    if not selection_process and not is_multi_role:
        selection_process = extract_field_block(full_company_text, r'(?:Selection\s+Process(?:\s*\(Online\))?|Selection\s+Rounds?|Interview\s+Process|Hiring\s+Process)\s*:?')
    elif not selection_process and is_multi_role:
        selection_process = extract_field_block(full_company_text, r'(?:Selection\s+Process(?:\s*\(Online\))?|Selection\s+Rounds?|Interview\s+Process|Hiring\s+Process)\s*:?')

    # Generate slugs
    c_id_slug = re.sub(r'[^a-z0-9]+', '_', company_name.lower()).strip('_')
    r_id_slug = re.sub(r'[^a-z0-9]+', '_', role_name.lower()).strip('_')
    record_id = f"{c_id_slug}_{r_id_slug}" if r_id_slug else c_id_slug

    return {
        "record_id": record_id,
        "company_id": c_id_slug,
        "company_name": company_name,
        "role_name": role_name,
        "role_index": role_index,
        "section_type": "role_profile" if role_index > 1 else "company_role_profile",
        "company_overview": overview,
        "job_description": job_description,
        "competencies": competencies,
        "ctc": ctc,
        "stipend": stipend,
        "location": location,
        "eligibility": eligibility,
        "selection_rounds": selection_process,
        "page_start": page_start,
        "page_end": page_end,
        "extraction_status": "SUCCESS",
        "confidence_flags": {
            "has_ctc": ctc is not None,
            "has_eligibility": eligibility is not None,
            "has_competencies": competencies is not None,
            "has_selection_rounds": selection_process is not None,
            "has_job_description": job_description is not None,
            "requires_manual_review": False
        },
        "extracted_raw_text": role_slice_text if len(role_slice_text) > 200 else full_company_text
    }


def run_prototype():
    doc = fitz.open(PDF_PATH)
    
    sample_targets = [
        {
            "company_name": "Nutanix",
            "page_start": 3,
            "page_end": 4,
            "boundary_start_pattern": r"Nutanix\s*\n\s*Nutanix is a global leader",
            "boundary_end_pattern": r"No live backlogs\.",
        },
        {
            "company_name": "Cognizant",
            "page_start": 5,
            "page_end": 7,
            "boundary_start_pattern": r"One of the top professional services firms",
            "boundary_end_pattern": r"Opportunities are open to Indian nationals[^\n]*",
        },
        {
            "company_name": "Vconstruct",
            "page_start": 23,
            "page_end": 25,
            "boundary_start_pattern": r"Vconstruct\s*\n\s*Building Better",
            "boundary_end_pattern": r"Round 4: HR & Result",
        },
        {
            "company_name": "Zepto",
            "page_start": 152,
            "page_end": 155,
            "boundary_start_pattern": r"Zepto\s*\n\s*About the Company:",
            "boundary_end_pattern": r"●\s*MBA",
        },
        {
            "company_name": "Delaplex",
            "page_start": 122,
            "page_end": 123,
            "boundary_start_pattern": r"Company Name:\s*\n\s*Delaplex",
            "boundary_end_pattern": r"Selection Process:\s*(?=\n\s*Company Name:)",
        },
        {
            "company_name": "Tata Advanced Systems Limited",
            "page_start": 159,
            "page_end": 160,
            "boundary_start_pattern": r"Tata Advanced Systems Limited\s*\n\s*About the Company:",
            "boundary_end_pattern": r"No active backlogs",
        },
        {
            "company_name": "Avaada Group",
            "page_start": 320,
            "page_end": 322,
            "boundary_start_pattern": r"Avaada Group\s*\n\s*About the Company:",
            "boundary_end_pattern": r"Willingness to work at project sites",
        }
    ]

    all_records = []
    for target in sample_targets:
        c_name = target["company_name"]
        p_start = target["page_start"]
        p_end = target["page_end"]
        
        pages_text = [doc[p - 1].get_text() for p in range(p_start, p_end + 1)]
        raw_combined = "\n".join(pages_text)
        cleaned = clean_text(raw_combined)

        # Slice bounded section
        bounded = cleaned
        if target.get("boundary_start_pattern"):
            m_s = re.search(target["boundary_start_pattern"], cleaned, re.I)
            if m_s:
                bounded = cleaned[m_s.start():]
        if target.get("boundary_end_pattern"):
            m_e = re.search(target["boundary_end_pattern"], bounded, re.I)
            if m_e:
                bounded = bounded[:m_e.end()]

        records = parse_company_profile(c_name, bounded, p_start, p_end)
        all_records.extend(records)

    out_file = r"e:\Major-Project\data\extracted_prototype_sample.json"
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(all_records, f, indent=2, ensure_ascii=False)

    print(f"Extraction Prototype v2 Complete: Successfully extracted {len(all_records)} role records.")
    print(f"Saved to: {out_file}\n")
    
    # Print summary
    for r in all_records:
        print(f"-> {r['company_name']} | Role: {r['role_name']} (Role {r['role_index']})")
        print(f"   CTC: {r['ctc']} | Stipend: {r['stipend']} | Location: {r['location']}")
        print(f"   Flags: CTC={r['confidence_flags']['has_ctc']}, Elig={r['confidence_flags']['has_eligibility']}, Skills={r['confidence_flags']['has_competencies']}, Rounds={r['confidence_flags']['has_selection_rounds']}, JD={r['confidence_flags']['has_job_description']}\n")

if __name__ == "__main__":
    run_prototype()
