import sys
import os
import warnings

os.environ["TOKENIZERS_PARALLELISM"] = "false"
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"
warnings.filterwarnings("ignore")
sys.stdout.reconfigure(encoding='utf-8')
import argparse
import json
import chromadb
from sentence_transformers import SentenceTransformer

CHROMA_DIR = r"e:\Major-Project\data\chroma_db"
COLLECTION_NAME = "placement_intelligence"
MODEL_NAME = "all-MiniLM-L6-v2"

_CLIENT = None
_COLLECTION = None
_MODEL = None

def get_rag_resources():
    global _CLIENT, _COLLECTION, _MODEL
    if _CLIENT is None:
        _CLIENT = chromadb.PersistentClient(path=CHROMA_DIR)
        _COLLECTION = _CLIENT.get_collection(name=COLLECTION_NAME)
    if _MODEL is None:
        try:
            _MODEL = SentenceTransformer(MODEL_NAME, local_files_only=True)
        except Exception:
            _MODEL = SentenceTransformer(MODEL_NAME)
    return _COLLECTION, _MODEL

def query_placement_intelligence(query_text, top_k=5, section_type=None, company_name=None, is_full_role=None):
    collection, model = get_rag_resources()

    # Generate query embedding
    query_vector = model.encode([query_text], normalize_embeddings=True).tolist()

    # Construct where filter
    where_clauses = []
    if section_type:
        where_clauses.append({"section_type": section_type})
    if company_name:
        where_clauses.append({"company_name": company_name})
    if is_full_role is not None:
        where_clauses.append({"is_full_document": is_full_role})

    where_filter = None
    if len(where_clauses) == 1:
        where_filter = where_clauses[0]
    elif len(where_clauses) > 1:
        where_filter = {"$and": where_clauses}

    results = collection.query(
        query_embeddings=query_vector,
        n_results=top_k,
        where=where_filter,
        include=["documents", "metadatas", "distances"]
    )

    formatted_results = []
    docs = results["documents"][0] if results["documents"] else []
    metas = results["metadatas"][0] if results["metadatas"] else []
    distances = results["distances"][0] if results["distances"] else []

    for i in range(len(docs)):
        meta = metas[i]
        dist = distances[i]
        sim_score = max(0.0, 1.0 - dist)

        formatted_results.append({
            "rank": i + 1,
            "similarity_score": round(sim_score, 4),
            "similarity_percentage": f"{sim_score * 100:.1f}%",
            "company_name": meta.get("company_name"),
            "role_name": meta.get("role_name"),
            "section_type": meta.get("section_type"),
            "section_title": meta.get("section_title"),
            "page_start": meta.get("page_start"),
            "page_end": meta.get("page_end"),
            "ctc": meta.get("ctc"),
            "stipend": meta.get("stipend"),
            "locations": meta.get("locations"),
            "confidence": meta.get("confidence"),
            "chunk_id": meta.get("chunk_id"),
            "content": docs[i]
        })

    return formatted_results


def print_search_results(query_text, results):
    print("\n" + "=" * 70)
    print(f"QUERY: \"{query_text}\"")
    print(f"RETRIEVED {len(results)} RESULTS:")
    print("=" * 70)

    for r in results:
        print(f"\n[Rank {r['rank']}] Match Score: {r['similarity_percentage']} | {r['company_name']} — {r['role_name']}")
        print(f"  Section: [{r['section_title']}] | Pages: p{r['page_start']}-p{r['page_end']}")
        if r['ctc']:
            print(f"  CTC: {r['ctc']}", end=" ")
        if r['stipend']:
            print(f"| Stipend: {r['stipend']}", end=" ")
        if r['locations']:
            print(f"| Location: {r['locations']}", end=" ")
        print()
        print("-" * 70)
        lines = r['content'].split('\n')
        preview = "\n".join(lines[:6])
        if len(lines) > 6:
            preview += f"\n... ({len(lines) - 6} more lines)"
        print(preview)
        print("-" * 70)


def main():
    parser = argparse.ArgumentParser(description="Query AlignPrep Placement Intelligence Vector Store")
    parser.add_argument("query", type=str, nargs="?", default="What are the eligibility and academic criteria for Nutanix?", help="Search query")
    parser.add_argument("--top_k", type=int, default=3, help="Number of results to retrieve")
    parser.add_argument("--section", type=str, default=None, help="Filter by section_type (e.g., required_skills, eligibility_criteria, compensation_and_location)")
    parser.add_argument("--company", type=str, default=None, help="Filter by company name")
    parser.add_argument("--full_role", action="store_true", help="Retrieve full job specification documents only")
    parser.add_argument("--json", action="store_true", help="Output pure JSON format")
    args = parser.parse_args()

    results = query_placement_intelligence(
        query_text=args.query,
        top_k=args.top_k,
        section_type=args.section,
        company_name=args.company,
        is_full_role=True if args.full_role else None
    )

    if args.json:
        print(json.dumps({"success": True, "query": args.query, "count": len(results), "results": results}, ensure_ascii=False))
    else:
        print_search_results(args.query, results)

if __name__ == "__main__":
    main()
