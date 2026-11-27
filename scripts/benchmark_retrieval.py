import sys
import os
sys.stdout.reconfigure(encoding='utf-8')
import time
import json
from query_rag import query_placement_intelligence

BENCHMARK_CASES = [
    {
        "id": "Q1",
        "category": "Company Eligibility & CGPA",
        "query": "What are the eligibility and academic criteria for Nutanix?",
        "expected_company": "Nutanix",
        "expected_section": "eligibility_criteria"
    },
    {
        "id": "Q2",
        "category": "Role Skills & Competencies",
        "query": "What skills and competencies are required for Associate Software Engineer at Accenture?",
        "expected_company": "Accenture",
        "expected_section": None
    },
    {
        "id": "Q3",
        "category": "Selection & Interview Process",
        "query": "What are the interview rounds and selection stages for ZS Associates?",
        "expected_company": "ZS Associates",
        "expected_section": "selection_process"
    },
    {
        "id": "Q4",
        "category": "Multi-Role Company Discovery",
        "query": "What roles and packages are offered by Quantiphi?",
        "expected_company": "Quantiphi",
        "expected_section": None
    },
    {
        "id": "Q5",
        "category": "Internship Stipend Query",
        "query": "Which companies offer internships with 45k or 50k stipend?",
        "expected_company": ["Nutanix", "Philips"],
        "expected_section": "compensation_and_location"
    },
    {
        "id": "Q6",
        "category": "Non-Tech / Startup Multi-Role",
        "query": "What roles are available at TravClan for freshers?",
        "expected_company": "TravClan",
        "expected_section": None
    },
    {
        "id": "Q7",
        "category": "Compensation & Location",
        "query": "What is the CTC package and job location for Schneider Electric?",
        "expected_company": "Schneider Electric",
        "expected_section": "compensation_and_location"
    },
    {
        "id": "Q8",
        "category": "High CTC Specialist Role",
        "query": "What are the requirements and package for Specialist Programmer at Infosys?",
        "expected_company": "Infosys",
        "expected_section": None
    }
]

def run_benchmarks():
    print("=" * 70)
    print("       ALIGNPREP AI — RAG RETRIEVAL BENCHMARK SUITE       ")
    print("=" * 70)

    total_queries = len(BENCHMARK_CASES)
    top1_correct = 0
    top3_correct = 0
    latencies = []
    scores = []
    results_summary = []

    for case in BENCHMARK_CASES:
        qid = case["id"]
        cat = case["category"]
        query = case["query"]
        exp_comp = case["expected_company"]
        exp_sec = case["expected_section"]

        t0 = time.time()
        results = query_placement_intelligence(query, top_k=3)
        latency = (time.time() - t0) * 1000.0
        latencies.append(latency)

        if not results:
            print(f"[{qid}] FAILED: No results returned for query: '{query}'")
            continue

        top1 = results[0]
        top1_comp = top1["company_name"]
        top1_sec = top1["section_type"]
        top1_score = top1["similarity_score"]
        scores.append(top1_score)

        # Check match
        def match_company(c_name, expected):
            if isinstance(expected, list):
                return any(e.lower() in c_name.lower() for e in expected)
            return expected.lower() in c_name.lower()

        is_top1 = match_company(top1_comp, exp_comp)
        if exp_sec and is_top1:
            # Also check section if expected
            section_match = exp_sec in top1_sec or top1_sec == "full_role"
        else:
            section_match = True

        if is_top1:
            top1_correct += 1

        is_top3 = any(match_company(r["company_name"], exp_comp) for r in results)
        if is_top3:
            top3_correct += 1

        status_str = "PASS (Top-1)" if is_top1 else ("PASS (Top-3)" if is_top3 else "FAIL")

        print(f"\n[{qid}] {cat}")
        print(f"  Query    : \"{query}\"")
        print(f"  Latency  : {latency:.1f} ms | Status: {status_str}")
        print(f"  Top Match: {top1['company_name']} — {top1['role_name']} [{top1['section_title']}] ({top1['similarity_percentage']})")
        if top1['ctc']:
            print(f"  Details  : CTC: {top1['ctc']} | Location: {top1['locations']}")

        results_summary.append({
            "id": qid,
            "category": cat,
            "query": query,
            "top1_company": top1_comp,
            "top1_role": top1["role_name"],
            "top1_section": top1_sec,
            "top1_score": top1_score,
            "latency_ms": round(latency, 1),
            "status": status_str
        })

    top1_acc = (top1_correct / total_queries) * 100.0
    top3_acc = (top3_correct / total_queries) * 100.0
    avg_latency = sum(latencies) / len(latencies) if latencies else 0
    avg_score = sum(scores) / len(scores) if scores else 0

    print("\n" + "=" * 70)
    print("                     BENCHMARK SUMMARY                     ")
    print("=" * 70)
    print(f"  Total Benchmark Queries: {total_queries}")
    print(f"  Top-1 Retrieval Accuracy: {top1_correct}/{total_queries} ({top1_acc:.1f}%)")
    print(f"  Top-3 Retrieval Accuracy: {top3_correct}/{total_queries} ({top3_acc:.1f}%)")
    print(f"  Average Query Latency   : {avg_latency:.1f} ms")
    print(f"  Average Similarity Score: {avg_score:.4f} ({avg_score*100:.1f}%)")
    print("=" * 70)

    summary_file = r"e:\Major-Project\data\retrieval_benchmark_results.json"
    with open(summary_file, "w", encoding="utf-8") as f:
        json.dump({
            "metrics": {
                "total_queries": total_queries,
                "top1_accuracy": top1_acc,
                "top3_accuracy": top3_acc,
                "avg_latency_ms": round(avg_latency, 1),
                "avg_similarity_score": round(avg_score, 4)
            },
            "queries": results_summary
        }, f, indent=2)
    print(f"\nDetailed benchmark results saved to: {summary_file}")

if __name__ == "__main__":
    run_benchmarks()
