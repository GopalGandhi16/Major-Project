import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import json

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def analyze_fonts_and_starts():
    doc = fitz.open(PDF_PATH)
    
    # Let's inspect pages 1 to 20 for font sizes, spans, and images
    for p_no in range(1, 16):
        page = doc[p_no - 1]
        text_page = page.get_text("dict")
        images = page.get_images()
        
        print(f"\n--- PAGE {p_no} (Images: {len(images)}) ---")
        for b in text_page["blocks"]:
            if "lines" in b:
                for line in b["lines"]:
                    for span in line["spans"]:
                        font_size = span["size"]
                        flags = span["flags"] # 2#bold = 2, 4#italic = 4
                        text = span["text"].strip()
                        # print large or bold text or headers
                        if font_size >= 12 or (flags & 2 and font_size >= 10):
                            if len(text) > 2:
                                print(f"  [Size {font_size:.1f}, bold={bool(flags & 2)}, y={span['bbox'][1]:.1f}] {repr(text)}")

if __name__ == "__main__":
    analyze_fonts_and_starts()
