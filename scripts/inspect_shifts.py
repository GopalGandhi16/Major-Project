import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def inspect_pages_74_to_80():
    doc = fitz.open(PDF_PATH)
    print("=== PART 1: Pages 74-80 ===")
    for p in range(74, 81):
        print(f"--- Page {p} ---")
        print(doc[p-1].get_text()[:400].strip())
        print("...")

    print("\n=== PART 2: Pages 233-241 ===")
    for p in range(233, 242):
        print(f"--- Page {p} ---")
        print(doc[p-1].get_text()[:400].strip())
        print("...")

if __name__ == "__main__":
    inspect_pages_74_to_80()
