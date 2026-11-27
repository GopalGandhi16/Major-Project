# AlignPrep AI — Project Work Summary & Progress Report

> **Project Name:** AlignPrep AI — AI Placement & Career Intelligence Platform  
> **Repository Root:** `E:\Major-Project`  
> **Architecture:** Decoupled Full-Stack Architecture (React + Vite Frontend & Node.js + Express + MongoDB Backend)  
> **Status:** Phase 1 (Frontend Foundation) & Phase 2 Sprints 1, 2, 3 & 4 **Completed & Verified**

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [High-Level System Architecture](#2-high-level-system-architecture)
3. [Phase 1: Frontend Foundation & Design System](#3-phase-1-frontend-foundation--design-system)
4. [Phase 2 — Sprint 1: Backend Architecture & Auth System](#4-phase-2--sprint-1-backend-architecture--auth-system)
5. [Phase 2 — Sprint 2: Real PDF Parsing, Resume Intelligence & Profile Management](#5-phase-2--sprint-2-real-pdf-parsing-resume-intelligence--profile-management)
6. [Phase 2 — Sprint 3: Job Description Intelligence Engine](#6-phase-2--sprint-3-job-description-intelligence-engine)
7. [Phase 2 — Sprint 4: Algorithmic Skill-Gap & Competency Benchmark Engine](#7-phase-2--sprint-4-algorithmic-skill-gap--competency-benchmark-engine)
8. [Testing, Security & Verification](#8-testing-security--verification)
9. [Directory & File Structure](#9-directory--file-structure)
10. [Setup & Running Instructions](#10-setup--running-instructions)
11. [Upcoming Roadmap (Phase 2 Sprints 5+)](#11-upcoming-roadmap-phase-2-sprints-5)

---

## 1. Executive Summary

**AlignPrep AI** is an intelligent placement readiness and career intelligence platform designed for university students preparing for software engineering and technical placement drives. The platform bridges the gap between candidate qualifications and hiring requirements through resume analysis, job description benchmarking, skill-gap analysis, company-specific intelligence, customized roadmaps, and AI mock interviews.

To date, the platform has completed:
* **Phase 1:** Complete desktop-first, responsive React UI built with Vite, Tailwind CSS, and Lucide Icons across all public and protected routes.
* **Phase 2 — Sprint 1:** Node.js/Express REST backend connected to MongoDB (`alignprep_db`), featuring JWT authentication, bcrypt password hashing, input validation, and centralized error handling.
* **Phase 2 — Sprint 2:** Real end-to-end PDF resume upload, strict format/size validation, binary magic number inspection, real text extraction via `pdf-parse`, a 100+ placement skill taxonomy, section-aware project/education extraction, heuristic Resume Quality Scoring, MongoDB persistence, and full frontend-backend integration.
* **Phase 2 — Sprint 3:** Job Description Intelligence Engine extracting role, mandatory vs. preferred skills, responsibilities, eligibility criteria, experience, CGPA cutoffs, and OA patterns without inventing missing data.
* **Phase 2 — Sprint 4:** Algorithmic Skill-Gap Engine comparing candidate resume data against saved JD requirements, producing matched skills with project evidence, missing critical/secondary skills, weak skill alerts, and a transparent deterministic match score (70% mandatory + 30% preferred).

---

## 2. High-Level System Architecture

```mermaid
flowchart TD
    subgraph Frontend ["Frontend (React 18 + Vite) - Port 3000"]
        UI[Tailwind CSS SaaS UI]
        Router[React Router DOM]
        AuthCtx[AuthContext & ProtectedRoute]
        APIClient[Axios Client with JWT Interceptors]
    end

    subgraph Backend ["Backend (Node.js + Express) - Port 5000"]
        CORS[CORS & Security Middleware]
        AuthCtrl[Auth Controller & JWT Engine]
        ResumeCtrl[Resume Controller & History Manager]
        JDCtrl[JD Intelligence Controller]
        SkillGapCtrl[Skill Gap Analysis Controller]
        Parser[Resume & JD Parser Utilities]
        Engine[Skill Gap Comparison Engine]
    end

    subgraph Storage ["MongoDB Storage (alignprep_db)"]
        Users[(Users Collection)]
        Resumes[(Resumes Collection)]
        JDs[(JobDescriptions Collection)]
        SkillGaps[(SkillGaps Collection)]
    end

    UI --> Router
    Router --> AuthCtx
    AuthCtx --> APIClient
    APIClient -- HTTP / REST API --> CORS
    CORS --> AuthCtrl
    CORS --> ResumeCtrl
    CORS --> JDCtrl
    CORS --> SkillGapCtrl
    ResumeCtrl --> Resumes
    JDCtrl --> Parser
    JDCtrl --> JDs
    SkillGapCtrl --> Engine
    Engine --> Resumes
    Engine --> JDs
    SkillGapCtrl --> SkillGaps
    AuthCtrl --> Users
```

---

## 3. Phase 1: Frontend Foundation & Design System

* **Design Philosophy:** Minimal, accessible, corporate SaaS aesthetic suitable for a major final-year university engineering project and real-world placement product.
* **Reusable UI Components:** `Button`, `Card`, `Badge`, `Input`, `Modal`, `ProgressBar`, `Select`, `Textarea`.
* **Public & Protected Route Hierarchy:**
  * Public: `/`, `/login`, `/register`.
  * Protected: `/app/dashboard`, `/app/profile`, `/app/resume`, `/app/job-description`, `/app/skill-gap`, `/app/companies`, `/app/preparation`, `/app/interview`, `/app/settings`.

---

## 4. Phase 2 — Sprint 1: Backend Architecture & Auth System

* **Server Setup:** Express ES modules mounted under `/api/v1`.
* **Database Connection:** Mongoose persistent connection to `mongodb://127.0.0.1:27017/alignprep_db`.
* **Security & Auth:** JWT tokens (`Bearer <token>`), `bcryptjs` password hashing, pre-save hooks, and `protect` middleware.
* **Endpoints:**
  * `POST /api/v1/auth/register`
  * `POST /api/v1/auth/login`
  * `GET /api/v1/auth/me`
  * `GET /api/v1/health`

---

## 5. Phase 2 — Sprint 2: Real PDF Parsing, Resume Intelligence & Profile Management

* **Multer Upload Pipeline:** Secure non-public storage in `uploads/resumes/` with random filenames, 5MB limit, MIME check, and binary `%PDF-` header verification.
* **Parsing Engine:** `pdf-parse` v2 (`PDFParse` class), OCR requirement error on scanned/image-only PDFs, and 100+ placement skills taxonomy.
* **Quality Audit:** Evidence-based heuristic Resume Quality Score (0–100) with strengths and actionable improvements.
* **Endpoints:**
  * `POST /api/v1/resume/upload`
  * `GET /api/v1/resume/latest`
  * `GET /api/v1/resume/:id`
  * `PUT /api/v1/auth/profile`

---

## 6. Phase 2 — Sprint 3: Job Description Intelligence Engine

Sprint 3 enables authenticated students to paste raw job postings and extract recruitment criteria with zero synthetic hallucination.

### 6.1 JD Data Model (`backend/src/models/JobDescription.js`)
* `user`: Mongoose `ObjectId` referencing the authenticated user.
* `company`: String (e.g. 'Juspay', 'Amazon').
* `role`: String (e.g. 'SDE-1 Backend').
* `rawContent`: String containing original posted text.
* `extractedRequirements`:
  * `roleTitle`: String
  * `companyName`: String
  * `experience`: String (or `null` if not specified in text)
  * `cgpaCutoff`: String (or `null` if not specified in text)
  * `eligibleDegrees`: Array of strings (e.g. B.Tech / B.E.)
  * `eligibleBatches`: Array of strings (e.g. 2024, 2025)
  * `mustHaveSkills`: Array of mandatory technical skills
  * `goodToHaveSkills`: Array of preferred / secondary skills
  * `responsibilities`: Array of key job responsibilities
  * `primaryDomain`: Classified domain (Backend, Frontend, Full-Stack, etc.)
  * `oaFormat`: Online assessment format (or `null` if not specified)
* Index: `{ user: 1, createdAt: -1 }` with `toSafeObject()` serialization.

### 6.2 Parsing Logic (`backend/src/utils/jdParser.js`)
* Section-aware extraction recognizing Requirements, Preferred, Responsibilities, Eligibility, and Assessment sections.
* Leverages shared 100+ placement skill taxonomy with boundary-safe regexes to separate mandatory vs. preferred skills.
* Strict nullability: never invents missing criteria. If CGPA or experience is omitted from the posting, `cgpaCutoff` and `experience` are returned as `null`.

### 6.3 REST Endpoints (`backend/src/routes/jdRoutes.js`)
* `POST /api/v1/jd/analyze`: Validates input length (minimum 25 characters), parses text, and saves to MongoDB.
* `GET /api/v1/jd`: Lists authenticated user's saved JDs sorted by latest first.
* `GET /api/v1/jd/:id`: Retrieves a single JD document; enforces user ownership (403 Forbidden for cross-user access).
* `DELETE /api/v1/jd/:id`: Deletes a saved JD document with ownership enforcement.

### 6.4 Frontend Integration (`Frontend/src/pages/JobDescription/JobDescriptionPage.jsx`)
* Fetches user's saved JDs on mount and renders them in "Saved Job Descriptions".
* Real-time analysis submission via `apiService.analyzeJobDescription()`.
* View, select, and delete functionality for saved JDs.
* Displays role, eligibility, mandatory skills, preferred skills, responsibilities, and OA pattern with clear indicators when criteria was not specified in the posting.
* One-click "Run Skill Gap Analysis" navigation passing `?jdId=<id>`.

---

## 7. Phase 2 — Sprint 4: Algorithmic Skill-Gap & Competency Benchmark Engine

Sprint 4 deterministically compares a candidate's latest parsed resume against a chosen job description.

### 7.1 Skill Gap Model (`backend/src/models/SkillGap.js`)
* References: `user`, `resume`, `jobDescription`.
* `targetCompany`: String
* `targetRole`: String
* `overallReadinessScore`: Number (0–100)
* `scoringMethodology`: Documented transparent formula statement.
* `matchedSkills`: Array of `{ name, category, studentLevel, requiredLevel, status, evidence }`.
* `missingCriticalSkills`: Array of `{ name, category, priority, gap, requiredLevel, impact }`.
* `missingPreferredSkills`: Array of `{ name, category, priority, gap, requiredLevel }`.
* `weakSkills`: Array of `{ name, category, studentLevel, requiredLevel, priority, recommendation }`.
* `priorityActionPlan`: Array of `{ id, urgency, category, topic, description, estimatedHours }`.
* `competencyComparison`: Array of `{ name, current, required }`.

### 7.2 Deterministic Scoring Methodology (`backend/src/utils/skillGapEngine.js`)
* **Transparent Formula:**
  $$\text{Score} = \text{round}\left( \frac{\text{Matched Required}}{\text{Total Required}} \times 70\% + \frac{\text{Matched Preferred}}{\text{Total Preferred}} \times 30\% \right)$$
* Clearly documented: `"Deterministic weighted match: 70% mandatory technical requirements + 30% preferred skills. Evidence mapped from verified skills, projects, and work experience. This is a heuristic alignment benchmark, not an official hiring guarantee."`
* **Evidence Tracing:** Links verified resume skills to specific project implementations (e.g. `"Listed in verified technical skills • Demonstrated in project: 'Distributed Payment Orchestrator'"`).
* **Defensive Edge Handling:**
  * Rejects request with 400 Bad Request if user has no parsed resume.
  * Rejects request with 422 Unprocessable Entity if target JD contains 0 technical skills.

### 7.3 REST Endpoints (`backend/src/routes/skillGapRoutes.js`)
* `POST /api/v1/skill-gap/analyze`: Generates and persists skill gap analysis for specified `jdId`.
* `GET /api/v1/skill-gap/latest`: Fetches the user's latest analysis (optional query `?jdId=...`).
* `GET /api/v1/skill-gap/history`: Fetches analysis history for user.
* `GET /api/v1/skill-gap/:id`: Retrieves specific analysis with ownership verification (403 Forbidden).

### 7.4 Frontend Integration (`Frontend/src/pages/SkillGap/SkillGapPage.jsx`)
* Interactive target JD dropdown selector populated from user's saved JDs.
* Handles missing resume state with prompt to `/app/resume`.
* Handles missing JD state with prompt to `/app/job-description`.
* 3-column display: Matched Skills (with project evidence), Weak/Needs Focus, and Missing Critical.
* Urgent Priority Action Plan with estimated study hours.
* Competency progress visualizer showing student proficiency vs. target threshold.

---

## 8. Testing, Security & Verification

### 8.1 Automated Test Execution Results

Two dedicated automated test suites were executed against the live backend and MongoDB database:

#### Sprint 2 Test Suite (`backend/scratch/test-resume-suite.mjs`):
* **Status:** 12/12 Passed (100%)
* Covers PDF upload, size limits, binary magic number check, text parsing, empty PDF rejection, quality scoring, user isolation, and MongoDB persistence.

#### Sprint 3 & Sprint 4 Test Suite (`backend/scratch/test-sprint3-sprint4.mjs`):
* **Status:** 13/13 Passed (100%)

```
====================================================
 AlignPrep AI - Sprint 3 & Sprint 4 Test Suite
====================================================

✓ Connected to MongoDB: mongodb://127.0.0.1:27017/alignprep_db
✓ Test HTTP server listening on http://127.0.0.1:5566

TEST 1: Analyze valid Job Description and extract requirements
  PASS: Extracted role "SDE-1 Backend", CGPA "7.5+ CGPA", Exp "Fresher".
  PASS: Must-Have skills: [Java, SQL, Data Structures & Algorithms, Database Management Systems (DBMS), Operating Systems (OS), Concurrency & Multi-threading].
  PASS: Good-To-Have skills: [Spring Boot, Microservices, Apache Kafka, Redis, Docker, Kubernetes].

TEST 2: Missing requirements handling (never invent missing fields)
  PASS: Missing CGPA, experience, and OA format strictly returned null (not invented).

TEST 3: Invalid input rejection (empty or short JD text)
  PASS: Rejected short JD with 400 Bad Request.

TEST 4: List user JDs and get single JD by ID
  PASS: Listed 2 JDs and retrieved JD cleanly.

TEST 5: Cross-user isolation on JD access (User B requesting User A JD)
  PASS: User B blocked from accessing User A JD with 403 Forbidden.

TEST 6: Delete JD and verify deletion
  PASS: JD deleted successfully and confirmed 404 on subsequent lookup.

TEST 7: Generate Skill Gap Analysis (User A resume vs Juspay JD)
  PASS: Generated Skill Gap Analysis (Score: 80%, Matched: 8, Action Plan Items: 3).
  PASS: Project evidence captured: "Listed in verified technical skills • Demonstrated in project: "Distributed Payment Orchestrator"".

TEST 8: Verify transparent match score methodology
  PASS: Scoring methodology documented: 70% mandatory + 30% preferred.

TEST 9: Missing resume handling (User B attempts skill gap without resume)
  PASS: Rejected skill gap with 400 Bad Request when resume is missing.

TEST 10: Insufficient JD handling (JD with 0 extractable skills)
  PASS: Rejected skill gap with 422 when JD has no skills.

TEST 11: Retrieve latest skill gap and history list
  PASS: Retrieved latest skill gap and verified history list.

TEST 12: Skill gap cross-user isolation (User B accessing User A skill gap)
  PASS: User B blocked from accessing User A skill gap report with 403 Forbidden.

TEST 13: Unauthorized access rejection (no token)
  PASS: Protected endpoints correctly rejected unauthenticated requests with 401 Unauthorized.

====================================================
 Sprint 3 & Sprint 4 Test Suite: 13/13 Passed (100%)
====================================================
```

### 8.2 Frontend Production Build
```bash
npm run build
✓ 1658 modules transformed.
✓ built in 14.43s (0 errors)
```

---

## 9. Directory & File Structure

```
Major-Project/
├── PROJECT_WORK_DONE.md               # Complete Project Work Summary
├── backend/                           # Node.js + Express Backend
│   ├── uploads/resumes/               # Secure, non-public resume storage
│   ├── scratch/                       # Test & verification suites
│   │   ├── test-pdf-generator.mjs     # In-memory synthetic PDF generator
│   │   ├── test-resume-suite.mjs      # Sprint 2 test suite (12 tests)
│   │   └── test-sprint3-sprint4.mjs   # Sprint 3 & 4 test suite (13 tests)
│   └── src/
│       ├── server.js                  # Entry point & port binding
│       ├── app.js                     # Express app setup & route mounting
│       ├── models/
│       │   ├── User.js                # User model & bcrypt hooks
│       │   ├── Resume.js              # Resume model & safe serialization
│       │   ├── JobDescription.js      # JobDescription model (Sprint 3)
│       │   └── SkillGap.js            # SkillGap analysis model (Sprint 4)
│       ├── controllers/
│       │   ├── authController.js      # Auth & Profile controller
│       │   ├── resumeController.js    # PDF upload & resume controller
│       │   ├── jdController.js        # JD Intelligence controller (Sprint 3)
│       │   └── skillGapController.js  # Skill Gap controller (Sprint 4)
│       ├── routes/
│       │   ├── healthRoutes.js        # Health route
│       │   ├── authRoutes.js          # Auth routes
│       │   ├── resumeRoutes.js        # Resume routes
│       │   ├── jdRoutes.js            # JD routes (/api/v1/jd)
│       │   └── skillGapRoutes.js      # Skill Gap routes (/api/v1/skill-gap)
│       └── utils/
│           ├── resumeParser.js        # PDF parser & 100+ skill taxonomy
│           ├── jdParser.js            # JD section & requirement extractor
│           └── skillGapEngine.js      # Deterministic comparison engine
└── Frontend/                          # React + Vite Frontend
    └── src/
        ├── services/api.js            # Centralized API client (auth, resume, jd, skillGap)
        └── pages/
            ├── Resume/ResumePage.jsx          # Live Resume Intelligence
            ├── Profile/ProfilePage.jsx        # Live Student Profile
            ├── JobDescription/JobDescriptionPage.jsx # Live JD Intelligence (Sprint 3)
            └── SkillGap/SkillGapPage.jsx      # Live Skill Gap Benchmark (Sprint 4)
```

---

## 10. Setup & Running Instructions

### 10.1 Running the Backend
1. In `backend`:
   ```powershell
   npm run dev
   # Runs on http://localhost:5000
   ```
2. Running automated test suites:
   ```powershell
   node scratch/test-resume-suite.mjs
   node scratch/test-sprint3-sprint4.mjs
   ```

### 10.2 Running the Frontend
1. In `Frontend`:
   ```powershell
   npm run dev
   # Runs on http://localhost:3000
   ```
2. Building for production:
   ```powershell
   npm run build
   ```

---

## 11. Upcoming Roadmap (Phase 2 Sprints 5+)

* **Sprint 5: Company Placement Intelligence Dossiers**
  * Dynamic company hiring patterns (Juspay, Amazon, Google, Microsoft, etc.) stored in MongoDB.
  * Round-by-round breakdown and previous technical question catalog.
* **Sprint 6: Dynamic Preparation Roadmap Generator**
  * Generation of 15-day / 30-day tailored preparation roadmaps based on identified skill gaps.
* **Sprint 7: AI/RAG Service Integration**
  * Python FastAPI sidecar service with sentence-transformer embeddings, vector database (Chroma/FAISS), and LLM question answering for personalized mock interviews.
