/**
 * AI Mock Interview Answer Evaluation Engine.
 * Evaluates candidate answers against interview rubrics.
 * Dedicated logic for Theory/Behavioral vs Coding questions.
 */

export async function evaluateInterviewAnswer({
  question,
  userAnswer,
  company = 'Target Recruiter',
  role = 'Software Engineer',
}) {
  const answer = (userAnswer || '').trim();
  if (!answer) {
    return {
      overallScore: 0,
      technicalAccuracy: 0,
      communication: 0,
      completeness: 0,
      status: 'Not Submitted',
      passed: false,
      strengths: [],
      areasForImprovement: ['Please write and submit your answer first.'],
      aiFeedback: 'Please write and submit your answer first.',
      evaluatedAt: new Date(),
    };
  }

  // Attempt Gemini API evaluation if key configured
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (apiKey) {
    try {
      const geminiResult = await evaluateWithGemini({
        apiKey,
        question,
        userAnswer: answer,
        company,
        role,
      });
      if (geminiResult && geminiResult.overallScore !== undefined) {
        return geminiResult;
      }
    } catch (err) {
      console.warn('Gemini evaluation failed, using deterministic rubric evaluator:', err.message);
    }
  }

  // Deterministic Rubric Evaluator
  return evaluateWithRubric({ question, userAnswer: answer, company, role });
}

/**
 * Deterministic Rubric Evaluator
 */
function evaluateWithRubric({ question, userAnswer, company, role }) {
  const lower = userAnswer.toLowerCase();
  const wordCount = userAnswer.split(/\s+/).filter(Boolean).length;
  const isTheory =
    question?.questionType === 'theory' ||
    question?.category?.includes('Core') ||
    question?.category?.includes('Behavioral') ||
    question?.category?.includes('Design');

  const strengths = [];
  const improvements = [];

  // ==========================================
  // 1. THEORY & BEHAVIORAL QUESTIONS
  // ==========================================
  if (isTheory) {
    let technical = 70;
    let communication = 70;
    let completeness = 70;

    // Word count / elaboration check
    if (wordCount >= 50) {
      technical += 10;
      communication += 10;
      completeness += 10;
      strengths.push('Thorough and articulate conceptual response.');
    } else if (wordCount < 15) {
      technical -= 20;
      communication -= 15;
      completeness -= 20;
      improvements.push('Expand your explanation with real-world examples and technical details.');
    }

    // Question-specific keyword checks
    if (question?.title?.toLowerCase().includes('deadlock') || lower.includes('coffman')) {
      const hasCoffman =
        lower.includes('mutual exclusion') ||
        lower.includes('hold and wait') ||
        lower.includes('no preemption') ||
        lower.includes('circular wait');
      if (hasCoffman) {
        technical += 15;
        completeness += 15;
        strengths.push('Accurately enumerated key deadlock conditions and prevention strategies.');
      } else {
        improvements.push('Mention all four Coffman conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.');
      }
    } else if (question?.category?.includes('Behavioral')) {
      const hasStar =
        lower.includes('situation') ||
        lower.includes('task') ||
        lower.includes('action') ||
        lower.includes('result');
      if (hasStar) {
        communication += 15;
        completeness += 15;
        strengths.push('Clear structure following the STAR (Situation, Task, Action, Result) methodology.');
      } else {
        improvements.push('Structure your answer using the STAR method (Situation, Task, Action, Result).');
      }
    } else if (question?.category?.includes('Core') || question?.title?.toLowerCase().includes('sql')) {
      if (lower.includes('join') || lower.includes('acid') || lower.includes('atomic')) {
        technical += 10;
        completeness += 10;
        strengths.push('Correct understanding of database transactions and relational semantics.');
      }
    }

    technical = Math.max(30, Math.min(95, technical));
    communication = Math.max(30, Math.min(95, communication));
    completeness = Math.max(30, Math.min(95, completeness));

    const overallScore = Math.round(technical * 0.4 + communication * 0.3 + completeness * 0.3);

    if (strengths.length === 0) {
      strengths.push('Answer addressed the key conceptual principles requested.');
    }
    if (improvements.length === 0) {
      improvements.push('Consider elaborating on production edge cases and monitoring metrics.');
    }

    return {
      overallScore,
      technicalAccuracy: technical,
      communication,
      completeness,
      status: 'Evaluated',
      passed: overallScore >= 70,
      strengths: strengths.slice(0, 3),
      areasForImprovement: improvements.slice(0, 3),
      aiFeedback: `Good conceptual response scoring ${overallScore}%. ${strengths[0]}`,
      evaluatedAt: new Date(),
    };
  }

  // ==========================================
  // 2. CODING / DSA FALLBACK RUBRIC
  // ==========================================
  let technical = 50;
  let communication = 50;
  let completeness = 50;

  if (wordCount >= 50) {
    technical += 10;
    communication += 10;
    completeness += 10;
    strengths.push('Demonstrated code structure and algorithmic explanation.');
  } else if (wordCount < 15) {
    technical -= 20;
    communication -= 20;
    completeness -= 25;
    improvements.push('Expand your solution with complete code rather than high-level sketches.');
  }

  const hasComplexityMention =
    lower.includes('o(') ||
    lower.includes('time complexity') ||
    lower.includes('space complexity') ||
    lower.includes('big o');

  if (hasComplexityMention) {
    technical += 12;
    communication += 14;
    strengths.push('Explicitly analyzed computational time and space complexity.');
  } else {
    technical -= 5;
    improvements.push('Include formal Big-O time and space complexity analysis.');
  }

  technical = Math.max(25, Math.min(95, technical));
  communication = Math.max(25, Math.min(95, communication));
  completeness = Math.max(25, Math.min(95, completeness));

  const overallScore = Math.round(technical * 0.5 + communication * 0.25 + completeness * 0.25);

  return {
    overallScore,
    technicalAccuracy: technical,
    communication,
    completeness,
    status: overallScore >= 70 ? 'Accepted' : 'Needs Improvement',
    passed: overallScore >= 70,
    strengths: strengths.slice(0, 3),
    areasForImprovement: improvements.slice(0, 3),
    aiFeedback: `Evaluated against ${company}'s ${question.difficulty} standard.`,
    evaluatedAt: new Date(),
  };
}

/**
 * Gemini-based evaluation via REST API
 */
async function evaluateWithGemini({ apiKey, question, userAnswer, company, role }) {
  const prompt = `You are a Principal Software Engineering Interviewer at ${company} conducting an interview for the ${role} position.
Evaluate the candidate's answer below against the problem statement and reference benchmark.

Problem Title: ${question.title}
Difficulty: ${question.difficulty}
Problem Prompt:
${question.prompt}

Reference Model Solution:
${question.modelAnswer || 'Optimal solution expected'}

Candidate's Submitted Answer:
${userAnswer}

Provide an objective evaluation. Return ONLY a valid JSON object with the following format:
{
  "overallScore": <integer 0-100>,
  "technicalAccuracy": <integer 0-100>,
  "communication": <integer 0-100>,
  "completeness": <integer 0-100>,
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "areasForImprovement": ["<improvement 1>", "<improvement 2>"],
  "aiFeedback": "<concise paragraph of feedback>"
}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error('Empty Gemini response');

  const parsed = JSON.parse(rawText);
  return {
    overallScore: Math.max(0, Math.min(100, parseInt(parsed.overallScore, 10) || 75)),
    technicalAccuracy: Math.max(0, Math.min(100, parseInt(parsed.technicalAccuracy, 10) || 75)),
    communication: Math.max(0, Math.min(100, parseInt(parsed.communication, 10) || 75)),
    completeness: Math.max(0, Math.min(100, parseInt(parsed.completeness, 10) || 75)),
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3) : ['Good conceptual logic.'],
    areasForImprovement: Array.isArray(parsed.areasForImprovement) ? parsed.areasForImprovement.slice(0, 3) : ['Review edge cases.'],
    aiFeedback: parsed.aiFeedback || 'Evaluated successfully.',
    evaluatedAt: new Date(),
  };
}
