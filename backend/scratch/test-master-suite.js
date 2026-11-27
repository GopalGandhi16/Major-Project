/**
 * Master System Integration & Regression Suite for AlignPrep AI
 * Covers all 8 Core Functional Pillars
 */
import http from 'http';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';

async function runMasterSuite() {
  console.log('================================================================');
  console.log('AlignPrep AI — Master System Integration & Verification Suite');
  console.log('================================================================\n');

  await connectDB();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const BASE_URL = `http://127.0.0.1:${port}/api/v1`;
  const ROOT_URL = `http://127.0.0.1:${port}`;

  let passed = 0;
  let failed = 0;

  function report(pillar, name, isPass, detail = '') {
    if (isPass) {
      passed++;
      console.log(`[PASS] [${pillar}] ${name} ${detail ? '(' + detail + ')' : ''}`);
    } else {
      failed++;
      console.log(`[FAIL] [${pillar}] ${name} ${detail ? '(' + detail + ')' : ''}`);
    }
  }

  async function apiFetch(url, options = {}) {
    const fullUrl = url.startsWith('http') ? url : `${BASE_URL}${url}`;
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const res = await fetch(fullUrl, { ...options, headers });
    const data = await res.json().catch(() => null);
    return { status: res.status, ok: res.ok, data };
  }

  try {
    // PILLAR 1: ROOT & HEALTH
    const health = await apiFetch('/health');
    report(
      'PILLAR 1: Health',
      'GET /api/v1/health',
      health.status === 200 && health.data?.database?.connected === true,
      `Status: ${health.data?.database?.status}`
    );

    const root = await apiFetch(`${ROOT_URL}/`);
    report(
      'PILLAR 1: Health',
      'GET / (Root Service Descriptor)',
      root.status === 200 && Boolean(root.data?.endpoints?.interview),
      `Found endpoints: ${Object.keys(root.data?.endpoints || {}).join(', ')}`
    );

    // PILLAR 2: AUTH & PROFILE
    const userEmail = `master_test_${Date.now()}@alignprep.com`;
    const reg = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Master Candidate',
        email: userEmail,
        password: 'Password123!',
        targetCompany: 'Nutanix',
        degree: 'B.Tech CSE',
        cgpa: 8.8,
      }),
    });
    const token = reg.data?.token;
    report('PILLAR 2: Auth', 'POST /auth/register', reg.status === 201 && Boolean(token));

    const me = await apiFetch('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    report('PILLAR 2: Auth', 'GET /auth/me', me.status === 200 && me.data?.user?.email === userEmail);

    const profileUpdate = await apiFetch('/auth/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        targetCompany: 'Schneider Electric',
        targetRole: 'Graduate Engineer Trainee',
      }),
    });
    report(
      'PILLAR 2: Auth',
      'PUT /auth/profile',
      profileUpdate.status === 200 && profileUpdate.data?.user?.targetCompany === 'Schneider Electric'
    );

    // PILLAR 3: RECRUITER & PLACEMENT CATALOG (103 recruiters / 128 roles)
    const companies = await apiFetch('/placement/companies');
    report(
      'PILLAR 3: Catalog',
      'GET /placement/companies (103 recruiters)',
      companies.status === 200 && companies.data?.totalCatalogCompanies >= 100,
      `Loaded ${companies.data?.totalCatalogCompanies} companies, ${companies.data?.totalCatalogRoles} roles`
    );

    const nutanixProfile = await apiFetch('/placement/company/nutanix');
    report(
      'PILLAR 3: Catalog',
      'GET /placement/company/nutanix',
      nutanixProfile.status === 200 && nutanixProfile.data?.data?.name === 'Nutanix',
      `Role: ${nutanixProfile.data?.data?.role || 'N/A'}, CTC: ${nutanixProfile.data?.data?.ctc || 'N/A'}`
    );

    // PILLAR 4: RAG RETRIEVAL & AI CHATBOT
    const chatNutanix = await apiFetch('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({
        question: 'What is the eligibility criteria for Nutanix?',
      }),
    });
    report(
      'PILLAR 4: RAG Chat',
      'POST /ai/chat (Grounded Question)',
      chatNutanix.status === 200 && Boolean(chatNutanix.data?.answer) && chatNutanix.data?.sources?.length > 0,
      `Sources: ${chatNutanix.data?.sources?.length}, Confidence: ${chatNutanix.data?.confidence}`
    );

    const chatCookie = await apiFetch('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({
        question: 'How do you bake sourdough chocolate chip cookies?',
      }),
    });
    report(
      'PILLAR 4: RAG Chat',
      'POST /ai/chat (Zero-Hallucination Out-of-Domain)',
      chatCookie.status === 200 && chatCookie.data?.insufficient_context === true,
      `insufficient_context: ${chatCookie.data?.insufficient_context}`
    );

    // PILLAR 5: JD INTELLIGENCE & PARSER
    const jdAnalyze = await apiFetch('/jd/analyze', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        company: 'Schneider Electric',
        role: 'Graduate Engineer Trainee',
        rawContent: `Job Title: Graduate Engineer Trainee
Company: Schneider Electric
Required Technical Skills:
- C++ and Object Oriented Programming
- Linux OS and Embedded Systems
- Python scripting
- Git version control
Eligibility: Minimum 7.0 CGPA, B.Tech Electrical or Computer Science.`,
      }),
    });
    const jdId = jdAnalyze.data?.data?.id || jdAnalyze.data?.data?._id;
    report(
      'PILLAR 5: JD Parser',
      'POST /jd/analyze',
      jdAnalyze.status === 201 && Boolean(jdId),
      `Skills: ${jdAnalyze.data?.data?.extractedRequirements?.mustHaveSkills?.join(', ')}`
    );

    // PILLAR 6: PREPARATION ROADMAP SPRINTS (Phase 10)
    const sprintGen = await apiFetch('/preparation/generate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        company: 'Schneider Electric',
        role: 'Graduate Engineer Trainee',
        days: 7,
        level: 'Intermediate',
      }),
    });
    const planId = sprintGen.data?.data?._id || sprintGen.data?.data?.id;
    const firstTaskId = sprintGen.data?.data?.dailyRoadmap?.[0]?.tasks?.[0]?.id;
    report(
      'PILLAR 6: Preparation',
      'POST /preparation/generate (7-Day Sprint)',
      sprintGen.status === 201 && sprintGen.data?.data?.dailyRoadmap?.length === 7,
      `Plan ID: ${planId}, Tasks: ${sprintGen.data?.data?.totalTasks}`
    );

    if (planId && firstTaskId) {
      const toggleTask = await apiFetch(`/preparation/${planId}/tasks/${firstTaskId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      report(
        'PILLAR 6: Preparation',
        'PATCH /preparation/:id/tasks/:taskId (Toggle Task)',
        toggleTask.status === 200 && toggleTask.data?.data?.completedTasks >= 1,
        `Progress: ${toggleTask.data?.data?.progressPercentage}%`
      );
    }

    // PILLAR 7: AI MOCK INTERVIEW SIMULATOR (Phase 11)
    const interviewStart = await apiFetch('/interview/start', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        company: 'Schneider Electric',
        role: 'Graduate Engineer Trainee',
        interviewType: 'Technical DSA',
        difficulty: 'Medium',
        questionCount: 3,
      }),
    });
    const interviewSessionId = interviewStart.data?.data?._id || interviewStart.data?.data?.id;
    const interviewQ1 = interviewStart.data?.data?.questions?.[0];
    report(
      'PILLAR 7: Mock Interview',
      'POST /interview/start',
      interviewStart.status === 201 && Boolean(interviewSessionId),
      `Session ID: ${interviewSessionId}, Questions: ${interviewStart.data?.data?.questions?.length}`
    );

    if (interviewSessionId && interviewQ1) {
      const interviewEval = await apiFetch(`/interview/sessions/${interviewSessionId}/evaluate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          questionId: interviewQ1.questionId,
          userAnswer:
            'Implemented a Circular Ring Buffer with head and tail pointers. Time complexity is O(1) for push and pop operations. Edge cases: handled buffer full overwrite and empty buffer conditions with volatile pointer synchronization.',
        }),
      });
      const evalScore = interviewEval.data?.data?.evaluation?.overallScore;
      report(
        'PILLAR 7: Mock Interview',
        'POST /interview/sessions/:id/evaluate',
        interviewEval.status === 200 && evalScore !== undefined,
        `Evaluated Score: ${evalScore}%`
      );
    }

    // PILLAR 8: DYNAMIC DASHBOARD AGGREGATION (Phase 9)
    const dashboard = await apiFetch('/dashboard', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const dData = dashboard.data?.data;
    const isDashboardLive =
      dashboard.status === 200 &&
      dData?.catalog?.totalCompanies >= 100 &&
      dData?.preparation?.totalPlans >= 1 &&
      dData?.interview?.totalSessions >= 1 &&
      dData?.recentActivities?.length >= 2;

    report(
      'PILLAR 8: Dashboard',
      'GET /dashboard (Live Aggregated MongoDB Metrics)',
      isDashboardLive,
      `Readiness: ${dData?.readinessScore}%, Activities: ${dData?.recentActivities?.length}, Total Plans: ${dData?.preparation?.totalPlans}`
    );

    console.log('\n================================================================');
    console.log(`MASTER SUITE RESULTS: ${passed} PASSED, ${failed} FAILED (Total: ${passed + failed})`);
    console.log('================================================================');

    server.close();
    await mongoose.connection.close();

    if (failed > 0) process.exit(1);
  } catch (err) {
    console.error('Master Suite Error:', err);
    server.close();
    await mongoose.connection.close();
    process.exit(1);
  }
}

runMasterSuite();
