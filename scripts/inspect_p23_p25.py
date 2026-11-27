import sys
import os
sys.stdout.reconfigure(encoding='utf-8')
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
import pymupdf as fitz
import re

doc = fitz.open(r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf")

# Page 23
p23_text = doc[22].get_text()
print("=== PAGE 23 ===")
print(p23_text[:500])

# Page 25
p25_text = doc[24].get_text()
print("=== PAGE 25 ===")
print(p25_text[:500])
