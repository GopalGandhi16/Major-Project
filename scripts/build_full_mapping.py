import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import re
import json

doc = fitz.open(r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf")

with open('scripts/audit_part1.py', encoding='utf-8') as f:
    text = f.read()

match = re.search(r'companies_part1 = \[(.*?)\]\n\n', text, re.S)
companies_p1 = eval('[' + match.group(1) + ']')

# We know the shift rules between Part 1 and Part 2:
# 1. For items 0 to 42 (from Nutanix up to Chegg, p3 to p74 in P1):
#    Offset is +159 (Nutanix is p3 in P1, p162 in P2; Chegg is p74 in P1, p233 in P2).
# 2. Around Chegg/JTP/Darwinbox/TIAA/Quantiphi:
#    In P1, Chegg is p74-75, JTP is p75, Darwinbox is p75-76, TIAA is p76, Quantiphi is p76-77, Web Dev is p77-78, Platform Eng is p78-79.
#    In P2:
#    Chegg is p233-234 (+159)
#    JTP is p235-236 (+160)
#    Darwinbox is p237 (+162)
#    TIAA is p238-239 (+162)
#    Quantiphi is p239-240 (+163)
#    Web Developer is p241 (+164)
#    Platform Engineer is p241-242 (+163)
# 3. From Demand Farm onwards (P1 p79 to P2 p242):
#    Offset is consistently +163 all the way to TASL (P1 p159-160 -> P2 p322-323).

def get_p2_pages(c_name, p1_start, p1_end):
    # Determine offset
    if p1_end <= 74:
        return (p1_start + 159, p1_end + 159)
    elif "Chegg" in c_name:
        return (233, 234)
    elif "JTP" in c_name:
        return (235, 236)
    elif "Darwinbox" in c_name:
        return (237, 237)
    elif "TIAA" in c_name:
        return (238, 239)
    elif "Quantiphi" in c_name:
        return (239, 240)
    elif "Web Developer" in c_name:
        return (241, 241)
    elif "Platform Engineer" in c_name:
        return (241, 242)
    else:
        # p1_start >= 79
        return (p1_start + 163, p1_end + 163)

full_directory = []
for idx, (name, p1_s, p1_e) in enumerate(companies_p1):
    p2_s, p2_e = get_p2_pages(name, p1_s, p1_e)
    # Check text content in P1 and P2
    p1_txt = "\n".join([doc[p - 1].get_text() for p in range(p1_s, p1_e + 1)])
    p2_txt = "\n".join([doc[p - 1].get_text() for p in range(p2_s, p2_e + 1)])
    
    full_directory.append({
        "index": idx + 1,
        "company_name": name,
        "part1_page_start": p1_s,
        "part1_page_end": p1_e,
        "part2_page_start": p2_s,
        "part2_page_end": p2_e,
        "p1_char_len": len(p1_txt),
        "p2_char_len": len(p2_txt)
    })

print(f"Mapped {len(full_directory)} companies across Part 1 and Part 2.")
print(f"First company: {full_directory[0]['company_name']} -> P1: {full_directory[0]['part1_page_start']}-{full_directory[0]['part1_page_end']}, P2: {full_directory[0]['part2_page_start']}-{full_directory[0]['part2_page_end']}")
print(f"Last company: {full_directory[-1]['company_name']} -> P1: {full_directory[-1]['part1_page_start']}-{full_directory[-1]['part1_page_end']}, P2: {full_directory[-1]['part2_page_start']}-{full_directory[-1]['part2_page_end']}")

# Check if Part 2 has any uncovered pages
p2_covered = set()
for d in full_directory:
    for p in range(d["part2_page_start"], d["part2_page_end"] + 1):
        p2_covered.add(p)

all_p2 = set(range(162, 324))
p2_uncovered = all_p2 - p2_covered
print(f"Part 2 covered pages: {len(p2_covered)} / {len(all_p2)}")
print(f"Part 2 uncovered pages: {sorted(list(p2_uncovered))}")
