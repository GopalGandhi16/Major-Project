import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import json

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def analyze_pdf():
    doc = fitz.open(PDF_PATH)
    total_pages = len(doc)
    print(f"Total Pages: {total_pages}")

    empty_pages = []
    short_pages = []
    page_texts = {}

    for i in range(total_pages):
        page = doc[i]
        text = page.get_text()
        char_len = len(text.strip())
        page_texts[i + 1] = text.strip()
        if char_len == 0:
            empty_pages.append(i + 1)
        elif char_len < 50:
            short_pages.append((i + 1, text.strip()))

    print(f"Empty pages (0 chars): {empty_pages}")
    print(f"Short pages (<50 chars): {len(short_pages)}")
    for p, txt in short_pages:
        print(f"  Page {p}: {repr(txt)}")

    # Check Page 1, 2, 3
    print("\n--- Page 1 text ---")
    print(page_texts[1])

    print("\n--- Page 2 text ---")
    print(page_texts[2][:800])

    print("\n--- Page 3 text ---")
    print(page_texts[3][:800])

    # Check Page 160-163 (around Tab 1 copy)
    for p in range(160, 165):
        if p <= total_pages:
            print(f"\n--- Page {p} text ---")
            print(page_texts[p][:400])

    # Check End Pages 320-323
    for p in range(max(1, total_pages - 4), total_pages + 1):
        print(f"\n--- Page {p} text ---")
        print(page_texts[p][:400])

if __name__ == "__main__":
    analyze_pdf()
