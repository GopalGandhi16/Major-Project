import sys
sys.stdout.reconfigure(encoding='utf-8')
import pymupdf as fitz
import re

PDF_PATH = r"e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf"

def map_all_companies():
    doc = fitz.open(PDF_PATH)
    total_pages = len(doc)
    print(f"Total pages: {total_pages}")

    # Let's inspect where Philips, Sagacious, Zepto, etc. appear across all pages
    target_names = [
        "Nutanix", "Cognizant", "Accenture", "Capgemini", "Larsen & Toubro", "LTI", 
        "Infosys", "Amadeus", "GlobalLogic", "Bristlecone", "Vconstruct", "ZS", 
        "Aspect Ratio", "Varroc", "Tech Mahindra", "Schneider Electric", "Cognida", 
        "SoftLink", "Principal", "Philips", "C&R Software", "Finastra", "DE Shaw", 
        "EPAM", "Sagacious", "Porter", "Turing", "Siemens", "Nexcellerate", "Kickdrum", 
        "HSBC", "Nvidia", "Carrier", "Planful", "Fendahl", "Pubmatic", "Trimble", 
        "Yoptima", "Bluealtair", "JSW", "GoCOMET", "AVEVA", "Chegg", "JTP", 
        "Darwinbox", "TIAA", "Quantiphi", "Demand Farm", "Taurani", "Emami", 
        "Muthoot", "DeltaX", "Innovapptive", "Raja Software", "Hitachi", "Alphawave", 
        "Adani", "CEAT", "Hexaware", "AM/NS", "Solar Industries", "Grindwell Norton", 
        "Acmegrade", "Grappus", "Cloud 4C", "TravClan", "Tata Technologies", 
        "Tata Asset", "Tata Hitachi", "Blue Star", "AFCONS", "Telaverge", 
        "Asian Heart", "Delaplex", "Deloitte", "IBM", "ICICI Lombard", "InfoCepts", 
        "Krutanic", "Opus", "PGS", "PTC", "Techwalnut", "TruliaCare", "Zinnia", 
        "ShopCardd", "Sutherland", "Sagacious Elevate", "Global Logic", "MyCaptain", 
        "SSG", "VictoFir", "TCS", "Bounteous", "Happy Reliable", "HORIBA", 
        "Stryker", "Zepto", "Flash Cryogenics", "Avaada", "Tata Advanced Systems"
    ]

    found_pages = {}
    for name in target_names:
        found_pages[name] = []

    for i in range(total_pages):
        text = doc[i].get_text()
        for name in target_names:
            if re.search(r'\b' + re.escape(name) + r'\b', text, re.I):
                found_pages[name].append(i + 1)

    print("\n--- Company Page Occurrences ---")
    for name, pages in found_pages.items():
        if pages:
            # Group consecutive pages
            print(f"{name:25}: {pages}")

if __name__ == "__main__":
    map_all_companies()
