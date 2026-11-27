import sys
import os
sys.stdout.reconfigure(encoding='utf-8')
import json
import time
import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer

INPUT_DOCS_PATH = r"e:\Major-Project\data\rag_documents_all.json"
CHROMA_DIR = r"e:\Major-Project\data\chroma_db"
SUMMARY_OUTPUT_PATH = r"e:\Major-Project\data\vector_db_summary.json"
COLLECTION_NAME = "placement_intelligence"
MODEL_NAME = "all-MiniLM-L6-v2"

SECTION_TITLES = {
    "company_overview": "Company Overview",
    "role_description": "Role Description & Responsibilities",
    "required_skills": "Required Skills & Competencies",
    "eligibility_criteria": "Academic & Eligibility Criteria",
    "compensation_and_location": "Compensation & Location",
    "selection_process": "Selection & Interview Process"
}

def create_chunks_from_documents(docs):
    chunks = []
    print(f"Creating semantic chunks from {len(docs)} documents...")

    for d in docs:
        meta = d["metadata"]
        doc_id = d["doc_id"]
        c_name = meta["company_name"]
        r_name = meta["role_name"]

        # 1. Section-level Chunks
        sections = d.get("sections", {})
        for s_key, s_content in sections.items():
            if not s_content or len(s_content.strip()) < 10:
                continue
            
            s_title = SECTION_TITLES.get(s_key, s_key.replace('_', ' ').title())
            chunk_id = f"{doc_id}_{s_key}"
            # Prefix contextual header to optimize semantic vector alignment
            chunk_text = f"Company: {c_name}\nJob Role: {r_name}\nSection: {s_title}\n\n{s_content.strip()}"

            chunk_meta = {
                "doc_id": doc_id,
                "chunk_id": chunk_id,
                "company_id": meta.get("company_id", ""),
                "company_name": c_name,
                "role_name": r_name,
                "section_type": s_key,
                "section_title": s_title,
                "is_full_document": False,
                "ctc": str(meta.get("ctc") or ""),
                "stipend": str(meta.get("stipend") or ""),
                "locations": str(meta.get("locations") or ""),
                "page_start": int(meta.get("page_start") or 1),
                "page_end": int(meta.get("page_end") or 1),
                "confidence": float(meta.get("confidence", 0.8)),
                "extraction_status": str(meta.get("extraction_status", "extracted"))
            }

            chunks.append({
                "chunk_id": chunk_id,
                "text": chunk_text,
                "metadata": chunk_meta
            })

        # 2. Holistic Full Role Chunk
        full_content = d.get("content", "").strip()
        if full_content and len(full_content) > 50:
            full_chunk_id = f"{doc_id}_full_role"
            full_meta = {
                "doc_id": doc_id,
                "chunk_id": full_chunk_id,
                "company_id": meta.get("company_id", ""),
                "company_name": c_name,
                "role_name": r_name,
                "section_type": "full_role",
                "section_title": "Complete Job Specification",
                "is_full_document": True,
                "ctc": str(meta.get("ctc") or ""),
                "stipend": str(meta.get("stipend") or ""),
                "locations": str(meta.get("locations") or ""),
                "page_start": int(meta.get("page_start") or 1),
                "page_end": int(meta.get("page_end") or 1),
                "confidence": float(meta.get("confidence", 0.8)),
                "extraction_status": str(meta.get("extraction_status", "extracted"))
            }
            chunks.append({
                "chunk_id": full_chunk_id,
                "text": full_content,
                "metadata": full_meta
            })

    print(f"Generated {len(chunks)} total chunks across {len(docs)} documents.")
    return chunks


def build_vector_store():
    t0 = time.time()
    print("=" * 60)
    print("       ALIGNPREP AI — VECTOR DATABASE INGESTION       ")
    print("=" * 60)

    # 1. Load documents
    with open(INPUT_DOCS_PATH, "r", encoding="utf-8") as f:
        docs = json.load(f)
    print(f"Loaded {len(docs)} RAG documents from {INPUT_DOCS_PATH}")

    # 2. Generate chunks
    chunks = create_chunks_from_documents(docs)

    # 3. Load embedding model
    print(f"\nLoading sentence-transformer model: '{MODEL_NAME}'...")
    embedder = SentenceTransformer(MODEL_NAME)
    print(f"Model loaded successfully. Dimension: 384")

    # 4. Initialize Persistent ChromaDB Client
    os.makedirs(CHROMA_DIR, exist_ok=True)
    print(f"Initializing persistent ChromaDB store at: {CHROMA_DIR}")
    client = chromadb.PersistentClient(path=CHROMA_DIR)

    # Reset or get collection
    try:
        client.delete_collection(name=COLLECTION_NAME)
        print(f"Reset existing collection '{COLLECTION_NAME}'")
    except Exception:
        pass

    collection = client.create_collection(
        name=COLLECTION_NAME,
        metadata={"hnsw:space": "cosine", "description": "AlignPrep Placement Intelligence Vector Store"}
    )

    # 5. Batch encode and insert
    batch_size = 64
    total_chunks = len(chunks)
    print(f"\nEncoding and indexing {total_chunks} chunks in batches of {batch_size}...")

    all_ids = [c["chunk_id"] for c in chunks]
    all_texts = [c["text"] for c in chunks]
    all_metas = [c["metadata"] for c in chunks]

    for i in range(0, total_chunks, batch_size):
        end_idx = min(i + batch_size, total_chunks)
        batch_ids = all_ids[i:end_idx]
        batch_texts = all_texts[i:end_idx]
        batch_metas = all_metas[i:end_idx]

        # Generate embeddings
        embeddings = embedder.encode(batch_texts, show_progress_bar=False, normalize_embeddings=True)
        embeddings_list = embeddings.tolist()

        # Add to Chroma
        collection.add(
            ids=batch_ids,
            embeddings=embeddings_list,
            documents=batch_texts,
            metadatas=batch_metas
        )
        print(f"  Indexed chunks [{i+1:3} to {end_idx:3}] / {total_chunks}")

    elapsed = time.time() - t0
    final_count = collection.count()
    print(f"\nIndexing complete in {elapsed:.2f} seconds!")
    print(f"Total vector records stored in '{COLLECTION_NAME}': {final_count}")

    # 6. Save summary
    section_breakdown = {}
    for c in chunks:
        st = c["metadata"]["section_type"]
        section_breakdown[st] = section_breakdown.get(st, 0) + 1

    summary = {
        "status": "SUCCESS",
        "collection_name": COLLECTION_NAME,
        "chroma_dir": CHROMA_DIR,
        "embedding_model": MODEL_NAME,
        "embedding_dim": 384,
        "distance_metric": "cosine",
        "total_documents": len(docs),
        "total_chunks_indexed": final_count,
        "section_breakdown": section_breakdown,
        "build_timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "build_duration_seconds": round(elapsed, 2)
    }

    with open(SUMMARY_OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)
    print(f"Summary written to: {SUMMARY_OUTPUT_PATH}")

    print("\n--- Chunk Distribution Breakdown ---")
    for sec, cnt in section_breakdown.items():
        print(f"  - {sec:30}: {cnt:3} chunks")

if __name__ == "__main__":
    build_vector_store()
