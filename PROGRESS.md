# AlignPrep AI — PDF Placement Intelligence Pipeline Progress

## 1. Document Overview & Discovery
- **Source File**: `JD (CDPC 2027 Batch ).pdf` (5,966,603 bytes, 323 pages).
- **Location**: `e:\Major-Project\data\JD (CDPC 2027 Batch ).pdf`
- **Key Discovery (Tab Duplication)**:
  - Page 161 is a single header page stating `"Copy of Tab 1"`.
  - **Part 1 (Pages 1–160)** represents the original "Tab 1".
  - **Part 2 (Pages 161–323)** represents "Copy of Tab 1".
  - Text-similarity between Part 1 and Part 2 is **99.01%**.
  - **True Company & Role Scope**: The PDF contains **103 unique companies** and **128 individual job roles** across the 323 pages, with 123 linked duplicate occurrences across Part 1 and Part 2.

---

## 2. Phase 3 Data Quality Audit & Corrections

During Phase 3, a deep quality audit was conducted across all 323 pages and 128 extracted records. The following discrepancies were identified and resolved:

### 1. Re-unification of Misattributed Companies (Quantiphi)
- **Issue**: In Part 1 (pp. 76–79), the company header for *Quantiphi* was truncated, causing its roles to be split into three pseudo-companies: *Quantiphi*, *Web Developer (Unlabeled)*, and *Platform Engineer (Unlabeled)*.
- **Audit Discovery**: Inspection of Part 2 (pp. 239–242) confirmed that all 4 roles belong to **Quantiphi** at 8.5 LPA (6.5 LPA fixed + 2 Lakhs QCDP).
- **Resolution**: Removed the two unlabeled pseudo-companies and unified Quantiphi into 4 distinct roles:
  1. `Data Engineer`
  2. `Business Analyst`
  3. `Software Developer` (Web Developer)
  4. `Platform Engineer`

### 2. Disentangled Merged Company Boundaries (Philips & Principal Global Services)
- **Issue**: In initial mapping, *Principal Global Services* was assigned pages 35–37, which accidentally swallowed *Philips* (page 37 in Part 1, page 196 in Part 2).
- **Audit Discovery**: Cross-referencing against the document Table of Contents revealed *Philips* has a standalone profile offering *Graduate Engineer Intern* (45k stipend).
- **Resolution**: Corrected PGS boundary to pages 35–36 (Part 1) / 194–195 (Part 2) and extracted *Philips* independently on page 37 (Part 1) / 196 (Part 2).

### 3. Separation of Multi-Role Companies
- **Issue**: Several multi-role companies had their individual positions merged into a single generic record.
- **Resolution**: Implemented multi-role splitting recognizing numbered formats (`Role 1:`, `1. Position Title:`, `1. Role Name`) and multi-marker declarations:
  - **ZS Associates** (pp. 25–27): Split into `Platform Services Associate Analyst` (13–19 LPA) and `Software Engineer – Test` (12 LPA).
  - **Turing** (pp. 50–51): Split into `Data Analyst` (6 LPA) and `Business Analyst` (3.5 LPA).
  - **Tata Technologies** (pp. 112–114): Split into `Graduate Engineer Trainee – CS/IT` (4.5 LPA) and `Graduate Engineer Trainee – Mechanical, Electronics and Electrical` (4.5 LPA).
  - **TravClan** (pp. 110–111): Split into 4 roles: `Business Development Associate`, `Relationship Manager`, `Operations Associate`, and `Finance Associate` (5.4 LPA).
  - **Solar Industries India Limited** (pp. 100–103): Split into 3 roles: `IIoT Intern (Control Room)`, `IIoT Intern (Field)`, and `Data Analyst Intern`.

### 4. Elimination of Generic "Technical Role" Designations
- **Issue**: 26 companies previously defaulted to `"Technical Role"` because their role headings used uncaptured variants (e.g., `Role:`, `Positions:`, `Job Description\n<Title>`, or titles embedded in `CTC: <Role> - <Salary>`).
- **Resolution**: Enhanced single-role pattern matching and bullet stripping (`●`, `○`, `❖`, `•`, `*`), reducing generic role designations from **26 to 0 (100% resolved)**. All 128 roles now feature concrete, validated job designations.

---

## 3. Finalized Data Schema (RAG-Ready)

The schema standardizes all company roles into consistent JSON documents preserving complete metadata and granular section text:

| Field Name | Type | Description |
| :--- | :--- | :--- |
| `company_id` | `string` | Normalized slug identifier (e.g., `"nutanix"`, `"quantiphi"`) |
| `company_name` | `string` | Display name of the hiring company |
| `role_name` | `string` | Normalized, explicit job title |
| `role_index` | `integer` | 1-based index for multi-role separation |
| `section_type` | `string` | `"company_role_profile"` or `"role_profile"` |
| `overview` | `string \| null` | Corporate description, mission, and background |
| `job_description` | `string \| null` | Responsibilities, work scope, daily duties |
| `required_skills` | `string \| null` | Technical skills, programming languages, competencies |
| `eligibility` | `string \| null` | Degree requirements, branches allowed, graduation year |
| `academic_requirements` | `string \| null` | CGPA cut-off, X/XII/degree percentages, backlog rules |
| `ctc` | `string \| null` | Full-time CTC package (e.g., `"22 LPA"`, `"6 LPA"`) |
| `stipend` | `string \| null` | Internship stipend (e.g., `"50k/month"`, `"25k"`) |
| `locations` | `string \| null` | Work locations (e.g., `"Pune / Bangalore"`, `"Remote"`) |
| `selection_process` | `string \| null` | Round-by-round interview and test stages |
| `page_start` | `integer` | Starting page in the source PDF |
| `page_end` | `integer` | Ending page in the source PDF |
| `extraction_status` | `string` | `"extracted"` (confidence $\ge 0.70$) or `"partial"` ($\ge 0.40$) |
| `confidence` | `float` | Quality score between `0.0` and `1.0` |
| `review_required` | `boolean` | `true` if critical criteria missing; `false` otherwise |
| `duplicate_occurrences`| `array` | Cross-referenced Part 2 page ranges |

---

## 4. Current Pipeline Metrics

- **Total PDF Pages Processed**: 323 pages
- **Total Unique Companies Identified**: 103 companies
- **Total Individual Job Roles Extracted**: 128 roles
- **Duplicate Occurrences Tracked & Linked**: 123 roles
- **Generic "Technical Role" Count**: 0 (0.0%)
- **Validation Status**:
  - `scripts/validate_extraction.py`: **8 / 8 Checks Passed (100%)**
  - `scripts/validate_rag_documents.py`: **0 Errors, 0 Warnings (100% Passed)**

### Field Population Statistics Across 128 Extracted Roles:
- **Role Name**: 128 / 128 (100.0%)
- **Eligibility Criteria**: 89 / 128 (69.5%)
- **CGPA & Academic Criteria**: 83 / 128 (64.8%)
- **CTC / Package**: 76 / 128 (59.4%)
- **Selection Process / Rounds**: 66 / 128 (51.6%)
- **Required Skills & Competencies**: 64 / 128 (50.0%)
- **Company Overview**: 61 / 128 (47.7%)
- **Job Description / Duties**: 42 / 128 (32.8%)
- **Internship Stipend**: 16 / 128 (12.5%)

> [!NOTE]
> In abbreviated Type B summary listings (pages 130–135), fields such as CTC, Location, and Eligibility were left blank in the original source document by the campus placement cell. In strict adherence to extraction integrity rules, these fields are preserved as `null` with zero hallucination.

---

## 5. RAG Document Preparation Status

- **Preprocessing Script**: `scripts/prepare_rag_documents.py`
- **Output Corpus (Full)**: `data/rag_documents_all.json` (128 structured documents)
- **Output Corpus (Sample)**: `data/rag_documents_sample.json` (10 representative documents)
- **Validation Script**: `scripts/validate_rag_documents.py`

### Document Structure for Vector Ingestion:
Each RAG document combines:
1. `doc_id`: Unique identifier (e.g., `doc_nutanix_systems_reliability_engineer_sre_role_intern`).
2. `metadata`: Rich structured properties (`company_name`, `role_name`, `ctc`, `stipend`, `locations`, `confidence`, `page_start`, `page_end`, `section_headings`).
3. `content`: Clean, noise-free Markdown with `#` and `##` headings (`Company Overview`, `Role Description & Responsibilities`, `Required Skills & Competencies`, `Academic & Eligibility Criteria`, `Compensation & Location`, `Selection & Interview Process`).
4. `sections`: Structured dictionary mapping section titles to text chunks for flexible granular chunking (e.g. role-level, section-level, or sentence-level).
5. `text_stats`: Character, word, and section count metadata.

---

## 6. Generated & Modified Files in Phase 3 & Phase 4

- `scripts/extract_full_document.py` — Enhanced full-document extraction engine with multi-role splitting and bullet stripping.
- `scripts/audit_part1.py` — Corrected company directory boundaries (PGS, Philips, Quantiphi, ZS Associates).
- `scripts/prepare_rag_documents.py` — Formats extracted JSON records into structured, heading-delimited RAG text documents.
- `scripts/validate_rag_documents.py` — Automated verification suite for RAG documents and metadata integrity.
- `scripts/validate_extraction.py` — 8-check extraction validation suite.
- `scripts/build_vector_db.py` — Chunking, embedding generation, and ChromaDB persistent indexing.
- `scripts/query_rag.py` — Programmatic and CLI query engine with metadata filtering and cosine similarity scoring.
- `scripts/benchmark_retrieval.py` — Automated 8-query semantic retrieval evaluation benchmark.
- `data/extracted_all_companies.json` — Final audited 128-record extraction dataset.
- `data/extraction_summary.json` — Extraction summary statistics and duplicate tracking.
- `data/rag_documents_all.json` — Complete 128 RAG-ready documents.
- `data/rag_documents_sample.json` — 10-role representative verification sample.
- `data/chroma_db/` — Persistent Chroma vector database storing 552 embedded chunks.
- `data/vector_db_summary.json` — Ingestion breakdown and indexing metadata.
- `data/retrieval_benchmark_results.json` — Detailed benchmark evaluation metrics.
- `PROGRESS.md` — Updated pipeline progress documentation.

---

## 7. Phase 4: Vector Database & Embedding Pipeline Completed

- **Embedding Model**: `sentence-transformers/all-MiniLM-L6-v2` (384-dimensional dense vectors, normalized embeddings).
- **Vector Database**: Persistent ChromaDB (`data/chroma_db/`), Collection: `placement_intelligence`.
- **Distance Metric**: Cosine similarity (`{"hnsw:space": "cosine"}`).
- **Total Semantic Chunks**: **552 chunks** indexed in 24.95 seconds.
  - `company_overview`: 61 chunks
  - `role_description`: 42 chunks
  - `required_skills`: 64 chunks
  - `eligibility_criteria`: 97 chunks
  - `compensation_and_location`: 94 chunks
  - `selection_process`: 66 chunks
  - `full_role`: 128 chunks
- **Benchmark Evaluation Results**:
  - **Top-1 Retrieval Accuracy**: **8 / 8 (100.0%)**
  - **Top-3 Retrieval Accuracy**: **8 / 8 (100.0%)**
  - **Average Query Latency**: **27.8 ms** (warm inference)
  - **Mean Top-1 Similarity Score**: **70.35%**

---

## 8. Phase 5: Placement Intelligence API & Frontend Integration Completed

Phase 5 has been fully implemented, connecting the audited PDF placement dataset (103 companies, 128 roles) and the ChromaDB vector database to the Express backend and React + Vite frontend.

### 1. Express Backend Placement Service (`backend/src/controllers/placementController.js`, `backend/src/routes/placementRoutes.js`)
- Mounted under route prefix: `/api/v1/placement`
- **Catalog Endpoint (`GET /api/v1/placement/companies`)**:
  - Exposes 103 unique recruiters and 128 verified roles.
  - Supports query filtering: `search`, `category` (`High CTC`, `Product`, `Enterprise`, `Core Engineering`, `FinTech`), `minCtc`, and `hasInternship`.
- **Detail Lookup Endpoint (`GET /api/v1/placement/company/:id`)**:
  - Resilient normalized identifier matching supporting slug variations, underscores, hyphens, and company IDs.
  - Returns overview, job description, required technical competencies, step-by-step selection rounds, academic cutoffs, stipend, CTC, and source PDF citations (`page_start` to `page_end`).
- **Semantic Vector Search Endpoint (`POST /api/v1/placement/search`)**:
  - Invokes `scripts/query_rag.py` via Python child process with JSON serialization.
  - Enables semantic querying against 552 ChromaDB vectors with cosine similarity scoring and section filters.
- **Rule-Engine Student Eligibility Checker (`POST /api/v1/placement/eligibility-check`)**:
  - Deterministically verifies student profile (CGPA, Class 10th %, Class 12th %, engineering branch, active backlogs) against official placement specifications without hallucination.
  - Returns pass/fail criteria breakdown, verdict (`Eligible`, `Not Eligible`, or `Conditional`), and targeted student advice.

### 2. Frontend Services & Pages (`Frontend/`)
- **API Client (`Frontend/src/services/api.js`)**:
  - Connected `getCompanies()`, `getCompanyById()`, `searchPlacementIntelligence()`, and `checkPlacementEligibility()`.
- **Placement & Recruiter Directory (`Frontend/src/pages/Companies/CompaniesPage.jsx`)**:
  - Replaced mock cards with 103 verified campus recruiters and 128 roles.
  - Placement metrics header: Highest CTC (22 LPA), Active Recruiters (103), Paid Internships (16), CDPC Batch 2027 badge.
  - Interactive AI Semantic Search widget querying ChromaDB vector store directly from the browser.
  - Dynamic category pill filters with real-time text search.
- **Company Profile & Eligibility Evaluation (`Frontend/src/pages/CompanyDetail/CompanyDetailPage.jsx`)**:
  - Dynamic routing (`/app/companies/:companyId`).
  - Company banner with initials, category badge, and CDPC 2027 verification badge.
  - Full company overview, job description, technical competency chips, and verified selection rounds (R1, R2, R3...).
  - Interactive "Check Your Eligibility" widget: students input their CGPA, 10th/12th marks, branch, and backlogs to receive real-time criteria verification with pass/fail badges.
  - Official PDF page citations (`pp. start–end`) and direct link to generate a tailored 15-day preparation sprint.
- **Frontend Verification**:
  - `npm run build` compiled 1,658 modules with zero errors.

---

---

## 9. Phase 7: RAG LLM Answer Generation Completed

Phase 7 has been fully implemented, adding the generative AI layer on top of the audited ChromaDB placement intelligence retrieval pipeline.

### 1. Generation Architecture (`scripts/generate_answer.py`)
- **Pipeline**:
  `User Question` → `Entity Recognition (103 recruiters)` → `ChromaDB Retrieval (query_placement_intelligence)` → `Grounded Context Formulation` → `Google Gemini LLM / Deterministic Grounded Synthesis` → `Structured Citations & Confidence Extraction`.
- **Supported LLM**: Google Gemini (`google-genai` v2.33.0 SDK) using `gemini-2.5-flash` with fallback to `gemini-1.5-flash` or deterministic grounded synthesis.
- **Environment Integration**: Supports `GEMINI_API_KEY` or `GOOGLE_API_KEY` loaded via process environment or `backend/.env`. Documented in `backend/.env.example`.
- **Grounding & Anti-Hallucination**:
  - Rejects out-of-domain queries (e.g., cooking, weather) with `insufficient_context: true` and 0 false citations.
  - Rejects queries regarding companies absent from the catalog (e.g., Netflix, Apple) with `insufficient_context: true`.
  - Distinguishes multiple roles for multi-role recruiters.
  - Preserves exact numeric figures, CTC (LPA), stipends, and CGPA cutoffs.
  - Automatically identifies multi-company comparisons (e.g. Nutanix and Cognizant) and retrieves targeted chunks for each recruiter.

### 2. Backend API Endpoint (`POST /api/v1/ai/chat`)
- **Controller**: `backend/src/controllers/aiController.js`
- **Route**: `backend/src/routes/aiRoutes.js` mounted at `/api/v1/ai` in `backend/src/app.js`.
- **Input**: `{ question: string, conversationHistory?: array }`
- **Output Schema**:
  ```json
  {
    "success": true,
    "answer": "string",
    "sources": [
      {
        "company_name": "string",
        "role_name": "string",
        "page_start": 3,
        "page_end": 4,
        "section_title": "string"
      }
    ],
    "confidence": 0.75,
    "insufficient_context": false,
    "llm_provider": "string"
  }
  ```

### 3. Benchmark Verification Suite Results (7 / 7 Passed - 100%)
1. **Nutanix Eligibility**: Cited Nutanix SRE Intern, pp. 3–4 (7.5 CGPA, 75%, CS/IT/ECE/EN, no live backlogs). Confidence: 0.75.
2. **Cognizant Selection Rounds**: Cited Cognizant Engineer Trainee, pp. 5–7 (Round 1: 61 Qs, Round 2: 4 coding Qs, Round 3: GenC/GenC Next). Confidence: 0.51.
3. **7.5 CGPA Threshold Companies**: Cited Carrier (pp. 59–59), Nutanix, etc. Confidence: 0.68.
4. **Schneider Electric Package**: Cited Schneider Electric GET, pp. 31–32 (12.5 LPA CTC, 35k stipend). Confidence: 0.62.
5. **Nutanix vs. Cognizant Comparison**: Both companies retrieved and compared with respective page references (Nutanix pp. 3–4, Cognizant pp. 5–7). Confidence: 0.63.
6. **Non-Existent Company (Netflix / Apple)**: Correctly flagged `insufficient_context: true`, 0 sources, stated company is not in the catalog. Confidence: 0.13.
7. **Out-of-Domain Query (Cookie Recipe)**: Correctly flagged `insufficient_context: true`, 0 sources, rejected as outside campus placement scope. Confidence: 0.10.

---

## 10. Phase 8: Floating Conversational Chatbot Frontend UI Completed

The frontend conversational chat assistant has been implemented and connected to the backend RAG pipeline:
- **Component**: [`PlacementChatbot.jsx`](file:///e:/Major-Project/Frontend/src/components/chat/PlacementChatbot.jsx)
- **Global Mount**: [`AppLayout.jsx`](file:///e:/Major-Project/Frontend/src/components/layout/AppLayout.jsx) (accessible across all authenticated views in the bottom-right corner).
- **Features**:
  - Floating launcher with unread pulse indicator and hover animations.
  - Interactive modal dialog with minimize, maximize, and restart conversation buttons.
  - Quick-start starter prompts (*Nutanix Eligibility*, *Cognizant Rounds*, *7.5+ CGPA Companies*, *Schneider Package*, *Nutanix vs Cognizant*).
  - Clean markdown rendering (bold headings, bullet lists, emphasis).
  - Clickable official PDF source citations linking directly to `/app/companies/:id`.
  - Retrieval confidence percentage indicator and provider status.
  - Zero-hallucination warning banner when queries lack sufficient context.
  - Production build verified: `npm run build` (1,659 modules, 0 errors).

---

## 11. Phase 9: Dynamic Dashboard Completed

- **Endpoint**: `GET /api/v1/dashboard` (authenticated via JWT).
- **Backend Controller**: [`backend/src/controllers/dashboardController.js`](file:///e:/Major-Project/backend/src/controllers/dashboardController.js)
- **Frontend Page**: [`Frontend/src/pages/Dashboard/DashboardPage.jsx`](file:///e:/Major-Project/Frontend/src/pages/Dashboard/DashboardPage.jsx)
- **Live MongoDB Metrics Delivered**:
  - `catalog`: 103 total companies, 128 total roles, personalized eligible companies and roles computed using candidate's verified CGPA & branch.
  - `resume`: Live ATS quality score, verified technical skills count, filename, upload date.
  - `preparation`: Real saved sprint counts, active plan progress percentage, active day title, completed tasks vs total tasks.
  - `readinessScore`: Derived deterministically from available database signals (resume score, skill-gap score, sprint task progress).
  - `recommendedActions`: Dynamic next steps adapted to missing student data (no mock static cards).
  - `recentActivities`: Real chronological timeline across resumes, JDs, skill gaps, and sprints.
- **States Handled**: Loading skeleton, error alert with retry button, empty sprint CTA.

---

## 12. Phase 10: Company-Specific 7/15 Day Sprint Completed

- **Model**: [`backend/src/models/PreparationPlan.js`](file:///e:/Major-Project/backend/src/models/PreparationPlan.js)
- **Sprint Engine**: [`backend/src/utils/sprintGenerator.js`](file:///e:/Major-Project/backend/src/utils/sprintGenerator.js)
- **Endpoints**:
  - `GET /api/v1/preparation/catalog`: Returns 103 companies with roles and PDF page citations.
  - `POST /api/v1/preparation/generate`: Generates personalized 7-day or 15-day sprint from actual company JD, selection rounds, resume skills, and skill gaps.
  - `GET /api/v1/preparation`: Returns all saved sprints for the authenticated user.
  - `GET /api/v1/preparation/:id`: Returns complete day-by-day curriculum with structured metadata (topics, objectives, company prep, DSA, exercises, criteria).
  - `PATCH /api/v1/preparation/:id/tasks/:taskId`: Toggles task completion and recalculates overall progress and current day.
  - `DELETE /api/v1/preparation/:id`: Deletes plan verifying user ownership.
- **Frontend Pages**:
  - [`Frontend/src/pages/Preparation/PreparationPage.jsx`](file:///e:/Major-Project/Frontend/src/pages/Preparation/PreparationPage.jsx): Recruiter search, role selector, company preview card with CTC and PDF pages, duration picker (7-day / 15-day), skill level selector, saved sprint cards with progress bars and delete action.
  - [`Frontend/src/pages/Preparation/PreparationDetailPage.jsx`](file:///e:/Major-Project/Frontend/src/pages/Preparation/PreparationDetailPage.jsx): Day filter chips (All, Pending, Completed), collapsible company blueprint & personalization panel, interactive daily action tasks with live completion toggle.
- **Security & Data Isolation**: Strict user-ownership checks (`plan.user.equals(req.user._id)`) prevent IDOR vulnerabilities (verified with HTTP 403 in automated tests).

---

## 13. Phase 11: AI Mock Interview Simulator Completed

Phase 11 has been fully implemented, eliminating the final mock data dependency and delivering end-to-end simulated interviews with automated AI scoring rubrics:

### 1. Backend Architecture
- **Mongoose Model**: [`backend/src/models/MockInterviewSession.js`](file:///e:/Major-Project/backend/src/models/MockInterviewSession.js)
  - Stores user reference, company, role, interview type, difficulty, duration, question array, answers, AI evaluations, and aggregate scores.
- **Question Generation Engine**: [`backend/src/utils/interviewQuestionBank.js`](file:///e:/Major-Project/backend/src/utils/interviewQuestionBank.js)
  - Generates tailored question sets aligned with the company's actual hiring stack (Nutanix systems & distributed caching, Juspay concurrency & graph algorithms, Cognizant OOP & SQL joins, Schneider Electric IoT buffers, etc.).
- **AI Evaluation Engine**: [`backend/src/utils/interviewEvaluator.js`](file:///e:/Major-Project/backend/src/utils/interviewEvaluator.js)
  - Evaluates candidate code and explanations across three dimensions: Technical Accuracy (0-100%), Communication (0-100%), and Completeness (0-100%).
  - Provides constructive strengths, areas for improvement, and written feedback. Supports Gemini LLM with robust deterministic fallback for 100% offline reliability.
- **Controller & Routes**:
  - `POST /api/v1/interview/start`: Generates and initializes a new interview session.
  - `GET /api/v1/interview/sessions`: Lists past sessions for the authenticated user.
  - `GET /api/v1/interview/sessions/:id`: Retrieves complete question details.
  - `POST /api/v1/interview/sessions/:id/evaluate`: Evaluates student answers and computes aggregate scores.
  - `DELETE /api/v1/interview/sessions/:id`: Deletes session with ownership protection.
- **Security**: IDOR protected (`session.user.equals(req.user._id)`). Unauthorized access strictly returns HTTP 403 Forbidden.

### 2. Frontend User Interface
- **Setup Page**: [`Frontend/src/pages/MockInterview/MockInterviewPage.jsx`](file:///e:/Major-Project/Frontend/src/pages/MockInterview/MockInterviewPage.jsx)
  - Allows selecting from all 103 recruiters, choosing domain & difficulty, viewing past sessions from MongoDB with delete options, and starting timed simulations.
- **Simulation Page**: [`Frontend/src/pages/MockInterview/InterviewSessionPage.jsx`](file:///e:/Major-Project/Frontend/src/pages/MockInterview/InterviewSessionPage.jsx)
  - Displays countdown timer, question switcher tabs, live code/explanation editor, and post-submission AI evaluation card with progress bars, strengths, improvements, and benchmark solution summaries.
  - Features session completion celebration card summarizing overall performance.

### 3. Dynamic Dashboard Integration
- `GET /api/v1/dashboard` incorporates completed mock interview scores into the candidate readiness score and displays mock interviews in the recent activity timeline.

---

## 14. Master Verification Suite Results (15 / 15 Checks Passed - 100%)

The master automated integration test (`backend/scratch/test-master-suite.js`) was executed covering all 8 pillars of AlignPrep:
1. `GET /api/v1/health`: **PASS** (MongoDB connected)
2. `GET /`: **PASS** (10 registered service endpoints)
3. `POST /api/v1/auth/register`: **PASS** (JWT issued)
4. `GET /api/v1/auth/me`: **PASS** (Session validated)
5. `PUT /api/v1/auth/profile`: **PASS** (Target company & role updated)
6. `GET /api/v1/placement/companies`: **PASS** (103 recruiters / 128 roles loaded)
7. `GET /api/v1/placement/company/nutanix`: **PASS** (22 LPA CTC, pp. 3–4 cited)
8. `POST /api/v1/ai/chat` (Grounded query): **PASS** (Cites Nutanix SRE, confidence 0.75)
9. `POST /api/v1/ai/chat` (Out-of-domain query): **PASS** (`insufficient_context: true`, zero hallucination)
10. `POST /api/v1/jd/analyze`: **PASS** (Mandatory skills extracted and saved)
11. `POST /api/v1/preparation/generate`: **PASS** (7-day tailored roadmap generated)
12. `PATCH /api/v1/preparation/:id/tasks/:taskId`: **PASS** (Task completed, progress updated)
13. `POST /api/v1/interview/start`: **PASS** (Personalized session initialized)
14. `POST /api/v1/interview/sessions/:id/evaluate`: **PASS** (AI rubric evaluated with score breakdown)
15. `GET /api/v1/dashboard`: **PASS** (Live metrics aggregated from MongoDB)

- **Frontend Production Build**: `npm run build` completed cleanly (1,656 modules transformed, 0 errors in 12.05s).
- **Audit Checks Status**: **24 / 24 Checks Passed (100% Complete)**.

---

## 15. Real Compiler Execution & Test-Case Validation Engine (Judge0 Integration)

The mock interview answer evaluation logic was updated to integrate a real sandboxed compiler and code execution engine (Judge0), resolving the issue where questions could previously receive scores without submitting executable code.

### 1. Mandatory Code Submission & Input Guardrails
- **Validation**: Submitting empty or whitespace-only code is strictly rejected with HTTP 400.
- **Error Response**: `"Please write and submit your code first."`
- **Enforcement**: Questions are never evaluated or marked correct without valid code submission.

### 2. Sandboxed Real Compiler & Execution Architecture
- **Service**: Integrated Judge0 API (`backend/src/utils/codeExecutor.js`) supporting Java (JDK 17 / OpenJDK 13), Python 3, C++ (GCC), and JavaScript (Node.js).
- **Security**: User code is never executed directly on the application host or Node.js runtime. All executions run in sandboxed Judge0 worker environments with strict limits:
  - CPU Time Limit: 5 seconds.
  - Wall Time Limit: 10 seconds.
  - Memory Limit: 256,000 KB (256 MB).
- **Configuration**: Managed via `JUDGE0_API_URL`, `JUDGE0_API_KEY`, and `JUDGE0_API_HOST` in `backend/.env`.

### 3. Test-Case Validation & Evaluation Rules
- **Accepted**: Code compiles, executes within time/memory limits, and produces exact outputs matching all test cases (`overallScore: 100`, `passed: true`).
- **Wrong Answer**: Code compiles and executes, but output fails on one or more test cases (`passed: false`, score scaled to passed fraction).
- **Compilation Error**: Code fails `javac` compilation (`passed: false`, `overallScore: 0`, compiler errors returned in `compileOutput`).
- **Runtime Error**: Code throws exceptions (e.g., `ArithmeticException`, `NullPointerException`) during execution (`passed: false`, `overallScore: 0`, stderr returned in `runtimeError`).
- **Time Limit Exceeded**: Code exceeds CPU time allocation (`passed: false`, `overallScore: 0`).
- **Security Privacy**: Hidden test cases and expected outputs are never exposed to the frontend; only pass/fail status is returned for hidden test cases.

### 4. Dual-Track Compatibility (Coding vs. Theory)
- **Coding Rounds (Technical DSA)**: Run through the real compiler and test-case suite. An answer is never marked correct based on AI or static mocks.
- **Theory & Behavioral Rounds (Core CS / STAR)**: Evaluated against conceptual rubrics and keyword structures without forcing compiler execution.

### 5. Verification Test Suite Results (`backend/scratch/test-compiler-evaluation.js`)
- Test 1: User Registration — **PASS**
- Test 2: Session Initialization (Juspay SDE-1) — **PASS**
- Test 3: Mandatory Submission (Empty Code Rejected) — **PASS** (`HTTP 400`, `"Please write and submit your code first."`)
- Test 4: Invalid Java Code (Compilation Error via Judge0) — **PASS** (`status: "Compilation Error"`, `passed: false`, `score: 0%`)
- Test 5: Incorrect Logic (Wrong Answer via Judge0) — **PASS** (`status: "Wrong Answer"`, `passed: false`, `0/4 test cases passed`)
- Test 6: Fully Correct Solution (Accepted via Judge0) — **PASS** (`status: "Accepted"`, `passed: true`, `score: 100%`, `4/4 test cases passed`)
- Test 7: Security: Hidden Test Cases Privacy — **PASS** (Inputs and expected outputs suppressed for candidate)
- Test 8: Theory Question Evaluation Compatibility — **PASS** (`score: 81%`)
- **Suite Result**: **8 / 8 Checks Passed (100%)**.
