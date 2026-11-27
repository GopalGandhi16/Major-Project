import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import difflib

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def check_duplication():
    doc = fitz.open(PDF_PATH)
    total_pages = len(doc)
    print(f"Total pages: {total_pages}")

    # Let's compare page pairs: e.g. page 3 vs page 162, page 4 vs page 163, page 5 vs page 164...
    match_count = 0
    checked = 0
    offset = 159 # 162 - 3 = 159

    for p1 in range(1, 161):
        p2 = p1 + offset
        if p2 <= total_pages:
            t1 = doc[p1 - 1].get_text().strip()
            t2 = doc[p2 - 1].get_text().strip()
            # Ratio of similarity
            ratio = difflib.SequenceMatcher(None, t1, t2).ratio()
            checked += 1
            if ratio > 0.8:
                match_count += 1
            if p1 in [1, 2, 3, 4, 5, 10, 20, 50, 100, 150, 158, 159, 160]:
                print(f"Page {p1} vs Page {p2}: similarity = {ratio:.3f}")
                if ratio < 0.8:
                    print(f"   P{p1} len: {len(t1)}, P{p2} len: {len(t2)}")
                    print(f"   P{p1} snippet: {repr(t1[:60])}")
                    print(f"   P{p2} snippet: {repr(t2[:60])}")

    print(f"\nOverall matching pages between Part 1 (1-160) and Part 2 (161-323): {match_count}/{checked}")

if __name__ == "__main__":
    check_duplication()
