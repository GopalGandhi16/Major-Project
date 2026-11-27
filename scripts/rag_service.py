import os
import sys
import json
import time
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

sys.stdout.reconfigure(encoding='utf-8')
os.environ["TOKENIZERS_PARALLELISM"] = "false"
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"
os.environ["HF_HUB_DISABLE_PROGRESS_BARS"] = "1"
os.environ["TRANSFORMERS_VERBOSITY"] = "error"

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from scripts.query_rag import query_placement_intelligence, get_rag_resources
from scripts.generate_answer import answer_question

PORT = int(os.environ.get("RAG_SERVICE_PORT", "5005"))


class RagHandler(BaseHTTPRequestHandler):
    def _send_json(self, status_code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/health":
            self._send_json(200, {"status": "ok", "service": "alignprep-rag-service"})
        else:
            self._send_json(404, {"success": False, "message": "Not found"})

    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length", 0))
            raw = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
            data = json.loads(raw)
        except Exception as e:
            self._send_json(400, {"success": False, "message": f"Invalid JSON: {e}"})
            return

        if self.path == "/chat":
            question = (data.get("question") or "").strip()
            if not question:
                self._send_json(400, {"success": False, "message": "Question is required."})
                return
            history = data.get("conversationHistory") or []
            top_k = int(data.get("top_k", 5))
            try:
                result = answer_question(question, conversation_history=history, top_k=top_k)
                self._send_json(200, {"success": True, **result})
            except Exception as e:
                self._send_json(500, {"success": False, "message": str(e)})
        elif self.path == "/search":
            query = (data.get("query") or "").strip()
            if not query:
                self._send_json(400, {"success": False, "message": "Query is required."})
                return
            try:
                results = query_placement_intelligence(
                    query_text=query,
                    top_k=int(data.get("top_k", 5)),
                    section_type=data.get("section_type"),
                    company_name=data.get("company_name"),
                )
                self._send_json(200, {"success": True, "query": query, "count": len(results), "results": results})
            except Exception as e:
                self._send_json(500, {"success": False, "message": str(e)})
        else:
            self._send_json(404, {"success": False, "message": "Not found"})

    def log_message(self, format, *args):
        pass


if __name__ == "__main__":
    t0 = time.time()
    print("Warming up AlignPrep RAG service (ChromaDB + MiniLM)...", flush=True)
    get_rag_resources()
    query_placement_intelligence("warmup", top_k=1)
    print(f"AlignPrep RAG service ready on http://127.0.0.1:{PORT} in {time.time() - t0:.2f}s", flush=True)
    server = ThreadingHTTPServer(("127.0.0.1", PORT), RagHandler)
    server.serve_forever()
