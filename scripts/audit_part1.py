import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import re
import json

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def analyze_all_companies():
    doc = fitz.open(PDF_PATH)
    total_pages = len(doc)
    print(f"Total Pages in PDF: {total_pages}")

    # Let's write a parser to find every distinct company profile in the document
    # We will check both Part 1 (pages 1-160) and Part 2 (pages 161-323)
    
    # Let's inspect page 1-160 and see how many distinct company blocks exist
    # Let's print the starting page, company name, roles found, and end page
    
    # We can detect company starts by:
    # 1. Company Name on page header/logo
    # 2. "Company Name: <Name>"
    # 3. Known company keywords: Nutanix, Cognizant, Accenture, Capgemini, LTI, Infosys, Amadeus, GlobalLogic, Bristlecone, Vconstruct, ZS, Aspect Ratio, Varroc, Tech Mahindra, Schneider Electric, Cognida.ai, SOFTLINK INTERNATIONAL, Principal Global Services, PHILIPS, C&R Software, Eaton, Finastra, DE Shaw & Co, EPAM, Sagacious IP, Porter, Turning / Turing, Siemens, Nexcellerate Technologies, Kickdrum, HSBC, Nvidia, Carrier, Planful, Fendahl, Pubmatic, Trimble, Yoptima, Bluealtair, JSW, GoCOMET, AVEVA, Chegg, JTP, Darwinbox, TIAA India, Quantiphi, Demand Farm, Taurani Holdings, Emami, Muthoot Group, DeltaX, Innovaptive, Raja Software Labs, Hitachi Energy, Alphawave Semi, Adani Group, CEAT Tyres, Hexaware, AM/NS India, Solar Industries, Grindwell Norton, Acmegrade, Grappus, Cloud 4C, TravClan, Tata Technologies, Tata Asset Management, Tata Hitachi, Blue Star India, AFCONS Infrastructure, Telaverge Communications, Asian Heart Institute, Delaplex, Deloitte, EPAM Systems, IBM, ICICI Lombard, InfoCepts, Krutanic Solutions, Opus Technologies, PGS, PTC, Tech Mahindra, Techwalnut Innovations, TruliaCare, Zinnia, ShopCardd, Sutherland, Sagacious Elevate, Global Logic, MyCaptain, SSG, VictoFir, TCS, Bounteous, Happy Reliable Surgeries, HORIBA, Stryker, Philips, Sagacious IP, Solar Industries, Zepto, Flash Cryogenics, Avaada Group, Tata Advanced Systems Limited.

    # Let's write a script to search for these in Part 1 and Part 2 and see their exact page ranges!

    companies_part1 = [
        ("Nutanix", 3, 4),
        ("Cognizant", 5, 7),
        ("Accenture", 7, 8),
        ("Capgemini", 9, 10),
        ("Larsen & Toubro Infotech (LTI)", 11, 13),
        ("Infosys", 13, 14),
        ("Amadeus", 15, 18),
        ("GlobalLogic", 19, 20),
        ("Bristlecone", 21, 23),
        ("Vconstruct", 23, 25),
        ("ZS Associates", 25, 27),
        ("Aspect Ratio", 28, 29),
        ("Varroc", 29, 30),
        ("Tech Mahindra", 30, 31),
        ("Schneider Electric", 31, 32),
        ("Cognida.ai", 33, 33),
        ("SoftLink International", 34, 35),
        ("Principal Global Services", 35, 36),
        ("Philips", 37, 37),
        ("C&R Software", 38, 39),
        ("Eaton", 39, 39),
        ("Finastra", 40, 41),
        ("DE Shaw & Co", 41, 42),
        ("EPAM", 43, 44),
        ("Sagacious IP", 45, 46),
        ("Porter", 47, 49),
        ("Turing", 50, 51),
        ("Siemens", 52, 52),
        ("Nexcellerate Technologies (rampp.ai)", 53, 53),
        ("Kickdrum", 54, 55),
        ("HSBC", 56, 56),
        ("Nvidia", 57, 58),
        ("Carrier", 59, 59),
        ("Planful", 60, 61),
        ("Fendahl", 62, 62),
        ("Pubmatic", 63, 63),
        ("Trimble", 64, 65),
        ("Yoptima", 66, 66),
        ("Bluealtair", 67, 68),
        ("JSW", 69, 69),
        ("GoCOMET", 70, 71),
        ("AVEVA", 71, 73),
        ("Chegg", 74, 75),
        ("JTP", 75, 75),
        ("Darwinbox", 75, 76),
        ("TIAA India", 76, 76),
        ("Quantiphi", 76, 79),
        ("Demand Farm", 79, 80),
        ("Taurani Holdings", 81, 82),
        ("Emami", 83, 85),
        ("The Muthoot Group", 85, 86),
        ("DeltaX", 86, 87),
        ("Innovaptive Inc", 88, 89),
        ("Raja Software Labs", 90, 91),
        ("Hitachi Energy", 91, 91),
        ("Alphawave Semi", 92, 93),
        ("Adani Group", 94, 94),
        ("CEAT Tyres", 95, 95),
        ("Hexaware", 96, 97),
        ("AM/NS India", 98, 99),
        ("Solar Industries India Limited", 100, 103),
        ("Grindwell Norton Limited", 103, 104),
        ("Acmegrade", 104, 105),
        ("Grappus", 105, 106),
        ("Cloud 4C", 107, 109),
        ("TravClan", 110, 111),
        ("Tata Technologies", 112, 114),
        ("Tata Asset Management Ltd.", 115, 116),
        ("Tata Hitachi Construction Machinery", 116, 116),
        ("Blue Star India Limited", 117, 119),
        ("AFCONS Infrastructure Limited", 119, 120),
        ("Telaverge Communications", 120, 121),
        ("Asian Heart Institute", 121, 122),
        ("Delaplex", 122, 123),
        ("Deloitte", 123, 124),
        ("EPAM Systems", 124, 125),
        ("IBM", 125, 125),
        ("ICICI Lombard", 126, 126),
        ("InfoCepts", 127, 127),
        ("Krutanic Solutions", 127, 128),
        ("Opus Technologies", 128, 129),
        ("PGS", 129, 130),
        ("PTC", 130, 130),
        ("Tech Mahindra", 131, 131),
        ("Techwalnut Innovations", 132, 132),
        ("TruliaCare", 133, 133),
        ("Zinnia", 134, 134),
        ("ShopCardd", 135, 135),
        ("Sutherland", 136, 136),
        ("Sagacious Elevate", 137, 137),
        ("Global Logic", 138, 138),
        ("MyCaptain", 139, 139),
        ("SSG", 140, 140),
        ("VictoFir", 141, 141),
        ("TCS", 141, 142),
        ("Bounteous", 142, 143),
        ("Happy Reliable Surgeries (HRS Navigation)", 143, 144),
        ("HORIBA", 145, 146),
        ("Stryker", 146, 147),
        ("Philips (Secondary Profile)", 148, 149),
        ("Sagacious IP (Secondary Profile)", 149, 150),
        ("Solar Industries (Secondary Profile)", 151, 152),
        ("Zepto", 152, 155),
        ("Flash Cryogenics", 156, 157),
        ("Avaada Group", 157, 159),
        ("Tata Advanced Systems Limited", 159, 160)
    ]

    print(f"Total Companies in Part 1: {len(companies_part1)}")

if __name__ == "__main__":
    analyze_all_companies()
