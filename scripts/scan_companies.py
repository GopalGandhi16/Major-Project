import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import re

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def analyze_all_pages():
    doc = fitz.open(PDF_PATH)
    total_pages = len(doc)
    print(f"Total pages: {total_pages}")

    # Search for all company-like headers across all pages
    # Let's inspect images on each page
    pages_with_images = []
    for i in range(total_pages):
        page = doc[i]
        imgs = page.get_images()
        text = page.get_text()
        first_lines = [l.strip() for l in text.split('\n') if l.strip()][:5]
        if imgs:
            pages_with_images.append((i + 1, len(imgs), first_lines))

    print(f"\nTotal pages with embedded images (logos): {len(pages_with_images)}")
    print("Sample pages with images:")
    for p, count, lines in pages_with_images[:25]:
        print(f"  Page {p} ({count} imgs): {lines[:2]}")

    print("\nSample pages with images around the middle and end:")
    for p, count, lines in pages_with_images:
        if p >= 155 and p <= 175:
            print(f"  Page {p} ({count} imgs): {lines[:2]}")
        elif p >= 315:
            print(f"  Page {p} ({count} imgs): {lines[:2]}")

if __name__ == "__main__":
    analyze_all_pages()
