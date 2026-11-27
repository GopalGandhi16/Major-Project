import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import re
import json

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def map_all_sections():
    doc = fitz.open(PDF_PATH)
    total_pages = len(doc)
    
    # Let's inspect every page and build a list of all company occurrences
    # Let's look for:
    # - "Nutanix", "Cognizant", "Accenture", etc.
    # - "Company Name:"
    # - Logos / Images
    
    page_records = []
    for i in range(total_pages):
        page = doc[i]
        text = page.get_text()
        images = page.get_images()
        lines = [l.strip() for l in text.split('\n') if l.strip()]
        page_records.append({
            "page": i + 1,
            "text": text,
            "lines": lines,
            "images": len(images)
        })

    # Let's find all company names mentioned in the document
    # In Part 1 (1-160) and Part 2 (161-323)
    print("Page 161 text:")
    print(repr(page_records[160]["text"]))

    print("\nPage 162 text:")
    print(repr(page_records[161]["text"][:200]))

if __name__ == "__main__":
    map_all_sections()
