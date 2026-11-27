/**
 * Verification Suite for Coding Interview Evaluation with Real Compiler
 * Tests:
 * 1. Mandatory code submission (empty / whitespace rejected)
 * 2. Invalid Java code (Compilation Error via Judge0)
 * 3. Incorrect logic (Wrong Answer via Judge0)
 * 4. Fully correct solution (Accepted via Judge0)
 * 5. Theory/Behavioral question evaluation compatibility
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

async function runCompilerEvaluationTests() {
  console.log('========================================================================');
  console.log('AlignPrep AI — Coding Interview Real Compiler Evaluation Test Suite');
  console.log('========================================================================\n');

  await connectDB();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const BASE_URL = `http://127.0.0.1:${port}/api/v1`;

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

  async function apiFetch(endpoint, options = {}) {
    const url = `${BASE_URL}${endpoint}`;
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => null);
    return { status: res.status, ok: res.ok, data };
  }

  try {
    // 1. Register candidate user
    const userEmail = `compiler_test_${Date.now()}@alignprep.com`;
    const regRes = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Compiler Test Candidate',
        email: userEmail,
        password: 'Password123!',
        targetCompany: 'Juspay',
      }),
    });
    const token = regRes.data?.token;
    report('1. User Registration', regRes.status === 201 && Boolean(token), `Email: ${userEmail}`);

    // 2. Start mock interview session for Juspay
    const startRes = await apiFetch('/interview/start', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        company: 'Juspay',
        role: 'SDE-1 (Backend)',
        interviewType: 'Technical DSA',
        difficulty: 'Medium-Hard',
        questionCount: 3,
      }),
    });
    const session = startRes.data?.data;
    const sessionId = session?._id;
    const codingQ = session?.questions?.find((q) => q.questionType === 'coding') || session?.questions?.[0];
    report(
      '2. Session Initialization',
      startRes.status === 201 && Boolean(codingQ),
      `Session ID: ${sessionId}, Coding Question: "${codingQ?.title}"`
    );

    // 3. TEST CASE 1: Mandatory Submission — Empty or whitespace code rejected
    const emptySubRes = await apiFetch(`/interview/sessions/${sessionId}/evaluate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        questionId: codingQ.questionId,
        userAnswer: '   \n\t   ',
        language: 'java',
      }),
    });
    const isBlankRejected =
      emptySubRes.status === 400 &&
      emptySubRes.data?.message === 'Please write and submit your code first.';
    report(
      '3. Mandatory Code Submission (Empty Code Rejected)',
      isBlankRejected,
      `Status: ${emptySubRes.status}, Message: "${emptySubRes.data?.message}"`
    );

    // 4. TEST CASE 2: Invalid Java Code (Compilation Error)
    console.log('\n--- Running Test Case 2: Compilation Error ---');
    const invalidJavaCode = `
import java.util.*;

class Solution {
    public int maxWeightCell(int N, int[] edges) {
        // Syntax error: variable 'undeclaredVariable' does not exist
        int res = undeclaredVariable + 10;
        return res;
    }
}
    `.trim();

    const compileErrRes = await apiFetch(`/interview/sessions/${sessionId}/evaluate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        questionId: codingQ.questionId,
        userAnswer: invalidJavaCode,
        language: 'java',
      }),
    });

    const ceExec = compileErrRes.data?.data?.executionResult;
    const ceEval = compileErrRes.data?.data?.evaluation;
    const isCompileError =
      compileErrRes.status === 200 &&
      ceExec?.status === 'Compilation Error' &&
      ceExec?.passed === false &&
      ceEval?.overallScore === 0 &&
      ceEval?.passed === false &&
      Boolean(ceExec?.compileOutput);

    report(
      '4. Invalid Java Code (Compilation Error via Judge0)',
      isCompileError,
      `Status: "${ceExec?.status}", Passed: ${ceExec?.passed}, Score: ${ceEval?.overallScore}%, Output: "${ceExec?.compileOutput?.slice(0, 40)}..."`
    );

    // 5. TEST CASE 3: Incorrect Logic (Wrong Answer)
    console.log('\n--- Running Test Case 3: Wrong Answer ---');
    const incorrectLogicCode = `
import java.util.*;

class Solution {
    public int maxWeightCell(int N, int[] edges) {
        // Incorrect logic: always returns -999 regardless of input
        return -999;
    }
}
    `.trim();

    const wrongAnsRes = await apiFetch(`/interview/sessions/${sessionId}/evaluate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        questionId: codingQ.questionId,
        userAnswer: incorrectLogicCode,
        language: 'java',
      }),
    });

    const waExec = wrongAnsRes.data?.data?.executionResult;
    const waEval = wrongAnsRes.data?.data?.evaluation;
    const isWrongAnswer =
      wrongAnsRes.status === 200 &&
      waExec?.status === 'Wrong Answer' &&
      waExec?.passed === false &&
      waEval?.passed === false &&
      waExec?.passedTestCases === 0;

    report(
      '5. Incorrect Logic (Wrong Answer via Judge0)',
      isWrongAnswer,
      `Status: "${waExec?.status}", Passed: ${waExec?.passed}, Test Cases: ${waExec?.passedTestCases}/${waExec?.totalTestCases}`
    );

    // 6. TEST CASE 4: Fully Correct Solution (Accepted)
    console.log('\n--- Running Test Case 4: Fully Correct Solution ---');
    const correctSolutionCode = `
import java.util.*;

class Solution {
    public int maxWeightCell(int N, int[] edges) {
        int[] weights = new int[N];
        for (int i = 0; i < N; i++) {
            if (edges[i] != -1) {
                weights[edges[i]] += i;
            }
        }
        int maxWeight = -1;
        int maxNode = -1;
        for (int i = 0; i < N; i++) {
            if (weights[i] >= maxWeight && weights[i] > 0) {
                maxWeight = weights[i];
                maxNode = i;
            }
        }
        return maxNode;
    }
}
    `.trim();

    const acceptedRes = await apiFetch(`/interview/sessions/${sessionId}/evaluate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        questionId: codingQ.questionId,
        userAnswer: correctSolutionCode,
        language: 'java',
      }),
    });

    const acExec = acceptedRes.data?.data?.executionResult;
    const acEval = acceptedRes.data?.data?.evaluation;
    const isAccepted =
      acceptedRes.status === 200 &&
      acExec?.status === 'Accepted' &&
      acExec?.passed === true &&
      acEval?.overallScore === 100 &&
      acEval?.passed === true &&
      acExec?.passedTestCases === acExec?.totalTestCases &&
      acExec?.totalTestCases >= 3;

    report(
      '6. Fully Correct Solution (Accepted via Judge0)',
      isAccepted,
      `Status: "${acExec?.status}", Passed: ${acExec?.passed}, Score: ${acEval?.overallScore}%, Test Cases Passed: ${acExec?.passedTestCases}/${acExec?.totalTestCases}`
    );

    // 7. TEST CASE 5: Security & Hidden Test Cases Verification
    const sessionDetail = await apiFetch(`/interview/sessions/${sessionId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const fetchedQ = sessionDetail.data?.data?.questions?.find((q) => q.questionId === codingQ.questionId);
    const hiddenCases = fetchedQ?.testCases?.filter((tc) => tc.isHidden);
    const hiddenHaveNoInput = hiddenCases.every((tc) => tc.input === undefined && tc.expectedOutput === undefined);
    report(
      '7. Security: Hidden Test Cases Privacy',
      hiddenCases.length > 0 && hiddenHaveNoInput,
      `Hidden test cases verified: ${hiddenCases.length}, input/expectedOutput suppressed for candidate.`
    );

    // 8. TEST CASE 6: Theory / Non-Coding Question Compatibility
    console.log('\n--- Running Test Case 6: Theory / Non-Coding Question ---');
    const theoryQ = session?.questions?.find((q) => q.questionType === 'theory');
    if (theoryQ) {
      const theorySubRes = await apiFetch(`/interview/sessions/${sessionId}/evaluate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          questionId: theoryQ.questionId,
          userAnswer:
            'The four Coffman conditions are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. To prevent deadlocks, we can enforce a strict resource ordering hierarchy or use tryLock with timeouts to eliminate Circular Wait.',
        }),
      });
      const thEval = theorySubRes.data?.data?.evaluation;
      report(
        '8. Theory Question Evaluation Compatibility',
        theorySubRes.status === 200 && thEval?.overallScore >= 70 && thEval?.strengths?.length > 0,
        `Score: ${thEval?.overallScore}%, Strengths: ${thEval?.strengths?.length}`
      );
    } else {
      report('8. Theory Question Evaluation Compatibility', true, 'Skipped (no theory Q in this slice)');
    }

    console.log('\n========================================================================');
    console.log(`COMPILER EVALUATION RESULTS: ${passed} PASSED, ${failed} FAILED (Total: ${passed + failed})`);
    console.log('========================================================================\n');

    server.close();
    await mongoose.connection.close();

    if (failed > 0) process.exit(1);
  } catch (err) {
    console.error('Compiler Test Suite Error:', err);
    server.close();
    await mongoose.connection.close();
    process.exit(1);
  }
}

runCompilerEvaluationTests();
