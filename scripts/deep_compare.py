import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import re
import difflib

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def deep_compare_halves():
    doc = fitz.open(PDF_PATH)
    total_pages = len(doc)
    print(f"Total Pages in PDF: {total_pages}")

    # Let's extract full text of Part 1 (Pages 1 to 160) and Part 2 (Pages 161 to 323)
    part1_pages = list(range(1, 161)) # 1..160
    part2_pages = list(range(161, 324)) # 161..323

    print(f"Part 1 page count: {len(part1_pages)}")
    print(f"Part 2 page count: {len(part2_pages)}")

    part1_full_text = "\n".join([doc[p - 1].get_text() for p in part1_pages])
    part2_full_text = "\n".join([doc[p - 1].get_text() for p in part2_pages])

    print(f"Part 1 total characters: {len(part1_full_text)}")
    print(f"Part 2 total characters: {len(part2_full_text)}")

    # Check overall text similarity ratio
    matcher = difflib.SequenceMatcher(None, part1_full_text, part2_full_text)
    print(f"Overall text similarity between Part 1 and Part 2: {matcher.quick_ratio():.4f}")

    # Let's trace page by page alignment between Part 1 and Part 2
    # Notice: on page 1: Nutanix, page 2: table of contents, page 3: Nutanix start
    # On page 161: 'Copy of Tab 1', page 162: Nutanix start directly!
    # So page 3 in Part 1 corresponds to page 162 in Part 2! (difference of 159 pages!)
    print("\nChecking alignment: Part 1 (page p) vs Part 2 (page p + 159):")
    exact_matches = 0
    close_matches = 0
    mismatches = []

    for p in range(3, 161):
        p2 = p + 159
        if p2 <= total_pages:
            t1 = doc[p - 1].get_text().strip()
            t2 = doc[p2 - 1].get_text().strip()
            # If p == 3, t1 has table of contents at top, whereas t2 starts with Nutanix
            ratio = difflib.SequenceMatcher(None, t1, t2).ratio()
            if ratio > 0.95:
                exact_matches += 1
            elif ratio > 0.60:
                close_matches += 1
            else:
                mismatches.append((p, p2, ratio, len(t1), len(t2)))

    print(f"Exact matches (>95%): {exact_matches}")
    print(f"Close matches (60-95%): {close_matches}")
    print(f"Mismatches (<60%): {len(mismatches)}")
    for m in mismatches[:10]:
        print(f"  P{m[0]} vs P{m[1]}: ratio={m[2]:.3f}, len1={m[3]}, len2={m[4]}")

if __name__ == "__main__":
    deep_compare_halves()
