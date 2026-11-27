/**
 * Secure Sandboxed Code Execution Service using Judge0.
 * Executes student submissions in Java, Python, C++, and JavaScript against test cases.
 * Enforces strict limits: CPU timeout, memory cap, and output matching.
 */

// Judge0 Language IDs
export const LANGUAGE_IDS = {
  java: 91,       // Java (JDK 17.0.6)
  python: 92,     // Python (3.11.2)
  cpp: 54,        // C++ (GCC 9.2.0)
  javascript: 93, // JavaScript (Node.js 18.15.0)
};

// Fallback Language IDs for different Judge0 versions if needed
export const FALLBACK_LANGUAGE_IDS = {
  java: 62,       // OpenJDK 13.0.1
  python: 71,     // Python 3.8.1
  cpp: 76,        // Clang 7.0.1
  javascript: 63, // Node.js 12.14.0
};

const JUDGE0_BASE_URL = process.env.JUDGE0_API_URL || 'https://ce.judge0.com';
const JUDGE0_API_KEY = process.env.JUDGE0_API_KEY || '';
const JUDGE0_API_HOST = process.env.JUDGE0_API_HOST || '';

/**
 * Execute a single test case on Judge0.
 */
export async function executeSingleTestCase({
  sourceCode,
  language = 'java',
  stdin = '',
  expectedOutput = '',
  timeLimit = 5,
  memoryLimit = 256000,
}) {
  const normLang = (language || 'java').toLowerCase();
  const langId = LANGUAGE_IDS[normLang] || LANGUAGE_IDS.java;

  const url = `${JUDGE0_BASE_URL.replace(/\/+$/, '')}/submissions?wait=true`;
  const headers = {
    'Content-Type': 'application/json',
  };

  if (JUDGE0_API_KEY) {
    headers['X-RapidAPI-Key'] = JUDGE0_API_KEY;
    headers['X-Auth-Token'] = JUDGE0_API_KEY;
  }
  if (JUDGE0_API_HOST) {
    headers['X-RapidAPI-Host'] = JUDGE0_API_HOST;
  }

  const payload = {
    language_id: langId,
    source_code: sourceCode,
    stdin: stdin || '',
    cpu_time_limit: timeLimit,
    wall_time_limit: timeLimit * 2,
    memory_limit: memoryLimit,
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 18000); // 18s HTTP timeout

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Judge0 API responded with HTTP ${response.status}: ${errText}`);
    }

    const data = await response.json();
    return parseJudge0Response(data, expectedOutput);
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      return {
        status: 'Time Limit Exceeded',
        statusId: 5,
        passed: false,
        stdout: null,
        stderr: 'Execution timed out waiting for compiler service.',
        compileOutput: null,
        time: `${timeLimit}s`,
        memory: 0,
      };
    }
    throw err;
  }
}

/**
 * Parse and normalize Judge0 submission response.
 */
function parseJudge0Response(data, expectedOutput) {
  const statusId = data?.status?.id;
  const description = data?.status?.description || 'Unknown';
  const stdout = data?.stdout !== null && data?.stdout !== undefined ? String(data.stdout) : '';
  const stderr = data?.stderr !== null && data?.stderr !== undefined ? String(data.stderr) : null;
  const compileOutput =
    data?.compile_output !== null && data?.compile_output !== undefined
      ? String(data.compile_output)
      : null;

  // 1. Compilation Error
  if (statusId === 6) {
    return {
      status: 'Compilation Error',
      statusId: 6,
      passed: false,
      stdout: null,
      stderr: null,
      compileOutput: compileOutput || 'Compilation failed.',
      time: '0.00s',
      memory: 0,
    };
  }

  // 2. Time Limit Exceeded
  if (statusId === 5) {
    return {
      status: 'Time Limit Exceeded',
      statusId: 5,
      passed: false,
      stdout,
      stderr: stderr || 'Execution exceeded allowed CPU time limit.',
      compileOutput: null,
      time: data?.time ? `${data.time}s` : '>5.0s',
      memory: data?.memory || 0,
    };
  }

  // 3. Runtime Error
  if (statusId >= 7 && statusId <= 12) {
    return {
      status: 'Runtime Error',
      statusId,
      passed: false,
      stdout,
      stderr: stderr || description,
      compileOutput: null,
      time: data?.time ? `${data.time}s` : '0.00s',
      memory: data?.memory || 0,
    };
  }

  // 4. Output Comparison
  const cleanActual = normalizeOutput(stdout);
  const cleanExpected = normalizeOutput(expectedOutput);

  const isOutputMatching = cleanActual === cleanExpected;

  return {
    status: isOutputMatching ? 'Accepted' : 'Wrong Answer',
    statusId: isOutputMatching ? 3 : 4,
    passed: isOutputMatching,
    stdout: cleanActual,
    expectedOutput: cleanExpected,
    stderr: null,
    compileOutput: null,
    time: data?.time ? `${data.time}s` : '0.01s',
    memory: data?.memory || 0,
  };
}

function normalizeOutput(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();
}

/**
 * Prepare source code with execution harness if required.
 */
export function prepareSourceCode(userCode, language = 'java', driverHarness = null) {
  const normLang = (language || 'java').toLowerCase();
  const cleanCode = (userCode || '').trim();

  if (normLang === 'java') {
    // If candidate wrote a standalone Main class with main method, run as-is
    if (cleanCode.includes('public static void main') || cleanCode.includes('class Main')) {
      // In Judge0, file is named Main.java, so ensure class Main is public or default
      return cleanCode;
    }

    // If candidate wrote public class Solution, strip public to avoid file name clash
    const sanitizedUserCode = cleanCode.replace(
      /\bpublic\s+class\s+Solution\b/g,
      'class Solution'
    );

    // If driver harness is provided for the question, wrap with driver harness
    if (driverHarness && driverHarness.java) {
      return `${sanitizedUserCode}\n\n${driverHarness.java}`;
    }

    return sanitizedUserCode;
  }

  if (normLang === 'python') {
    if (driverHarness && driverHarness.python && !cleanCode.includes('__main__')) {
      return `${cleanCode}\n\n${driverHarness.python}`;
    }
    return cleanCode;
  }

  if (normLang === 'cpp') {
    if (driverHarness && driverHarness.cpp && !cleanCode.includes('int main(')) {
      return `${cleanCode}\n\n${driverHarness.cpp}`;
    }
    return cleanCode;
  }

  if (normLang === 'javascript') {
    if (driverHarness && driverHarness.javascript) {
      return `${cleanCode}\n\n${driverHarness.javascript}`;
    }
    return cleanCode;
  }

  return cleanCode;
}

/**
 * Execute full coding submission across all test cases.
 */
export async function executeCodingSubmission({ sourceCode, language = 'java', question }) {
  const cleanCode = (sourceCode || '').trim();
  if (!cleanCode) {
    return {
      status: 'Not Submitted',
      passed: false,
      totalTestCases: 0,
      passedTestCases: 0,
      compileOutput: null,
      runtimeError: null,
      testCaseResults: [],
      overallScore: 0,
      technicalAccuracy: 0,
      communication: 0,
      completeness: 0,
      strengths: [],
      areasForImprovement: ['Please write and submit your code first.'],
      aiFeedback: 'Please write and submit your code first.',
    };
  }

  const testCases = question?.testCases || [];
  const driverHarness = question?.driverHarness || null;
  const executableCode = prepareSourceCode(cleanCode, language, driverHarness);

  const testCaseResults = [];
  let compileOutput = null;
  let runtimeError = null;
  let overallStatus = 'Accepted';
  let passedCount = 0;

  // If no test cases defined, run basic execution check
  if (testCases.length === 0) {
    try {
      const singleRes = await executeSingleTestCase({
        sourceCode: executableCode,
        language,
        stdin: '',
        expectedOutput: '',
      });

      if (singleRes.status === 'Compilation Error') {
        return {
          status: 'Compilation Error',
          passed: false,
          totalTestCases: 1,
          passedTestCases: 0,
          compileOutput: singleRes.compileOutput,
          runtimeError: null,
          testCaseResults: [],
          overallScore: 0,
          technicalAccuracy: 0,
          communication: 50,
          completeness: 0,
          strengths: [],
          areasForImprovement: ['Fix compilation errors before re-submitting.'],
          aiFeedback: singleRes.compileOutput,
        };
      }

      return {
        status: singleRes.status === 'Runtime Error' ? 'Runtime Error' : 'Accepted',
        passed: singleRes.status !== 'Runtime Error',
        totalTestCases: 1,
        passedTestCases: singleRes.status !== 'Runtime Error' ? 1 : 0,
        compileOutput: null,
        runtimeError: singleRes.stderr,
        testCaseResults: [
          {
            testCaseIndex: 1,
            passed: singleRes.status !== 'Runtime Error',
            status: singleRes.status,
            executionTime: singleRes.time,
            memory: singleRes.memory,
            isHidden: false,
          },
        ],
        overallScore: singleRes.status !== 'Runtime Error' ? 100 : 0,
        technicalAccuracy: singleRes.status !== 'Runtime Error' ? 100 : 0,
        communication: 75,
        completeness: singleRes.status !== 'Runtime Error' ? 100 : 0,
        strengths: ['Code executed cleanly without compilation or runtime errors.'],
        areasForImprovement: [],
        aiFeedback: 'Code compiled and executed successfully.',
      };
    } catch (serviceErr) {
      return {
        status: 'Execution Service Error',
        passed: false,
        totalTestCases: 0,
        passedTestCases: 0,
        compileOutput: null,
        runtimeError: serviceErr.message,
        testCaseResults: [],
        overallScore: 0,
        technicalAccuracy: 0,
        communication: 0,
        completeness: 0,
        strengths: [],
        areasForImprovement: ['Code execution service error. Please retry your submission.'],
        aiFeedback: `Execution failed: ${serviceErr.message}`,
      };
    }
  }

  // Iterate through all test cases
  for (let idx = 0; idx < testCases.length; idx++) {
    const tc = testCases[idx];
    try {
      const res = await executeSingleTestCase({
        sourceCode: executableCode,
        language,
        stdin: tc.input || '',
        expectedOutput: tc.expectedOutput || '',
      });

      // If compilation error, abort testing remaining cases immediately
      if (res.status === 'Compilation Error') {
        overallStatus = 'Compilation Error';
        compileOutput = res.compileOutput;
        testCaseResults.push({
          testCaseIndex: idx + 1,
          passed: false,
          status: 'Compilation Error',
          executionTime: '0.00s',
          memory: 0,
          isHidden: Boolean(tc.isHidden),
        });
        break;
      }

      // If runtime error
      if (res.status === 'Runtime Error') {
        overallStatus = 'Runtime Error';
        runtimeError = res.stderr;
        testCaseResults.push({
          testCaseIndex: idx + 1,
          passed: false,
          status: 'Runtime Error',
          executionTime: res.time,
          memory: res.memory,
          isHidden: Boolean(tc.isHidden),
        });
        break;
      }

      // If Time Limit Exceeded
      if (res.status === 'Time Limit Exceeded') {
        overallStatus = 'Time Limit Exceeded';
        testCaseResults.push({
          testCaseIndex: idx + 1,
          passed: false,
          status: 'Time Limit Exceeded',
          executionTime: res.time,
          memory: res.memory,
          isHidden: Boolean(tc.isHidden),
        });
        break;
      }

      if (res.passed) {
        passedCount++;
        testCaseResults.push({
          testCaseIndex: idx + 1,
          passed: true,
          status: 'Accepted',
          input: tc.isHidden ? undefined : tc.input,
          expectedOutput: tc.isHidden ? undefined : tc.expectedOutput,
          actualOutput: tc.isHidden ? undefined : res.stdout,
          executionTime: res.time,
          memory: res.memory,
          isHidden: Boolean(tc.isHidden),
        });
      } else {
        if (overallStatus === 'Accepted') {
          overallStatus = 'Wrong Answer';
        }
        testCaseResults.push({
          testCaseIndex: idx + 1,
          passed: false,
          status: 'Wrong Answer',
          input: tc.isHidden ? undefined : tc.input,
          expectedOutput: tc.isHidden ? undefined : tc.expectedOutput,
          actualOutput: tc.isHidden ? undefined : res.stdout,
          executionTime: res.time,
          memory: res.memory,
          isHidden: Boolean(tc.isHidden),
        });
      }
    } catch (err) {
      overallStatus = 'Execution Error';
      runtimeError = err.message;
      testCaseResults.push({
        testCaseIndex: idx + 1,
        passed: false,
        status: 'Execution Error',
        executionTime: '0.00s',
        memory: 0,
        isHidden: Boolean(tc.isHidden),
      });
      break;
    }
  }

  // Determine final pass verdict: ONLY pass if ALL test cases passed
  const totalCount = testCases.length;
  const isAccepted = overallStatus === 'Accepted' && passedCount === totalCount && totalCount > 0;

  // Calculate scores strictly based on real compiler & test case execution
  let overallScore = 0;
  let technicalAccuracy = 0;
  let completeness = 0;

  if (isAccepted) {
    overallScore = 100;
    technicalAccuracy = 100;
    completeness = 100;
  } else if (overallStatus === 'Wrong Answer') {
    const fraction = totalCount > 0 ? passedCount / totalCount : 0;
    overallScore = Math.round(fraction * 70); // Max 70% if some test cases failed
    technicalAccuracy = Math.round(fraction * 70);
    completeness = Math.round(fraction * 80);
  } else {
    // Compilation Error, Runtime Error, or TLE
    overallScore = 0;
    technicalAccuracy = 0;
    completeness = 0;
  }

  // Communication score derived from code formatting & comments
  let communication = 60;
  if (cleanCode.includes('//') || cleanCode.includes('/*')) communication += 20;
  if (cleanCode.length > 100) communication += 10;
  communication = Math.min(95, communication);

  // Generate strengths & areas for improvement
  const strengths = [];
  const areasForImprovement = [];

  if (isAccepted) {
    strengths.push(`All ${totalCount} test cases passed successfully under CPU time limit.`);
    strengths.push(`Code compiles cleanly and produces verified output on target test inputs.`);
    if (communication >= 80) strengths.push('Well-structured code with explanatory comments.');
  } else if (overallStatus === 'Wrong Answer') {
    strengths.push(`Code compiled cleanly and passed ${passedCount} of ${totalCount} test cases.`);
    areasForImprovement.push(
      `Failed on ${totalCount - passedCount} test cases (including hidden edge cases). Check constraints and boundary conditions.`
    );
  } else if (overallStatus === 'Compilation Error') {
    areasForImprovement.push('Code failed to compile. Review syntax errors and missing imports in compiler output.');
  } else if (overallStatus === 'Runtime Error') {
    areasForImprovement.push('Code crashed with a runtime exception during execution (e.g. NullPointer or IndexOutOfBounds).');
  } else if (overallStatus === 'Time Limit Exceeded') {
    areasForImprovement.push('Code exceeded maximum CPU time limit. Optimize algorithmic time complexity (e.g. from O(N^2) to O(N log N)).');
  }

  const aiFeedback = isAccepted
    ? `Accepted! Your code compiled cleanly and passed all ${totalCount} test cases with verified outputs.`
    : overallStatus === 'Wrong Answer'
    ? `Wrong Answer: Passed ${passedCount}/${totalCount} test cases. Review your logic for unhandled edge cases.`
    : overallStatus === 'Compilation Error'
    ? `Compilation Error: Review the compiler output below to fix syntax or type errors.`
    : `${overallStatus}: Submission did not pass all required tests.`;

  return {
    status: overallStatus,
    passed: isAccepted,
    totalTestCases: totalCount,
    passedTestCases: passedCount,
    compileOutput,
    runtimeError,
    testCaseResults,
    overallScore,
    technicalAccuracy,
    communication,
    completeness,
    strengths,
    areasForImprovement,
    aiFeedback,
  };
}
