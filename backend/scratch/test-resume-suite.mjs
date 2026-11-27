import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import http from 'http';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Resume from '../src/models/Resume.js';
import { createPdfWithText } from './test-pdf-generator.mjs';

const PORT = 5555;
const BASE_URL = `http://127.0.0.1:${PORT}/api/v1`;

// Helper for multipart/form-data POST requests
async function uploadFileRequest({ url, token, fileName, fileBuffer, mimeType = 'application/pdf', fieldName = 'file' }) {
  const boundary = `----AlignPrepTestBoundary${Date.now()}`;
  const header = `--${boundary}\r\nContent-Disposition: form-data; name="${fieldName}"; filename="${fileName}"\r\nContent-Type: ${mimeType}\r\n\r\n`;
  const footer = `\r\n--${boundary}--\r\n`;

  const payload = Buffer.concat([
    Buffer.from(header, 'utf8'),
    fileBuffer,
    Buffer.from(footer, 'utf8'),
  ]);

  const headers = {
    'Content-Type': `multipart/form-data; boundary=${boundary}`,
    'Content-Length': payload.length,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: payload,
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

// Helper for JSON requests
async function jsonRequest({ url, method = 'GET', token, data }) {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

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

async function runTestSuite() {
  console.log('====================================================');
  console.log(' AlignPrep AI - Phase 2 Sprint 2 End-to-End Test Suite');
  console.log('====================================================\n');

  // Connect to MongoDB
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/alignprep_db';
  await mongoose.connect(mongoUri);
  console.log('✓ Connected to MongoDB:', mongoUri);

  // Start HTTP server on PORT
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(PORT, resolve));
  console.log(`✓ Test HTTP server listening on http://127.0.0.1:${PORT}\n`);

  let passedTests = 0;
  let totalTests = 12;

  try {
    // Setup Test Users: User A and User B
    const uniqueEmailA = `test_user_a_${Date.now()}@example.com`;
    const uniqueEmailB = `test_user_b_${Date.now()}@example.com`;

    const regA = await jsonRequest({
      url: `${BASE_URL}/auth/register`,
      method: 'POST',
      data: { name: 'Rahul Sharma', email: uniqueEmailA, password: 'password123' },
    });
    const tokenA = regA.body.token;
    const userA = regA.body.user;

    const regB = await jsonRequest({
      url: `${BASE_URL}/auth/register`,
      method: 'POST',
      data: { name: 'Sneha Patel', email: uniqueEmailB, password: 'password123' },
    });
    const tokenB = regB.body.token;
    const userB = regB.body.user;

    console.log(`✓ Created test users: User A (${userA.email}), User B (${userB.email})\n`);

    // Valid Resume Text Lines
    const validResumeLines = [
      'RAHUL SHARMA',
      'Email: rahul.sharma@example.com | Phone: +91 9876543210',
      'EDUCATION',
      'B.Tech in Computer Science and Engineering - National Institute of Technology',
      'CGPA: 8.8 / 10.0 (2021 - 2025)',
      'TECHNICAL SKILLS',
      'Languages: Java, C++, Python, JavaScript, TypeScript, SQL',
      'Frameworks: React.js, Node.js, Express.js, Spring Boot, Tailwind CSS',
      'Databases & Tools: PostgreSQL, MongoDB, Redis, Docker, Kubernetes, Git',
      'Core CS: Data Structures & Algorithms, DBMS, Operating Systems, Computer Networks, System Design',
      'PROJECTS',
      'Distributed Key-Value Store [Go, Redis, Docker]',
      '• Built a high-throughput distributed caching service handling 50k req/sec with 40% latency reduction',
      '• Implemented Raft consensus algorithm ensuring zero data loss across 5 cluster nodes',
      'Real-Time Collaboration Suite [React, Node.js, WebSockets]',
      '• Engineered real-time document editor supporting 1000 concurrent sessions',
      'EXPERIENCE',
      'Software Development Engineer Intern | Juspay Technologies',
      '• Developed high-speed payment gateway microservices using Node.js and PostgreSQL'
    ];
    const validPdfBuffer = createPdfWithText(validResumeLines);

    // -----------------------------------------------------------------
    // TEST 1: Valid text PDF upload and extraction
    // -----------------------------------------------------------------
    console.log('TEST 1: Valid text PDF upload and extraction');
    const uploadRes = await uploadFileRequest({
      url: `${BASE_URL}/resume/upload`,
      token: tokenA,
      fileName: 'Rahul_Sharma_Resume.pdf',
      fileBuffer: validPdfBuffer,
    });

    if (uploadRes.status === 201 && uploadRes.body.success && uploadRes.body.data) {
      console.log('  PASS: Upload returned 201 Created and structured resume data.');
      passedTests++;
    } else {
      console.error('  FAIL: Upload failed with status', uploadRes.status, uploadRes.body);
    }
    const uploadedResumeId = uploadRes.body?.data?.id;

    // -----------------------------------------------------------------
    // TEST 2: Known skills, projects, and education extraction assertions
    // -----------------------------------------------------------------
    console.log('\nTEST 2: Known skills, projects, and education extraction assertions');
    const resumeData = uploadRes.body?.data;
    const languages = (resumeData?.skillsByCategory?.Languages || []).map((s) => s.name);
    const frameworks = (resumeData?.skillsByCategory?.['Frameworks & Libraries'] || []).map((s) => s.name);
    const databases = (resumeData?.skillsByCategory?.['Databases & Tools'] || []).map((s) => s.name);
    const coreCs = (resumeData?.skillsByCategory?.['Core CS Fundamentals'] || []).map((s) => s.name);

    const hasJava = languages.includes('Java');
    const hasPython = languages.includes('Python');
    const hasReact = frameworks.includes('React.js');
    const hasNode = frameworks.includes('Node.js');
    const hasPostgres = databases.includes('PostgreSQL');
    const hasDsa = coreCs.some((s) => s.includes('Data Structures'));
    const hasProjects = resumeData?.projects?.length >= 2;
    const hasEducation = resumeData?.education?.length >= 1;
    const hasScore = typeof resumeData?.analysisSummary?.atsScore === 'number' && resumeData.analysisSummary.atsScore >= 70;

    if (hasJava && hasPython && hasReact && hasNode && hasPostgres && hasDsa && hasProjects && hasEducation && hasScore) {
      console.log(`  PASS: Extracted skills (Languages: ${languages.length}, Frameworks: ${frameworks.length}, Databases: ${databases.length}, Core CS: ${coreCs.length}).`);
      console.log(`  PASS: Extracted ${resumeData.projects.length} projects, degree "${resumeData.education[0]?.degree}", Score: ${resumeData.analysisSummary.atsScore}/100.`);
      passedTests++;
    } else {
      console.error('  FAIL: Extraction missing expected fields:', { hasJava, hasPython, hasReact, hasNode, hasPostgres, hasDsa, hasProjects, hasEducation, hasScore });
    }

    // -----------------------------------------------------------------
    // TEST 3: Invalid non-PDF rejection
    // -----------------------------------------------------------------
    console.log('\nTEST 3: Invalid non-PDF rejection (disguised .txt file)');
    const fakeTextFile = Buffer.from('This is a plain text file, not a PDF');
    const fakeUploadRes = await uploadFileRequest({
      url: `${BASE_URL}/resume/upload`,
      token: tokenA,
      fileName: 'resume.txt',
      fileBuffer: fakeTextFile,
      mimeType: 'text/plain',
    });

    if (fakeUploadRes.status === 400 && !fakeUploadRes.body.success) {
      console.log(`  PASS: Rejected non-PDF with 400 Bad Request: "${fakeUploadRes.body.message}".`);
      passedTests++;
    } else {
      console.error('  FAIL: Expected 400 rejection for non-PDF, got:', fakeUploadRes.status, fakeUploadRes.body);
    }

    // -----------------------------------------------------------------
    // TEST 4: Corrupt PDF rejection
    // -----------------------------------------------------------------
    console.log('\nTEST 4: Corrupt PDF rejection (corrupted binary stream)');
    const corruptBuffer = Buffer.from('%PDF-1.4\nCorrupted stream data that cannot be parsed as valid PDF structure %%EOF');
    const corruptRes = await uploadFileRequest({
      url: `${BASE_URL}/resume/upload`,
      token: tokenA,
      fileName: 'corrupt_resume.pdf',
      fileBuffer: corruptBuffer,
    });

    if ((corruptRes.status === 400 || corruptRes.status === 422) && !corruptRes.body.success) {
      console.log(`  PASS: Rejected corrupt PDF with ${corruptRes.status}: "${corruptRes.body.message}".`);
      passedTests++;
    } else {
      console.error('  FAIL: Expected 400/422 for corrupt PDF, got:', corruptRes.status, corruptRes.body);
    }

    // -----------------------------------------------------------------
    // TEST 5: Image-only / empty text PDF rejection
    // -----------------------------------------------------------------
    console.log('\nTEST 5: Image-only / empty text PDF rejection');
    // Minimal valid PDF without text content
    const emptyPdfBuffer = createPdfWithText([]);
    const emptyRes = await uploadFileRequest({
      url: `${BASE_URL}/resume/upload`,
      token: tokenA,
      fileName: 'scanned_image_resume.pdf',
      fileBuffer: emptyPdfBuffer,
    });

    if (emptyRes.status === 422 && !emptyRes.body.success && emptyRes.body.message.includes('Scanned or image-only PDFs require OCR')) {
      console.log(`  PASS: Rejected text-empty PDF with 422: "${emptyRes.body.message}".`);
      passedTests++;
    } else {
      console.error('  FAIL: Expected 422 OCR requirement notice, got:', emptyRes.status, emptyRes.body);
    }

    // -----------------------------------------------------------------
    // TEST 6: File > 5MB rejection
    // -----------------------------------------------------------------
    console.log('\nTEST 6: File > 5MB rejection');
    const oversizeBuffer = Buffer.alloc(5.2 * 1024 * 1024); // 5.2 MB
    // Ensure it starts with %PDF- to test the Multer size limiter
    oversizeBuffer.write('%PDF-1.4', 0, 8, 'ascii');
    const oversizeRes = await uploadFileRequest({
      url: `${BASE_URL}/resume/upload`,
      token: tokenA,
      fileName: 'large_resume.pdf',
      fileBuffer: oversizeBuffer,
    });

    if (oversizeRes.status === 400 && oversizeRes.body.message.includes('5 MB limit')) {
      console.log(`  PASS: Rejected file > 5MB with 400: "${oversizeRes.body.message}".`);
      passedTests++;
    } else {
      console.error('  FAIL: Expected 400 for >5MB file, got:', oversizeRes.status, oversizeRes.body);
    }

    // -----------------------------------------------------------------
    // TEST 7: Unauthorized upload rejection
    // -----------------------------------------------------------------
    console.log('\nTEST 7: Unauthorized upload rejection (missing token)');
    const unauthRes = await uploadFileRequest({
      url: `${BASE_URL}/resume/upload`,
      token: null, // No JWT
      fileName: 'test.pdf',
      fileBuffer: validPdfBuffer,
    });

    if (unauthRes.status === 401) {
      console.log(`  PASS: Rejected unauthenticated upload with 401 Unauthorized.`);
      passedTests++;
    } else {
      console.error('  FAIL: Expected 401 for missing token, got:', unauthRes.status, unauthRes.body);
    }

    // -----------------------------------------------------------------
    // TEST 8: Valid JWT upload and retrieval (GET /api/v1/resume/latest)
    // -----------------------------------------------------------------
    console.log('\nTEST 8: Retrieve latest resume via GET /api/v1/resume/latest');
    const getLatestRes = await jsonRequest({
      url: `${BASE_URL}/resume/latest`,
      token: tokenA,
    });

    if (getLatestRes.status === 200 && getLatestRes.body.data && getLatestRes.body.data.id === uploadedResumeId) {
      console.log(`  PASS: Successfully retrieved latest resume for User A (ID: ${uploadedResumeId}).`);
      passedTests++;
    } else {
      console.error('  FAIL: Failed to get latest resume:', getLatestRes.status, getLatestRes.body);
    }

    // -----------------------------------------------------------------
    // TEST 9: Cross-user isolation (User B cannot access User A's resume)
    // -----------------------------------------------------------------
    console.log('\nTEST 9: Cross-user isolation (User B accessing User A resume by ID)');
    const crossAccessRes = await jsonRequest({
      url: `${BASE_URL}/resume/${uploadedResumeId}`,
      token: tokenB, // Authenticated as User B
    });

    if (crossAccessRes.status === 403 && !crossAccessRes.body.success) {
      console.log(`  PASS: User B blocked from accessing User A resume with 403 Forbidden.`);
      passedTests++;
    } else {
      console.error('  FAIL: Expected 403 Forbidden, got:', crossAccessRes.status, crossAccessRes.body);
    }

    // -----------------------------------------------------------------
    // TEST 10: MongoDB persistence check
    // -----------------------------------------------------------------
    console.log('\nTEST 10: Direct MongoDB persistence check via Mongoose');
    const docInDb = await Resume.findById(uploadedResumeId).select('+rawText +storagePath');

    if (docInDb && docInDb.user.toString() === userA.id && docInDb.rawText && docInDb.storagePath) {
      console.log('  PASS: Resume document exists in MongoDB with private rawText & storagePath.');
      passedTests++;
    } else {
      console.error('  FAIL: Resume document not found or missing private fields in MongoDB.');
    }

    // -----------------------------------------------------------------
    // TEST 11: Profile updates via PUT /api/v1/auth/profile
    // -----------------------------------------------------------------
    console.log('\nTEST 11: Update profile via PUT /api/v1/auth/profile');
    const updateProfileRes = await jsonRequest({
      url: `${BASE_URL}/auth/profile`,
      method: 'PUT',
      token: tokenA,
      data: {
        name: 'Rahul V. Sharma',
        college: 'IIT Roorkee',
        degree: 'B.Tech in CSE',
        cgpa: '9.2',
        targetCompany: 'Google',
        targetRole: 'Software Engineer - L3',
        phone: '+91 9988776655',
        github: 'github.com/rahulsharma',
        linkedin: 'linkedin.com/in/rahulsharma',
        leetcode: 'leetcode.com/rahul_codes',
      },
    });

    if (updateProfileRes.status === 200 && updateProfileRes.body.user?.college === 'IIT Roorkee' && updateProfileRes.body.user?.cgpa === '9.2') {
      console.log('  PASS: Profile updated successfully with approved fields.');
      passedTests++;
    } else {
      console.error('  FAIL: Profile update failed:', updateProfileRes.status, updateProfileRes.body);
    }

    // -----------------------------------------------------------------
    // TEST 12: Preservation of previous resume on failed upload
    // -----------------------------------------------------------------
    console.log('\nTEST 12: Preservation of previous resume when new upload fails');
    // Upload a corrupt file
    await uploadFileRequest({
      url: `${BASE_URL}/resume/upload`,
      token: tokenA,
      fileName: 'broken.pdf',
      fileBuffer: Buffer.from('%PDF-invalid'),
    });

    // Check that latest resume is STILL the original valid resume
    const verifyLatestRes = await jsonRequest({
      url: `${BASE_URL}/resume/latest`,
      token: tokenA,
    });

    if (verifyLatestRes.status === 200 && verifyLatestRes.body.data?.id === uploadedResumeId) {
      console.log('  PASS: Previous valid resume preserved; failed upload did not overwrite.');
      passedTests++;
    } else {
      console.error('  FAIL: Previous resume was lost or modified after failed upload.');
    }

    // Clean up test users and resumes created during testing
    await Resume.deleteMany({ user: { $in: [userA.id, userB.id] } });
    await User.deleteMany({ _id: { $in: [userA.id, userB.id] } });
    console.log('\n✓ Cleaned up test database records.');

  } catch (err) {
    console.error('\n❌ Unhandled exception during test suite:', err);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
  }

  console.log('\n====================================================');
  console.log(` Test Suite Completed: ${passedTests}/${totalTests} Passed`);
  console.log('====================================================');

  if (passedTests === totalTests) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runTestSuite();
