import re

def extract_academic_cgpa(eligibility_text, full_text):
    if not eligibility_text and not full_text:
        return None
    source = eligibility_text if eligibility_text else full_text
    lines = [l.strip() for l in source.split('\n') if l.strip()]
    academic_lines = []
    academic_pattern = re.compile(r'(?:cgpa|gpa|\b\d{1,2}%\b|percentage|marks|backlog|arrear|academic|10th|12th|class\s*10|class\s*12|diploma|graduation|degree|aggregate|cut\s*off)', re.I)
    
    for l in lines:
        if academic_pattern.search(l):
            academic_lines.append(l)
            
    if academic_lines:
        return "\n".join(academic_lines)
    return None

test_elig = """Class 10 and Class 12- 75% or equivalent 75%
Must have a Minimum Cgpa- 7.5
No edu. Gaps allowed.
CS/IT group, ECE, EN
No live backlogs."""

print("Result:")
print(extract_academic_cgpa(test_elig, ""))
