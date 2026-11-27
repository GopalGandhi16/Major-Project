/**
 * Comprehensive Automated Verification Suite for Phase 11: AI Mock Interview Simulator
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

async function runTests() {
  console.log('====================================================');
  console.log('AlignPrep AI — Phase 11: AI Mock Interview Test Suite');
  console.log('====================================================\n');

  // 1. Connect to MongoDB
  await connectDB();

  // 2. Start in-process server on ephemeral port for reliable sandbox execution
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const BASE_URL = `http://127.0.0.1:${port}/api/v1`;
  console.log(`Server running for tests at ${BASE_URL}\n`);

  let passed = 0;
  let failed = 0;

  function report(name, isPass, detail = '') {
    if (isPass) {
      passed++;
      console.log(`[PASS] ${name} ${detail ? '(' + detail + ')' : ''}`);
    } else {
      failed++;
      console.log(`[FAIL] ${name} ${detail ? '(' + detail + ')' : ''}`);
    }
  }

  // Helper fetch with JSON headers
  async function apiFetch(endpoint, options = {}) {
    const url = `${BASE_URL}${endpoint}`;
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => null);
    return { status: res.status, ok: res.ok, data };
  }

  try {
    // 1. Authenticate Primary User A
    const userAEmail = `interview_test_user_a_${Date.now()}@example.com`;
    const regResA = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Interview Candidate A',
        email: userAEmail,
        password: 'Password123!',
        targetCompany: 'Nutanix',
        degree: 'B.Tech CSE',
        cgpa: 8.5,
      }),
    });

    const tokenA = regResA.data?.token;
    report('1. Register Primary User A', regResA.status === 201 && Boolean(tokenA), `Email: ${userAEmail}`);

    // 2. Authenticate User B (for IDOR check)
    const userBEmail = `interview_test_user_b_${Date.now()}@example.com`;
    const regResB = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Interview Candidate B',
        email: userBEmail,
        password: 'Password123!',
        targetCompany: 'Juspay',
      }),
    });
    const tokenB = regResB.data?.token;
    report('2. Register User B (IDOR Check)', regResB.status === 201 && Boolean(tokenB));

    // 3. Start Mock Interview Session for Nutanix
    const startRes = await apiFetch('/interview/start', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({
        company: 'Nutanix',
        role: 'SRE Role - Intern',
        interviewType: 'Technical DSA',
        difficulty: 'Hard',
        questionCount: 3,
      }),
    });

    const sessionA = startRes.data?.data;
    const sessionId = sessionA?._id;
    report(
      '3. POST /interview/start (Nutanix SRE)',
      startRes.status === 201 && sessionA?.questions?.length === 3,
      `Session ID: ${sessionId}, Questions: ${sessionA?.questions?.length}`
    );

    // 4. Verify Question Content & Alignment
    const q1 = sessionA?.questions?.[0];
    const isTailored = q1?.title && q1?.prompt && q1?.category;
    report(
      '4. Verify Generated Interview Questions',
      Boolean(isTailored),
      `Q1: ${q1?.title} (${q1?.category}, ${q1?.difficulty})`
    );

    // 5. GET /interview/sessions (List sessions for User A)
    const listRes = await apiFetch('/interview/sessions', {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    report(
      '5. GET /interview/sessions',
      listRes.status === 200 && listRes.data?.count >= 1,
      `Found ${listRes.data?.count} session(s)`
    );

    // 6. GET /interview/sessions/:id
    const getRes = await apiFetch(`/interview/sessions/${sessionId}`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    report(
      '6. GET /interview/sessions/:id',
      getRes.status === 200 && getRes.data?.data?.company === 'Nutanix'
    );

    // 7. Security: IDOR Protection (User B attempts to read User A's session)
    const idorReadRes = await apiFetch(`/interview/sessions/${sessionId}`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    report(
      '7. IDOR Protection on GET session',
      idorReadRes.status === 403,
      `Expected 403 Forbidden, got ${idorReadRes.status}`
    );

    // 8. Submit Answer for Q1 and Run AI Evaluation
    const sampleAnswer = `
/*
Solution: In-Memory Distributed Metadata LRU Cache with Expiration
Approach: We combine a Hash Map with a Doubly Linked List for O(1) LRU eviction,
and a Min-Heap PriorityQueue ordered by expiration timestamp for lazy/eager TTL eviction.

Time Complexity:
- get(blockId): O(1) average lookup and node relocation in DLL.
- put(blockId, value, ttlSeconds): O(log K) to insert into expiration heap and O(1) in DLL.
- evictExpired(): O(M log K) where M is expired nodes.

Space Complexity: O(C) where C is cache capacity.
Edge Cases: Handled null keys, negative TTL values, and cache capacity of 0.
*/

class DistributedBlockCache {
    private final int capacity;
    private final Map<Integer, Node> map;
    private final PriorityQueue<Node> expiryHeap;

    public DistributedBlockCache(int capacity) {
        if (capacity <= 0) throw new IllegalArgumentException("Capacity must be positive");
        this.capacity = capacity;
        this.map = new HashMap<>();
        this.expiryHeap = new PriorityQueue<>((a, b) -> Long.compare(a.expiry, b.expiry));
    }

    public synchronized int get(int blockId) {
        evictExpired();
        Node node = map.get(blockId);
        if (node == null) return -1;
        moveToHead(node);
        return node.value;
    }
}
    `.trim();

    const evalRes = await apiFetch(`/interview/sessions/${sessionId}/evaluate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({
        questionId: q1.questionId,
        userAnswer: sampleAnswer,
      }),
    });

    const evalData = evalRes.data?.data?.evaluation;
    const hasValidScores =
      evalData?.overallScore >= 50 &&
      evalData?.technicalAccuracy >= 50 &&
      evalData?.communication >= 50 &&
      evalData?.completeness >= 50 &&
      evalData?.strengths?.length > 0;

    report(
      '8. POST /interview/sessions/:id/evaluate (AI Evaluator)',
      evalRes.status === 200 && hasValidScores,
      `Overall: ${evalData?.overallScore}%, Tech: ${evalData?.technicalAccuracy}%, Comm: ${evalData?.communication}%, Complete: ${evalData?.completeness}%`
    );

    // 9. Security: IDOR Protection on evaluate (User B attempts to submit answer to User A's session)
    const idorEvalRes = await apiFetch(`/interview/sessions/${sessionId}/evaluate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}` },
      body: JSON.stringify({
        questionId: q1.questionId,
        userAnswer: 'Hacked answer',
      }),
    });
    report(
      '9. IDOR Protection on POST evaluate',
      idorEvalRes.status === 403,
      `Expected 403 Forbidden, got ${idorEvalRes.status}`
    );

    // 10. Dashboard Reflection: Check GET /dashboard incorporates interview activity and metrics
    const dashRes = await apiFetch('/dashboard', {
      headers: { Authorization: `Bearer ${tokenA}` },
    });

    const dashData = dashRes.data?.data;
    const hasInterviewInDash =
      dashData?.interview?.totalSessions >= 1 &&
      dashData?.recentActivities?.some((a) => a.type === 'interview');

    report(
      '10. Dynamic Dashboard Integration (Mock Interview in Live MongoDB Stats)',
      dashRes.status === 200 && hasInterviewInDash,
      `Total Sessions: ${dashData?.interview?.totalSessions}, Recent Activities: ${dashData?.recentActivities?.length}`
    );

    // 11. Delete Session
    const delRes = await apiFetch(`/interview/sessions/${sessionId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    report(
      '11. DELETE /interview/sessions/:id',
      delRes.status === 200,
      delRes.data?.message
    );

    console.log('\n----------------------------------------------------');
    console.log(`Results: ${passed} PASSED, ${failed} FAILED (Total: ${passed + failed})`);
    console.log('----------------------------------------------------');

    // Clean up server
    server.close();
    await mongoose.connection.close();

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution error:', err);
    server.close();
    await mongoose.connection.close();
    process.exit(1);
  }
}

runTests();
