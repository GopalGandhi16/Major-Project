import json

with open('data/extracted_all_companies.json', encoding='utf-8') as f:
    records = json.load(f)

for r in records:
    if any(k in r['company_name'] for k in ['Infosys', 'Larsen', 'JTP']):
        print(f"{r['company_name']} -> Role: {repr(r['role_name'])}, CTC: {repr(r['ctc'])}, Pages: {r['page_start']}-{r['page_end']}")
