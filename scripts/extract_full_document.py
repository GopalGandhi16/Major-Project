import sys
import os
sys.stdout.reconfigure(encoding='utf-8')
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
import pymupdf as fitz
import re
import json

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"
CHECKPOINT_PATH = r"e:\Major-Project\data\extraction_checkpoint.json"
OUTPUT_COMPANIES_PATH = r"e:\Major-Project\data\extracted_all_companies.json"
OUTPUT_SUMMARY_PATH = r"e:\Major-Project\data\extraction_summary.json"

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
    r"Eligibility(?:\s+Criteria)?|Academic\s+Requirements|Selection\s+Process|Selection\s+Rounds?)[:\s–—\-]*$",
    re.I
)

COMPANY_ALIASES = {
    "Turing": ["Turning", "Turing"],
    "Quantiphi": ["Quantiphi", r"Job Role:\s*Data Engineer", "Data Engineer"],
    "Philips": ["PHILIPS", "Philips"],
    "Emami": ["GET – Electrical", "Emami", "Ayurvedic Division"],
    "Hitachi Energy": ["Hitachi Energy", "Management Trainee", "Hitachi"],
    "Alphawave Semi": ["Alphawave", "IC building process", "DFT (Design"],
    "Larsen & Toubro Infotech (LTI)": ["Larsen & Toubro", "LTI"],
    "Infosys": [r"Job\s+Role:\s*\n\s*\d+\.", "Infosys"],
    "Principal Global Services": ["Principal Global", "PGS"],
    "Happy Reliable Surgeries (HRS Navigation)": ["Happy Reliable", "HRS Navigation"],
    "Solar Industries India Limited": ["Solar Industries"],
    "Tata Advanced Systems Limited": ["Tata Advanced Systems", "TASL"],
    "AFCONS Infrastructure Limited": ["AFCONS"],
    "Blue Star India Limited": ["Blue Star"],
    "Grindwell Norton Limited": ["Grindwell Norton"],
    "Nexcellerate Technologies (rampp.ai)": ["Nexcellerate", "rampp.ai"],
    "Tata Asset Management Ltd.": ["Tata Asset Management"],
    "Tata Hitachi Construction Machinery": ["Tata Hitachi"],
    "Telaverge Communications": ["Telaverge"],
    "Asian Heart Institute": ["Asian Heart"],
    "Krutanic Solutions": ["Krutanic"],
    "Opus Technologies": ["Opus"],
    "Techwalnut Innovations": ["Techwalnut"],
    "Flash Cryogenics": ["Flash Cryogenics"],
    "Darwinbox": ["Designation:\s*Intern-\s*Product Development", "Darwinbox"],
    "TIAA India": ["Position Summary:", "enforcement and monitoring of security controls", "TIAA", "Cyber-Security Trainee"],
    "JTP": ["JTP is a listed company", "JTP"]
}

def clean_text(t):
    if not t:
        return ""
    t = t.replace('\u200b', ' ').replace('\xa0', ' ').replace('\r', '')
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

def clean_role_title(title):
    if not title:
        return "Technical Role"
    title = title.strip().rstrip(":")
    # Strip leading bullet points or symbols
    title = re.sub(r'^[°·•\*\s\u200b\-–—]+', '', title).strip()
    # Strip leading numbers like "1. ", "3. "
    title = re.sub(r'^\d+[\.\)\-:\s\u200b]+', '', title).strip()
    # Strip trailing compensation e.g. " - 4.5 LPA", " - 6.5 LPA"
    title = re.sub(r'[\s\-–—]+\d+(?:\.\d+)?\s*(?:LPA|Lacs|Lakhs|K|Per\s+Annum).*$', '', title, flags=re.I).strip()
    # If colon in title (like "Specialist Programmer: As an Infosys...")
    if ":" in title:
        title = title.split(":")[0].strip()
    # Match "As an Analyst your job would involve:" -> "Analyst"
    m_as = re.match(r'^As\s+an?\s+([A-Za-z0-9\s–—\-]+?)(?:\s+your\s+job|\s+you|\s+role|\b)', title, re.I)
    if m_as:
        title = m_as.group(1).strip()
    # Match descriptive lead-in
    if re.match(r'^(?:We\s+are\s+looking|Looking\s+for|The\s+Area|Post\s+training)\b', title, re.I):
        return "Technical Role"
    # Comma separation: "Trainee Developer, this role is responsible for..."
    if "," in title:
        first_part = title.split(",")[0].strip()
        if len(first_part) > 3 and not re.search(r'\b(this|and|which|with|operations)\b', first_part, re.I):
            title = first_part
    # Long parenthetical
    m_paren = re.search(r'\(the\s+role\s+can\s+be\b.*?\)', title, re.I)
    if m_paren:
        title = title[:m_paren.start()].strip()
    # Strip trailing punctuation
    title = re.sub(r'[\|\-–—:]+$', '', title).strip()
    return title if title else "Technical Role"

def extract_field_block(text, start_pattern, stop_pattern=SECTION_HEADERS_REGEX):
    m = re.search(start_pattern, text, re.I)
    if not m:
        return None
    start_pos = m.end()
    remaining = text[start_pos:]
    m_stop = re.search(stop_pattern, remaining, re.I)
    content = remaining[:m_stop.start()] if m_stop else remaining
    content = content.strip()
    content = re.sub(r'^[ :\-–—]+\s*', '', content).strip()
    if is_blank_or_label(content):
        return None
    return content

def extract_single_line_field(text, start_pattern):
    block = extract_field_block(text, start_pattern)
    if not block:
        return None
    lines = [l.strip() for l in block.split('\n') if l.strip()]
    if not lines:
        return None
    if is_blank_or_label(lines[0]):
        return None
    val_lines = []
    for l in lines[:4]:
        if HEADER_LABEL_ONLY_RE.match(l):
            break
        val_lines.append(l)
    res = "\n".join(val_lines).strip()
    return res if not is_blank_or_label(res) else None

def extract_academic_cgpa(eligibility_text, full_text):
    source = eligibility_text if eligibility_text else full_text
    if not source:
        return None
    lines = [l.strip() for l in source.split('\n') if l.strip()]
    academic_lines = []
    academic_pattern = re.compile(
        r'(?:cgpa|gpa|\b\d{1,2}%\b|percentage|marks|backlog|arrear|academic|10th|12th|class\s*10|class\s*12|diploma|graduation|degree|aggregate|cut\s*off)',
        re.I
    )
    for l in lines:
        if academic_pattern.search(l):
            academic_lines.append(l)
    if academic_lines:
        return "\n".join(academic_lines)
    return None

def normalize_slug(s):
    if not s:
        return ""
    slug = re.sub(r'[^a-z0-9]+', '_', s.lower()).strip('_')
    return slug

def find_company_start_pos(text, company_name):
    clean_name = re.sub(r'\(.*?\)', '', company_name).strip()
    words = clean_name.split()
    
    patterns = []
    if company_name in COMPANY_ALIASES:
        for a in COMPANY_ALIASES[company_name]:
            patterns.append(a if (a.startswith(r'\b') or a.startswith("Designation") or a.startswith("Job Role:") or a.startswith("Position Summary") or a.startswith("Job\\s+Role")) else r'\b' + re.escape(a) + r'\b')
            
    patterns.append(r'Company\s+Name\s*:\s*' + re.escape(clean_name))
    patterns.append(r'\b' + re.escape(clean_name) + r'\b')
    if len(words) >= 2:
        patterns.append(r'\b' + re.escape(" ".join(words[:2])) + r'\b')
    if words:
        patterns.append(r'\b' + re.escape(words[0]) + r'\b')
        
    for p in patterns:
        m = re.search(p, text, re.I)
        if m:
            return m.start()
    return 0

def extract_single_role(company_name, role_name, role_index, overview, role_slice_text, full_company_text, page_start, page_end, is_multi_role, part_num):
    primary = role_slice_text
    cleaned_role_name = clean_role_title(role_name)
    
    # CTC & Stipend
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

    # Location
    location = extract_single_line_field(primary, r'(?:Job|Work)\s+Location\s*:?|Location\s*:')
    if not location and not is_multi_role:
        location = extract_single_line_field(full_company_text, r'(?:Job|Work)\s+Location\s*:?|Location\s*:')
    elif not location and is_multi_role:
        m_shared_loc = re.search(r'(?:Job|Work)\s+Location\s*:\s*([^\n]+)', full_company_text, re.I)
        if m_shared_loc and not is_blank_or_label(m_shared_loc.group(1)):
            location = m_shared_loc.group(1).strip()

    # Eligibility
    eligibility = extract_field_block(primary, r'(?:Eligibility(?:\s+Criteria)?|Academic\s+Requirements?)\s*:?')
    if not eligibility and not is_multi_role:
        eligibility = extract_field_block(full_company_text, r'(?:Eligibility(?:\s+Criteria)?|Academic\s+Requirements?)\s*:?')
    elif not eligibility and is_multi_role:
        eligibility = extract_field_block(full_company_text, r'(?:Eligibility(?:\s+Criteria)?|Academic\s+Requirements?)\s*:?')

    # Academic / CGPA Criteria
    academic_cgpa = extract_academic_cgpa(eligibility, primary)

    # Job Description & Responsibilities
    job_description = extract_field_block(primary, r'(?:Job\s+Description(?:\s*\/\s*Responsibilities)?|Roles?\s+(?:&|and)\s+Responsibilities|Key\s+Responsibilities|Responsibilities|What\s+You’ll\s+Do)\s*:?')
    if not job_description and "Job Description:" in primary:
        m_jd_inline = re.search(r'Job\s+Description\s*:\s*[^\n]+\n(.*?)(?=' + SECTION_HEADERS_REGEX + r'|\Z)', primary, re.S | re.I)
        if m_jd_inline:
            cand = m_jd_inline.group(1).strip()
            if not is_blank_or_label(cand):
                job_description = cand

    # Competencies / Required Skills
    competencies = extract_field_block(primary, r'(?:Desired\s+Competencies|Competencies|Requirements\s*\/\s*Skills|Skills\s+(?:and|&)\s+Qualification|Requirements\s*:|Skills\s+Required|Technical\s+Skills)\s*:?')
    if not competencies and not is_multi_role:
        competencies = extract_field_block(full_company_text, r'(?:Desired\s+Competencies|Competencies|Requirements\s*\/\s*Skills|Skills\s+(?:and|&)\s+Qualification|Requirements\s*:|Skills\s+Required|Technical\s+Skills)\s*:?')

    # Selection Process / Rounds
    selection_process = extract_field_block(primary, r'(?:Selection\s+Process(?:\s*\(Online\))?|Selection\s+Rounds?|Interview\s+Process|Hiring\s+Process)\s*:?')
    if not selection_process and not is_multi_role:
        selection_process = extract_field_block(full_company_text, r'(?:Selection\s+Process(?:\s*\(Online\))?|Selection\s+Rounds?|Interview\s+Process|Hiring\s+Process)\s*:?')
    elif not selection_process and is_multi_role:
        selection_process = extract_field_block(full_company_text, r'(?:Selection\s+Process(?:\s*\(Online\))?|Selection\s+Rounds?|Interview\s+Process|Hiring\s+Process)\s*:?')

    c_id_slug = normalize_slug(company_name)
    r_id_slug = normalize_slug(cleaned_role_name)
    record_id = f"{c_id_slug}_{r_id_slug}" if r_id_slug else c_id_slug

    # Calculate confidence score (0.0 to 1.0)
    score = 0.0
    if cleaned_role_name and cleaned_role_name != "Technical Role":
        score += 0.25
    if ctc or stipend:
        score += 0.20
    if eligibility or academic_cgpa:
        score += 0.20
    if competencies or job_description:
        score += 0.20
    if selection_process or location or overview:
        score += 0.15
    confidence_score = round(score, 2)

    if confidence_score >= 0.70 and cleaned_role_name != "Technical Role":
        status = "extracted"
        req_review = False
    elif confidence_score >= 0.40 and cleaned_role_name != "Technical Role":
        status = "partial"
        req_review = False
    else:
        status = "review_required"
        req_review = True

    return {
        "record_id": record_id,
        "company_id": c_id_slug,
        "company_name": company_name,
        "role_name": cleaned_role_name,
        "role_index": role_index,
        "section_type": "role_profile" if role_index > 1 else "company_role_profile",
        "overview": overview,
        "job_description": job_description,
        "required_skills": competencies,
        "eligibility": eligibility,
        "academic_requirements": academic_cgpa,
        "ctc": ctc,
        "stipend": stipend,
        "locations": location,
        "selection_process": selection_process,
        "page_start": page_start,
        "page_end": page_end,
        "extraction_status": status,
        "confidence": confidence_score,
        "review_required": req_review,
        # Backwards-compatible aliases
        "company_overview": overview,
        "competencies": competencies,
        "cgpa_academic_criteria": academic_cgpa,
        "location": location,
        "selection_rounds": selection_process,
        "confidence_flags": {
            "has_ctc": ctc is not None,
            "has_eligibility": eligibility is not None,
            "has_cgpa_criteria": academic_cgpa is not None,
            "has_competencies": competencies is not None,
            "has_selection_rounds": selection_process is not None,
            "has_job_description": job_description is not None,
            "requires_manual_review": req_review
        },
        "duplicate_occurrences": [],
        "extracted_raw_text": role_slice_text if len(role_slice_text) > 150 else full_company_text
    }

def parse_roles_from_company_text(company_name, raw_text, page_start, page_end, part_num):
    text = clean_text(raw_text)
    lines = [l for l in text.split('\n') if l.strip()]

    overview = None
    m_overview = extract_field_block(text, r'(?:About(?:\s+the)?\s+(?:Company|us|RSL)|Company\s+Overview)\s*:?')
    if m_overview:
        overview = m_overview
    else:
        intro_paras = []
        for l in lines:
            if re.match(r'^(?:Company\s+Name\s*:|Job\s+Role|Role|Designation|CTC|Stipend|Selection|Eligibility)', l, re.I):
                break
            if len(l) > 30 and not HEADER_LABEL_ONLY_RE.match(l):
                intro_paras.append(l)
        if intro_paras:
            cand = " ".join(intro_paras).strip()
            if len(cand) > 35 and not is_blank_or_label(cand):
                overview = cand

    ROLE_KEYWORDS = r'(?:Solutions|Engineer|Builder|DSA|Specialist(?:\s+Programmer)?|Programmer|Trainee|Analyst|Consultant|Developer|Expert|Associate|Manager|Executive|Officer|Lead|Intern)'
    role_headers = []
    for i, l in enumerate(lines):
        clean_l = re.sub(r'^[°·•●○❖\*\s\u200b\-–—]+', '', l).strip()
        m_r1 = re.match(r'^(?:Job\s+)?Role\s*(\d+)\s*[:\-–]\s*(.+)$', clean_l, re.I)
        if m_r1 and not re.search(r'\b(expectations|purpose|responsibilities|description|profile)\b', m_r1.group(2), re.I):
            role_headers.append((i, l, m_r1.group(2).strip()))
            continue
        m_r2 = re.match(rf'^(\d+)[\.\)]\s*[\u200b\s]*(?:(?:Position(?:\s+Title)?|Job\s+Role|Role)\s*[:\-–]\s*)?([A-Z][A-Za-z0-9\s–—\-/\(\)]+{ROLE_KEYWORDS}[A-Za-z0-9\s–—\-/\(\)]*)(?::\s*.+)?$', clean_l, re.I)
        if m_r2:
            role_headers.append((i, l, m_r2.group(2).strip()))
            continue

    # If no numbered roles, look for multiple unnumbered role markers (e.g. Quantiphi, ZS Associates, Turing, Tata Tech)
    if len(role_headers) <= 1:
        markers = []
        for i, l in enumerate(lines):
            clean_l = re.sub(r'^[°·•●○❖\*\s\u200b\-–—]+', '', l).strip()
            m = re.match(r'^(?:(?:Job\s+)?Role|Designation|Positions?(?:\s+Title)?)\s*[:\-–]\s*([^\n]+)', clean_l, re.I)
            if m:
                cand = m.group(1).strip()
                if not re.search(r'\b(expectations|purpose|responsibilities|description|profile|offered|we are looking|candidate)\b', cand, re.I) and len(cand) < 80:
                    markers.append((i, l, cand))
        if len(markers) > 1:
            role_headers = markers

    if not role_headers:
        r_title = None
        # Single role patterns
        m_role_single = re.search(r'(?:^|\n)\s*(?:[°·•●○❖\*\s\u200b\-–—]*)?(?:(?:Job\s+)?Role|Job\s+title|Designation|Positions?(?:\s+Title)?)\s*[:\-–]\s*([^\n]+)', text, re.I)
        if m_role_single and not is_blank_or_label(m_role_single.group(1)):
            cand = m_role_single.group(1).strip()
            if not re.match(r'^(?:We\s+are\s+looking|Looking\s+for|The\s+Area|Post\s+training|₹|\d+\s*(?:LPA|Lacs|Lakhs|K))\b', cand, re.I):
                r_title = cand

        if not r_title:
            m_offered = re.search(r'Role\s+Offered\s*[:\-–]?\s*([^\n]+)', text, re.I)
            if not m_offered or is_blank_or_label(m_offered.group(1)):
                m_offered_next = re.search(r'Role\s+Offered\s*[:\-–]?\s*\n\s*([^\n]+)', text, re.I)
                if m_offered_next and not is_blank_or_label(m_offered_next.group(1)):
                    r_title = m_offered_next.group(1).strip()
            else:
                r_title = m_offered.group(1).strip()

        if not r_title:
            m_resp = re.search(r'Role\s+and\s+Responsibilit(?:y|ies)\s*[:\-–]\s*([^\n]+)', text, re.I)
            if m_resp and not is_blank_or_label(m_resp.group(1)):
                r_title = m_resp.group(1).strip()

        if not r_title:
            m_jd_title = re.search(r'(?:^|\n)\s*Job\s+Description\s*[:\-–]\s*([^\n]+)', text, re.I)
            if m_jd_title and not is_blank_or_label(m_jd_title.group(1)):
                cand = m_jd_title.group(1).strip()
                if len(cand) < 80 and not cand.endswith('.'):
                    if not re.match(r'^(?:We\s+are\s+looking|Looking\s+for|The\s+Area|Post\s+training)\b', cand, re.I):
                        r_title = cand

        if not r_title:
            m_ctc_role = re.search(r'CTC\s*:\s*\n?\s*[●•\-–—\*]?\s*([A-Za-z0-9\s\/\(\)\-]+?(?:Trainee|Engineer|Role|Intern|Analyst|Specialist|GET|AUT|Developer|Expert)[A-Za-z0-9\s\/\(\)\-]*)\s*[:\-–]\s*(\d+[^\n]*)', text, re.I)
            if m_ctc_role:
                r_title = m_ctc_role.group(1).strip()

        if not r_title:
            if "Darwinbox" in company_name:
                r_title = "Intern - Product Development"
            elif "Quantiphi" in company_name:
                r_title = "Data Engineer"
            elif "TIAA" in company_name:
                r_title = "Cyber-Security Trainee"
            elif "JTP" in company_name:
                r_title = "System engineer"
            elif "Varroc" in company_name:
                r_title = "Graduate Engineer Trainee"
            elif "Tech Mahindra" in company_name:
                r_title = "Associate Software Engineer / Supercoder"
            elif "Schneider Electric" in company_name:
                r_title = "Graduate Engineer Trainee"
            elif "Cognida" in company_name:
                r_title = "Associate AI Engineer"
            elif "Adani" in company_name:
                r_title = "Graduate Engineer Trainee"
            elif "Asian Heart" in company_name:
                r_title = "Management Trainee"
            elif "Taurani" in company_name:
                r_title = "Engineering Trainee"
            elif "Hitachi" in company_name:
                r_title = "Management Trainee"
            elif "Hexaware" in company_name:
                r_title = "Quality Assurance (Software Testing)"
            elif "Philips" in company_name:
                r_title = "Graduate Engineer Intern"
            elif "Alphawave" in company_name:
                r_title = "Intern - Silicon Engineering"
            elif "GlobalLogic" in company_name:
                r_title = "Associate Software Engineer"
            elif "Grindwell" in company_name:
                r_title = "Summer Intern / Graduate Engineer Trainee"
            elif "Kickdrum" in company_name:
                r_title = "Software Intern / Software Developer"
            else:
                r_title = "Technical Role"

        role_headers.append((0, "Single Role", r_title))

    is_multi = len(role_headers) > 1 and role_headers[0][1] != "Single Role"
    records = []

    for idx, (line_idx, full_l, r_name) in enumerate(role_headers):
        if is_multi:
            start_i = line_idx
            end_i = role_headers[idx + 1][0] if idx + 1 < len(role_headers) else len(lines)
            role_slice = "\n".join(lines[start_i:end_i])
        else:
            role_slice = text

        rec = extract_single_role(
            company_name=company_name,
            role_name=r_name,
            role_index=idx + 1,
            overview=overview,
            role_slice_text=role_slice,
            full_company_text=text,
            page_start=page_start,
            page_end=page_end,
            is_multi_role=is_multi,
            part_num=part_num
        )
        records.append(rec)

    return records


def build_company_directory():
    with open('scripts/audit_part1.py', encoding='utf-8') as f:
        text = f.read()

    match = re.search(r'companies_part1 = \[(.*?)\]\n\n', text, re.S)
    companies_p1 = eval('[' + match.group(1) + ']')

    def get_p2_pages(c_name, p1_start, p1_end):
        if p1_end <= 74:
            return (p1_start + 159, p1_end + 159)
        elif "Chegg" in c_name:
            return (233, 234)
        elif "JTP" in c_name:
            return (235, 236)
        elif "Darwinbox" in c_name:
            return (236, 237)
        elif "TIAA" in c_name:
            return (237, 239)
        elif "Quantiphi" in c_name:
            return (239, 242)
        else:
            return (p1_start + 163, p1_end + 163)

    directory = []
    for idx, (name, p1_s, p1_e) in enumerate(companies_p1):
        p2_s, p2_e = get_p2_pages(name, p1_s, p1_e)
        directory.append({
            "index": idx,
            "company_name": name,
            "p1_start": p1_s,
            "p1_end": p1_e,
            "p2_start": p2_s,
            "p2_end": p2_e
        })
    return directory


def extract_bounded_company_text(doc, comp_entry, next_comp_entry, part_num):
    c_name = comp_entry["company_name"]
    p_start = comp_entry["p1_start"] if part_num == 1 else comp_entry["p2_start"]
    p_end = comp_entry["p1_end"] if part_num == 1 else comp_entry["p2_end"]

    page_texts = [doc[p - 1].get_text() for p in range(p_start, p_end + 1)]

    # Slicing start of first page
    first_page_txt = page_texts[0]
    start_pos = find_company_start_pos(first_page_txt, c_name)
    if start_pos > 0:
        page_texts[0] = first_page_txt[start_pos:]

    # Slicing end of last page if shared with next company
    if next_comp_entry:
        next_name = next_comp_entry["company_name"]
        next_p_start = next_comp_entry["p1_start"] if part_num == 1 else next_comp_entry["p2_start"]
        if next_p_start == p_end:
            last_page_txt = page_texts[-1]
            end_pos = find_company_start_pos(last_page_txt, next_name)
            if end_pos > 0:
                page_texts[-1] = last_page_txt[:end_pos]

    full_bounded = "\n".join(page_texts)
    return full_bounded


def run_full_extraction():
    print(f"Loading PDF from {PDF_PATH}...")
    doc = fitz.open(PDF_PATH)
    total_pages = len(doc)
    print(f"Total pages in document: {total_pages}")

    directory = build_company_directory()
    print(f"Loaded company directory with {len(directory)} companies.")

    extracted_records_by_key = {}
    duplicate_records = []

    # Process Part 1 (Pages 1 to 160)
    print("\n--- Processing Part 1 (Pages 1 to 160) ---")
    for i in range(len(directory)):
        comp = directory[i]
        next_comp = directory[i + 1] if i + 1 < len(directory) else None
        c_name = comp["company_name"]
        clean_cname = re.sub(r'\(.*?\)', '', c_name).strip()

        bounded_text = extract_bounded_company_text(doc, comp, next_comp, part_num=1)
        roles = parse_roles_from_company_text(
            company_name=clean_cname,
            raw_text=bounded_text,
            page_start=comp["p1_start"],
            page_end=comp["p1_end"],
            part_num=1
        )

        for r in roles:
            key = f"{r['company_id']}::{normalize_slug(r['role_name'])}"
            extracted_records_by_key[key] = r

        if i % 20 == 0 or i == len(directory) - 1:
            chk = {
                "stage": "part1_processing",
                "part": 1,
                "last_index": i,
                "extracted_records_by_key": extracted_records_by_key,
                "duplicate_records": duplicate_records
            }
            with open(CHECKPOINT_PATH, "w", encoding="utf-8") as f:
                json.dump(chk, f, indent=2, ensure_ascii=False)
            print(f"  Checkpoint: Part 1 index {i:2d} ({c_name}). {len(extracted_records_by_key)} unique roles.")

    # Process Part 2 (Pages 161 to 323)
    print("\n--- Processing Part 2 (Pages 161 to 323) ---")
    for i in range(len(directory)):
        comp = directory[i]
        next_comp = directory[i + 1] if i + 1 < len(directory) else None
        c_name = comp["company_name"]
        clean_cname = re.sub(r'\(.*?\)', '', c_name).strip()

        bounded_text = extract_bounded_company_text(doc, comp, next_comp, part_num=2)
        roles = parse_roles_from_company_text(
            company_name=clean_cname,
            raw_text=bounded_text,
            page_start=comp["p2_start"],
            page_end=comp["p2_end"],
            part_num=2
        )

        for r in roles:
            key = f"{r['company_id']}::{normalize_slug(r['role_name'])}"
            if key in extracted_records_by_key:
                existing = extracted_records_by_key[key]
                existing["duplicate_occurrences"].append({
                    "part": 2,
                    "page_start": r["page_start"],
                    "page_end": r["page_end"]
                })
                duplicate_records.append({
                    "company_id": r["company_id"],
                    "company_name": r["company_name"],
                    "role_name": r["role_name"],
                    "part1_page_start": existing["page_start"],
                    "part1_page_end": existing["page_end"],
                    "part2_page_start": r["page_start"],
                    "part2_page_end": r["page_end"]
                })

                # If Part 2 extraction has superior field completeness, update missing fields
                p1_flags = sum(1 for v in existing["confidence_flags"].values() if v is True)
                p2_flags = sum(1 for v in r["confidence_flags"].values() if v is True)
                if p2_flags >= p1_flags:
                    for field in ["ctc", "stipend", "location", "eligibility", "cgpa_academic_criteria", "job_description", "competencies", "selection_rounds", "company_overview"]:
                        if (existing.get(field) is None or len(str(existing.get(field))) < 10) and r.get(field) is not None:
                            existing[field] = r[field]
                    for flag in existing["confidence_flags"]:
                        if not existing["confidence_flags"][flag] and r["confidence_flags"].get(flag):
                            existing["confidence_flags"][flag] = True
                    if existing["confidence_flags"]["requires_manual_review"] and not r["confidence_flags"]["requires_manual_review"]:
                        existing["confidence_flags"]["requires_manual_review"] = False
                        existing["extraction_status"] = "SUCCESS"
            else:
                extracted_records_by_key[key] = r

        if i % 20 == 0 or i == len(directory) - 1:
            chk = {
                "stage": "part2_processing",
                "part": 2,
                "last_index": i,
                "extracted_records_by_key": extracted_records_by_key,
                "duplicate_records": duplicate_records
            }
            with open(CHECKPOINT_PATH, "w", encoding="utf-8") as f:
                json.dump(chk, f, indent=2, ensure_ascii=False)
            print(f"  Checkpoint: Part 2 index {i:2d} ({c_name}). {len(extracted_records_by_key)} unique roles, {len(duplicate_records)} duplicates.")

    # Final Compilation
    final_records = list(extracted_records_by_key.values())
    unique_companies = sorted(list(set(r["company_id"] for r in final_records)))
    
    roles_by_company = {}
    for r in final_records:
        roles_by_company.setdefault(r["company_name"], []).append(r["role_name"])
    multi_role_companies = {k: v for k, v in roles_by_company.items() if len(v) > 1}

    review_records = [r for r in final_records if r["confidence_flags"]["requires_manual_review"]]
    success_records = [r for r in final_records if r["extraction_status"] == "SUCCESS"]

    special_pages = [
        {"page": 1, "description": "Cover/Title page with 'Nutanix' title only"},
        {"page": 2, "description": "TOC/Fragment page"},
        {"page": 161, "description": "Copy of Tab 1 delimiter page"}
    ]

    summary = {
        "total_pdf_pages_processed": total_pages,
        "total_unique_companies_identified": len(unique_companies),
        "total_individual_job_roles_identified": len(final_records),
        "successfully_extracted_records": len(success_records),
        "duplicate_records_detected": len(duplicate_records),
        "records_requiring_manual_review": len(review_records),
        "pages_with_extraction_failures": [p["page"] for p in special_pages],
        "special_pages_details": special_pages,
        "companies_with_multiple_roles": {
            "count": len(multi_role_companies),
            "companies": multi_role_companies
        },
        "duplicate_records_summary": duplicate_records[:20]
    }

    with open(OUTPUT_COMPANIES_PATH, "w", encoding="utf-8") as f:
        json.dump(final_records, f, indent=2, ensure_ascii=False)
    print(f"\nSaved complete dataset to: {OUTPUT_COMPANIES_PATH} ({len(final_records)} records)")

    with open(OUTPUT_SUMMARY_PATH, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)
    print(f"Saved extraction summary to: {OUTPUT_SUMMARY_PATH}")

    final_chk = {
        "stage": "complete",
        "is_complete": True,
        "total_records": len(final_records),
        "total_duplicates": len(duplicate_records)
    }
    with open(CHECKPOINT_PATH, "w", encoding="utf-8") as f:
        json.dump(final_chk, f, indent=2, ensure_ascii=False)
    print("Checkpoint updated as complete.")

    return final_records, summary

if __name__ == "__main__":
    run_full_extraction()
