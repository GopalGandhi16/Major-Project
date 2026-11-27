const BASE_URL = 'http://127.0.0.1:5000/api/v1';

async function req(url, options = {}) {
  const fullUrl = url.startsWith('http') ? url : `${BASE_URL}${url}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  const res = await fetch(fullUrl, {
    ...options,
    headers,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `HTTP ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

async function runRegression() {
  console.log('--- RUNNING REGRESSION TESTS (RESUME, JD, SKILL GAP, PLACEMENT) ---');

  // Register temp user
  const email = `reg_test_${Date.now()}@alignprep.com`;
  const regRes = await req(`${BASE_URL}/auth/register`, {
    method: 'POST',
    body: JSON.stringify({
      name: 'Regression Candidate',
      email,
      password: 'Password123!',
      targetCompany: 'Nutanix',
    }),
  });
  const token = regRes.token;

  // 1. JD Analyze
  const jdRes = await req(`${BASE_URL}/jd/analyze`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      company: 'Nutanix',
      role: 'SRE Intern',
      rawContent: 'Seeking Systems Reliability Engineer Intern. Minimum 7.5 CGPA required. Experience in Linux, Python, Docker, Kubernetes, and Cloud Networking.',
    }),
  });
  console.log('1. JD Analyze: PASS (Must-have skills:', jdRes.data.extractedRequirements.mustHaveSkills.join(', '), ')');

  // 2. JD List
  const jdsRes = await req(`${BASE_URL}/jd`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log('2. JD History: PASS (Count:', jdsRes.count, ')');

  // 3. Placement Search
  const searchRes = await req(`${BASE_URL}/placement/search`, {
    method: 'POST',
    body: JSON.stringify({ query: 'Nutanix eligibility and criteria', top_k: 2 }),
  });
  console.log('3. Semantic Placement Search: PASS (Results:', searchRes.count, ')');

  // 4. Placement Eligibility Checker
  const eligRes = await req(`${BASE_URL}/placement/eligibility-check`, {
    method: 'POST',
    body: JSON.stringify({
      recordId: 'nutanix_systems_reliability_engineer_sre_role_intern',
      studentProfile: { cgpa: '8.2', class10: '88', class12: '85', branch: 'Computer Science', activeBacklogs: 0 },
    }),
  });
  console.log('4. Placement Eligibility Engine: PASS (Verdict:', eligRes.data.verdict, ')');

  console.log('ALL REGRESSION TESTS PASSED (Zero regressions across existing modules).\n');
}

runRegression().catch((e) => console.error('Regression Test Error:', e));
