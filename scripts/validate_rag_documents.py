import sys
sys.stdout.reconfigure(encoding='utf-8')
import json

SAMPLE_FILE = r"e:\Major-Project\data\rag_documents_sample.json"
ALL_FILE = r"e:\Major-Project\data\rag_documents_all.json"

def validate_rag_file(filepath, label):
    print(f"\n==================== Validating {label} ({filepath}) ====================")
    with open(filepath, "r", encoding="utf-8") as f:
        docs = json.load(f)

    print(f"Total documents: {len(docs)}")

    errors = []
    warnings = []

    required_keys = ["doc_id", "metadata", "content", "sections", "text_stats"]
    required_meta = ["doc_id", "company_id", "company_name", "role_name", "document_type", "page_start", "page_end", "confidence", "extraction_status", "section_headings"]

    for idx, d in enumerate(docs):
        # 1. Root structure
        for k in required_keys:
            if k not in d:
                errors.append(f"Doc #{idx} ({d.get('doc_id')}) missing root key '{k}'")

        # 2. Metadata validation
        meta = d.get("metadata", {})
        for mk in required_meta:
            if mk not in meta:
                errors.append(f"Doc #{idx} ({d.get('doc_id')}) missing metadata key '{mk}'")

        if not meta.get("company_name") or meta["company_name"] == "":
            errors.append(f"Doc #{idx} has empty company_name")

        if not meta.get("role_name") or meta["role_name"] in ["Technical Role", "Single Role"]:
            errors.append(f"Doc #{idx} ({meta.get('company_name')}) has generic role '{meta.get('role_name')}'")

        # 3. Content validation
        content = d.get("content", "")
        if not content or len(content.strip()) < 50:
            errors.append(f"Doc #{idx} ({meta.get('company_name')}) has suspiciously short content ({len(content)} chars)")

        if not content.startswith("# "):
            warnings.append(f"Doc #{idx} ({meta.get('company_name')}) does not start with H1 title")

        if "## " not in content:
            warnings.append(f"Doc #{idx} ({meta.get('company_name')}) has no H2 section headers")

        # 4. Text stats validation
        stats = d.get("text_stats", {})
        if stats.get("char_count", 0) != len(content):
            errors.append(f"Doc #{idx} char_count mismatch")
        if stats.get("word_count", 0) <= 0:
            errors.append(f"Doc #{idx} zero word count")

        # 5. Granular sections validation
        sections = d.get("sections", {})
        for sname, stext in sections.items():
            if not stext or len(stext.strip()) == 0:
                errors.append(f"Doc #{idx} section '{sname}' is empty")

    print(f"Validation Results for {label}:")
    print(f"  - Total Errors  : {len(errors)}")
    print(f"  - Total Warnings: {len(warnings)}")

    if errors:
        print("  Errors found:")
        for e in errors[:10]:
            print(f"    * {e}")
        return False
    else:
        print("  ALL VALIDATION CHECKS PASSED SUCCESSFULLY.")
        return True

if __name__ == "__main__":
    v1 = validate_rag_file(SAMPLE_FILE, "SAMPLE RAG DOCUMENTS")
    v2 = validate_rag_file(ALL_FILE, "ALL RAG DOCUMENTS")
    if v1 and v2:
        print("\n>>> ALL RAG DATASET VALIDATIONS PASSED WITHOUT ERRORS. <<<")
    else:
        sys.exit(1)
