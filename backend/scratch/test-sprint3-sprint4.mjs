import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import http from 'http';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Resume from '../src/models/Resume.js';
import JobDescription from '../src/models/JobDescription.js';
import SkillGap from '../src/models/SkillGap.js';

const PORT = 5566;
const BASE_URL = `http://127.0.0.1:${PORT}/api/v1`;

async function jsonRequest({ url, method = 'GET', token, data }) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
  });

  const status = res.status;
  let body;
  try {
    body = await res.json();
  } catch (e) {
    body = null;
  }
  return { status, body };
}

async function runSprint3Sprint4Tests() {
  console.log('====================================================');
  console.log(' AlignPrep AI - Sprint 3 & Sprint 4 Test Suite');
  console.log('====================================================\n');

  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/alignprep_db';
  await mongoose.connect(mongoUri);
  console.log('✓ Connected to MongoDB:', mongoUri);

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(PORT, resolve));
  console.log(`✓ Test HTTP server listening on http://127.0.0.1:${PORT}\n`);

  let passedTests = 0;
  let totalTests = 13;

  try {
    // 1. Setup Users: User A and User B
    const emailA = `sprint34_user_a_${Date.now()}@example.com`;
    const emailB = `sprint34_user_b_${Date.now()}@example.com`;

    const regA = await jsonRequest({
      url: `${BASE_URL}/auth/register`,
      method: 'POST',
      data: { name: 'Aryan Dev', email: emailA, password: 'password123' },
    });
    const tokenA = regA.body.token;
    const userA = regA.body.user;

    const regB = await jsonRequest({
      url: `${BASE_URL}/auth/register`,
      method: 'POST',
      data: { name: 'Pooja Iyer', email: emailB, password: 'password123' },
    });
    const tokenB = regB.body.token;
    const userB = regB.body.user;

    console.log(`✓ Created test users: User A (${userA.email}), User B (${userB.email})\n`);

    // 2. Setup a valid parsed resume for User A
    const resumeA = await Resume.create({
      user: userA.id,
      storagePath: 'uploads/resumes/mock-test-resume.pdf',
      rawText: 'Mock Resume Text',
      fileInfo: {
        fileName: 'Aryan_Resume.pdf',
        fileSize: '150 KB',
        parsingStatus: 'Parsed Successfully',
        atsScore: 88,
      },
      skillsByCategory: {
        Languages: [
          { name: 'Java', level: 'Advanced', verified: true },
          { name: 'Python', level: 'Intermediate', verified: true },
          { name: 'SQL', level: 'Advanced', verified: true },
        ],
        'Frameworks & Libraries': [
          { name: 'Node.js', level: 'Advanced', verified: true },
          { name: 'Express.js', level: 'Advanced', verified: true },
          { name: 'Spring Boot', level: 'Intermediate', verified: true },
        ],
        'Databases & Tools': [
          { name: 'PostgreSQL', level: 'Advanced', verified: true },
          { name: 'MongoDB', level: 'Advanced', verified: true },
          { name: 'Redis', level: 'Intermediate', verified: true },
          { name: 'Git & GitHub', level: 'Advanced', verified: true },
        ],
        'Core CS Fundamentals': [
          { name: 'Data Structures & Algorithms', level: 'Advanced', verified: true },
          { name: 'Database Management Systems (DBMS)', level: 'Advanced', verified: true },
          { name: 'Operating Systems (OS)', level: 'Intermediate', verified: true },
          { name: 'Concurrency & Multi-threading', level: 'Intermediate', verified: true },
        ],
      },
      projects: [
        {
          id: 'proj_1',
          title: 'Distributed Payment Orchestrator',
          techStack: ['Java', 'Spring Boot', 'PostgreSQL', 'Redis'],
          bullets: [
            'Architected microservice processing 10k transactions/sec with sub-50ms latency',
            'Implemented Redis distributed locks ensuring idempotency under concurrent load',
          ],
        },
      ],
      experience: [
        {
          id: 'exp_1',
          role: 'Backend Engineering Intern',
          company: 'Fintech Solutions Ltd',
          duration: '6 Months',
          bullets: ['Engineered high-throughput RESTful APIs using Node.js and PostgreSQL'],
        },
      ],
      education: [
        {
          degree: 'B.Tech in Computer Science and Engineering',
          institution: 'National Institute of Technology',
          year: '2021 - 2025',
          score: 'CGPA: 8.9 / 10.0',
        },
      ],
      analysisSummary: {
        atsScore: 88,
        verdict: 'Strong Placement Profile',
        strengths: ['High technical breadth in backend systems'],
        improvements: ['Include cloud deployment metrics'],
      },
      isSuccess: true,
    });
    console.log(`✓ Seeded valid parsed resume for User A (ID: ${resumeA._id})\n`);

    // =================================================================
    // SPRINT 3 TESTS: JD INTELLIGENCE
    // =================================================================

    // TEST 1: Analyze valid JD text and extract requirements
    console.log('TEST 1: Analyze valid Job Description and extract requirements');
    const validJdText = `
Role Overview:
We are looking for a Software Development Engineer 1 (Backend) to join Juspay's Core Engineering Team.

Eligibility & Cutoff:
Candidate must have 7.5+ CGPA with no active backlogs.
Target batch: 2025 graduating students.
Eligible degrees: B.Tech / B.E. in Computer Science or Information Technology.
Experience requirement: Fresher / 0-1 Years.

Key Responsibilities:
• Design and build high-performance distributed backend architectures.
• Implement scalable APIs handling millions of daily payment transactions.
• Work with database performance, multi-threading, and distributed caching.

Technical Requirements:
Must have strong fundamentals in Data Structures & Algorithms, Java or C++, DBMS, and SQL.
Hands-on experience with Concurrency & Multi-threading and Operating Systems is required.

Good to Have / Preferred Qualifications:
Familiarity with Docker, Kubernetes, Redis, and Apache Kafka.
Experience with Spring Boot or microservices architecture.

Selection Process:
Online Assessment: 2-3 Algorithmic Coding Problems (60-90 Mins) followed by 2 Technical Interview rounds.
`;

    const jdRes = await jsonRequest({
      url: `${BASE_URL}/jd/analyze`,
      method: 'POST',
      token: tokenA,
      data: {
        company: 'Juspay',
        role: 'SDE-1 Backend',
        rawContent: validJdText,
      },
    });

    let jdIdA;
    if (jdRes.status === 201 && jdRes.body.success && jdRes.body.data) {
      const data = jdRes.body.data;
      jdIdA = data.id;
      const ext = data.extractedRequirements;
      const hasCgpa = ext.cgpaCutoff && ext.cgpaCutoff.includes('7.5');
      const hasExp = ext.experience && ext.experience.includes('Fresher');
      const hasMustHave = ext.mustHaveSkills.includes('Java') && ext.mustHaveSkills.includes('SQL');
      const hasGoodToHave = ext.goodToHaveSkills.includes('Docker') || ext.goodToHaveSkills.includes('Redis');

      if (hasCgpa && hasExp && hasMustHave && hasGoodToHave) {
        console.log(`  PASS: Extracted role "${data.role}", CGPA "${ext.cgpaCutoff}", Exp "${ext.experience}".`);
        console.log(`  PASS: Must-Have skills: [${ext.mustHaveSkills.join(', ')}].`);
        console.log(`  PASS: Good-To-Have skills: [${ext.goodToHaveSkills.join(', ')}].`);
        passedTests++;
      } else {
        console.error('  FAIL: Extracted fields missing expected values:', ext);
      }
    } else {
      console.error('  FAIL: JD analyze failed:', jdRes.status, jdRes.body);
    }

    // TEST 2: Missing requirements handling (never invent missing fields)
    console.log('\nTEST 2: Missing requirements handling (never invent missing fields)');
    const minimalJdText = `
Software Engineer position at Startup XYZ.
Looking for someone who knows Python, JavaScript, and PostgreSQL.
Build web applications and work on fast-paced feature releases.
`;
    const minimalJdRes = await jsonRequest({
      url: `${BASE_URL}/jd/analyze`,
      method: 'POST',
      token: tokenA,
      data: {
        company: 'Startup XYZ',
        role: 'Software Engineer',
        rawContent: minimalJdText,
      },
    });

    if (minimalJdRes.status === 201) {
      const ext = minimalJdRes.body.data.extractedRequirements;
      if (ext.cgpaCutoff === null && ext.experience === null && ext.oaFormat === null) {
        console.log('  PASS: Missing CGPA, experience, and OA format strictly returned null (not invented).');
        passedTests++;
      } else {
        console.error('  FAIL: Missing fields were invented instead of null:', ext);
      }
    } else {
      console.error('  FAIL: Minimal JD analyze failed:', minimalJdRes.status, minimalJdRes.body);
    }

    // TEST 3: Invalid input rejection (empty or short JD)
    console.log('\nTEST 3: Invalid input rejection (empty or short JD text)');
    const invalidJdRes = await jsonRequest({
      url: `${BASE_URL}/jd/analyze`,
      method: 'POST',
      token: tokenA,
      data: {
        company: 'Google',
        role: 'SDE',
        rawContent: 'Too short',
      },
    });

    if (invalidJdRes.status === 400 && !invalidJdRes.body.success) {
      console.log(`  PASS: Rejected short JD with 400 Bad Request: "${invalidJdRes.body.message}".`);
      passedTests++;
    } else {
      console.error('  FAIL: Expected 400 for short JD, got:', invalidJdRes.status, invalidJdRes.body);
    }

    // TEST 4: List and get single JD
    console.log('\nTEST 4: List user JDs and get single JD by ID');
    const listJdsRes = await jsonRequest({
      url: `${BASE_URL}/jd`,
      token: tokenA,
    });
    const singleJdRes = await jsonRequest({
      url: `${BASE_URL}/jd/${jdIdA}`,
      token: tokenA,
    });

    if (listJdsRes.status === 200 && listJdsRes.body.count >= 2 && singleJdRes.status === 200 && singleJdRes.body.data?.id === jdIdA) {
      console.log(`  PASS: Listed ${listJdsRes.body.count} JDs and retrieved JD ${jdIdA} cleanly.`);
      passedTests++;
    } else {
      console.error('  FAIL: List or single JD retrieval failed:', listJdsRes.status, singleJdRes.status);
    }

    // TEST 5: JD cross-user isolation
    console.log('\nTEST 5: Cross-user isolation on JD access (User B requesting User A JD)');
    const crossJdRes = await jsonRequest({
      url: `${BASE_URL}/jd/${jdIdA}`,
      token: tokenB, // User B
    });

    if (crossJdRes.status === 403 && !crossJdRes.body.success) {
      console.log(`  PASS: User B blocked from accessing User A JD with 403 Forbidden.`);
      passedTests++;
    } else {
      console.error('  FAIL: Expected 403 Forbidden for cross-user JD access, got:', crossJdRes.status, crossJdRes.body);
    }

    // TEST 6: Delete JD
    console.log('\nTEST 6: Delete JD and verify deletion');
    const deleteRes = await jsonRequest({
      url: `${BASE_URL}/jd/${minimalJdRes.body.data.id}`,
      method: 'DELETE',
      token: tokenA,
    });
    const verifyDelRes = await jsonRequest({
      url: `${BASE_URL}/jd/${minimalJdRes.body.data.id}`,
      token: tokenA,
    });

    if (deleteRes.status === 200 && verifyDelRes.status === 404) {
      console.log('  PASS: JD deleted successfully and confirmed 404 on subsequent lookup.');
      passedTests++;
    } else {
      console.error('  FAIL: Delete JD failed or still exists:', deleteRes.status, verifyDelRes.status);
    }

    // =================================================================
    // SPRINT 4 TESTS: SKILL GAP ANALYSIS
    // =================================================================

    // TEST 7: Skill Gap Analysis with valid resume and JD
    console.log('\nTEST 7: Generate Skill Gap Analysis (User A resume vs Juspay JD)');
    const gapRes = await jsonRequest({
      url: `${BASE_URL}/skill-gap/analyze`,
      method: 'POST',
      token: tokenA,
      data: {
        jdId: jdIdA,
      },
    });

    let gapIdA;
    if (gapRes.status === 201 && gapRes.body.success && gapRes.body.data) {
      const gap = gapRes.body.data;
      gapIdA = gap.id;
      const score = gap.overallReadinessScore;
      const matched = gap.matchedSkills || [];
      const missingCrit = gap.missingCriticalSkills || [];
      const actionPlan = gap.priorityActionPlan || [];

      const hasJavaMatch = matched.some((m) => m.name === 'Java');
      const hasDsaMatch = matched.some((m) => m.name.includes('Data Structures'));
      const hasEvidence = matched.some((m) => m.evidence && m.evidence.includes('project'));

      if (score > 50 && hasJavaMatch && hasDsaMatch && hasEvidence && actionPlan.length > 0) {
        console.log(`  PASS: Generated Skill Gap Analysis (Score: ${score}%, Matched: ${matched.length}, Action Plan Items: ${actionPlan.length}).`);
        console.log(`  PASS: Project evidence captured: "${matched.find((m) => m.evidence?.includes('project'))?.evidence}".`);
        passedTests++;
      } else {
        console.error('  FAIL: Skill gap response missing required attributes:', { score, hasJavaMatch, hasDsaMatch, hasEvidence, actionPlanLength: actionPlan.length });
      }
    } else {
      console.error('  FAIL: Skill gap analysis failed:', gapRes.status, gapRes.body);
    }

    // TEST 8: Transparent match score methodology
    console.log('\nTEST 8: Verify transparent match score methodology');
    const gapData = gapRes.body?.data;
    if (gapData?.scoringMethodology && gapData.scoringMethodology.includes('70%') && gapData.scoringMethodology.includes('30%')) {
      console.log(`  PASS: Scoring methodology documented: "${gapData.scoringMethodology.substring(0, 75)}...".`);
      passedTests++;
    } else {
      console.error('  FAIL: Missing scoring methodology statement:', gapData?.scoringMethodology);
    }

    // TEST 9: Missing resume handling (User B has no resume)
    console.log('\nTEST 9: Missing resume handling (User B attempts skill gap without resume)');
    // First create a JD for User B so jdId is valid
    const userBJdRes = await jsonRequest({
      url: `${BASE_URL}/jd/analyze`,
      method: 'POST',
      token: tokenB,
      data: {
        company: 'Amazon',
        role: 'SDE-1',
        rawContent: 'Amazon SDE 1 requirements: Java, C++, Distributed Systems, AWS Cloud, Object-Oriented Design.',
      },
    });
    const userBJdId = userBJdRes.body.data.id;

    const noResumeGapRes = await jsonRequest({
      url: `${BASE_URL}/skill-gap/analyze`,
      method: 'POST',
      token: tokenB,
      data: {
        jdId: userBJdId,
      },
    });

    if (noResumeGapRes.status === 400 && !noResumeGapRes.body.success && noResumeGapRes.body.message.includes('No parsed resume found')) {
      console.log(`  PASS: Rejected skill gap with 400 Bad Request when resume is missing: "${noResumeGapRes.body.message}".`);
      passedTests++;
    } else {
      console.error('  FAIL: Expected 400 for missing resume, got:', noResumeGapRes.status, noResumeGapRes.body);
    }

    // TEST 10: Insufficient JD handling (JD with 0 technical skills)
    console.log('\nTEST 10: Insufficient JD handling (JD with 0 extractable skills)');
    const emptySkillsJd = await JobDescription.create({
      user: userA.id,
      company: 'General Sales Corp',
      role: 'Sales Representative',
      rawContent: 'We are looking for enthusiastic sales representatives to handle corporate client relationships.',
      extractedRequirements: {
        roleTitle: 'Sales Representative',
        companyName: 'General Sales Corp',
        mustHaveSkills: [],
        goodToHaveSkills: [],
      },
    });

    const insufficientGapRes = await jsonRequest({
      url: `${BASE_URL}/skill-gap/analyze`,
      method: 'POST',
      token: tokenA,
      data: {
        jdId: emptySkillsJd._id.toString(),
      },
    });

    if (insufficientGapRes.status === 422 && !insufficientGapRes.body.success && insufficientGapRes.body.message.includes('sufficient technical skill requirements')) {
      console.log(`  PASS: Rejected skill gap with 422 when JD has no skills: "${insufficientGapRes.body.message}".`);
      passedTests++;
    } else {
      console.error('  FAIL: Expected 422 for insufficient JD, got:', insufficientGapRes.status, insufficientGapRes.body);
    }

    // TEST 11: Skill Gap retrieval & history
    console.log('\nTEST 11: Retrieve latest skill gap and history list');
    const latestGapRes = await jsonRequest({
      url: `${BASE_URL}/skill-gap/latest`,
      token: tokenA,
    });
    const historyGapRes = await jsonRequest({
      url: `${BASE_URL}/skill-gap/history`,
      token: tokenA,
    });

    if (latestGapRes.status === 200 && latestGapRes.body.data?.id === gapIdA && historyGapRes.status === 200 && historyGapRes.body.count >= 1) {
      console.log(`  PASS: Retrieved latest skill gap (${gapIdA}) and verified history list (${historyGapRes.body.count} items).`);
      passedTests++;
    } else {
      console.error('  FAIL: Latest skill gap or history failed:', latestGapRes.status, historyGapRes.status);
    }

    // TEST 12: Skill Gap cross-user isolation
    console.log('\nTEST 12: Skill gap cross-user isolation (User B accessing User A skill gap)');
    const crossGapRes = await jsonRequest({
      url: `${BASE_URL}/skill-gap/${gapIdA}`,
      token: tokenB, // User B
    });

    if (crossGapRes.status === 403 && !crossGapRes.body.success) {
      console.log('  PASS: User B blocked from accessing User A skill gap report with 403 Forbidden.');
      passedTests++;
    } else {
      console.error('  FAIL: Expected 403 for cross-user skill gap access, got:', crossGapRes.status, crossGapRes.body);
    }

    // TEST 13: Unauthorized access rejection
    console.log('\nTEST 13: Unauthorized access rejection (no token)');
    const unauthJd = await jsonRequest({ url: `${BASE_URL}/jd` });
    const unauthGap = await jsonRequest({ url: `${BASE_URL}/skill-gap/latest` });

    if (unauthJd.status === 401 && unauthGap.status === 401) {
      console.log('  PASS: Protected endpoints correctly rejected unauthenticated requests with 401 Unauthorized.');
      passedTests++;
    } else {
      console.error('  FAIL: Expected 401 Unauthorized without token, got:', unauthJd.status, unauthGap.status);
    }

    // Cleanup test records from MongoDB
    await SkillGap.deleteMany({ user: { $in: [userA.id, userB.id] } });
    await JobDescription.deleteMany({ user: { $in: [userA.id, userB.id] } });
    await Resume.deleteMany({ user: { $in: [userA.id, userB.id] } });
    await User.deleteMany({ _id: { $in: [userA.id, userB.id] } });
    console.log('\n✓ Cleaned up test database records.');

  } catch (err) {
    console.error('\n❌ Unhandled error during test execution:', err);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
  }

  console.log('\n====================================================');
  console.log(` Sprint 3 & Sprint 4 Test Suite: ${passedTests}/${totalTests} Passed`);
  console.log('====================================================');

  if (passedTests === totalTests) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runSprint3Sprint4Tests();
