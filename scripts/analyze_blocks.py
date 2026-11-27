import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import re
import json

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def analyze_structure():
    doc = fitz.open(PDF_PATH)
    print(f"Total pages: {len(doc)}")

    # Let's inspect pages 1-10 text structure and font sizes
    for page_num in range(1, 15):
        page = doc[page_num - 1]
        blocks = page.get_text("blocks")
        images = page.get_images()
        print(f"\n================ PAGE {page_num} (Images: {len(images)}) ================")
        for b in blocks:
            # block format: (x0, y0, x1, y1, text, block_no, block_type)
            txt = b[4].strip()
            if txt:
                lines = txt.split('\n')
                print(f"  [Pos: y0={b[1]:.1f}, y1={b[3]:.1f}] Line1: {repr(lines[0])[:80]} (Total lines: {len(lines)})")

if __name__ == "__main__":
    analyze_structure()
