import mongoose from 'mongoose';
import MockInterviewSession from '../models/MockInterviewSession.js';
import { generateInterviewQuestions } from '../utils/interviewQuestionBank.js';
import { evaluateInterviewAnswer } from '../utils/interviewEvaluator.js';
import { executeCodingSubmission } from '../utils/codeExecutor.js';

/**
 * Sanitize question test cases before sending to frontend.
 * Never reveals input or expected output of hidden test cases.
 */
function sanitizeSessionForClient(sessionDoc) {
  const sessionObj = sessionDoc.toObject ? sessionDoc.toObject() : JSON.parse(JSON.stringify(sessionDoc));
  if (Array.isArray(sessionObj.questions)) {
    sessionObj.questions = sessionObj.questions.map((q) => {
      // Strip driverHarness from client view
      delete q.driverHarness;
      delete q.modelAnswer;

      if (Array.isArray(q.testCases)) {
        q.testCases = q.testCases.map((tc) => {
          if (tc.isHidden) {
            return {
              id: tc.id,
              isHidden: true,
            };
          }
          return {
            id: tc.id,
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            isHidden: false,
          };
        });
      }

      // Sanitize execution testCaseResults
      if (q.executionResult && Array.isArray(q.executionResult.testCaseResults)) {
        q.executionResult.testCaseResults = q.executionResult.testCaseResults.map((tr) => {
          if (tr.isHidden) {
            return {
              testCaseIndex: tr.testCaseIndex,
              passed: tr.passed,
              status: tr.status,
              executionTime: tr.executionTime,
              memory: tr.memory,
              isHidden: true,
            };
          }
          return tr;
        });
      }

      return q;
    });
  }
  return sessionObj;
}

/**
 * POST /api/v1/interview/start
 * Initialize a new AI mock interview session with tailored questions.
 */
export const startSession = async (req, res, next) => {
  try {
    const { company, role, interviewType, difficulty, questionCount } = req.body;

    if (!company || typeof company !== 'string' || !company.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Target company name is required.',
      });
    }

    const generatedQuestions = generateInterviewQuestions({
      company,
      role: role || 'Software Engineer',
      interviewType: interviewType || 'Technical DSA',
      difficulty: difficulty || 'Medium-Hard',
      questionCount: parseInt(questionCount, 10) || 3,
    });

    const durationMinutes = (parseInt(questionCount, 10) || 3) * 10;

    const session = await MockInterviewSession.create({
      user: req.user._id,
      company: company.trim(),
      role: (role || 'Software Engineer').trim(),
      interviewType: interviewType || 'Technical DSA',
      difficulty: difficulty || 'Medium-Hard',
      questionCount: generatedQuestions.length,
      durationMinutes,
      status: 'in_progress',
      questions: generatedQuestions,
      startedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: 'Mock interview session initialized successfully.',
      data: sanitizeSessionForClient(session),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/interview/sessions
 * List all past mock interview sessions for the authenticated student.
 */
export const getSessions = async (req, res, next) => {
  try {
    const sessions = await MockInterviewSession.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('-questions.modelAnswer -questions.driverHarness');

    const sanitized = sessions.map(sanitizeSessionForClient);

    return res.json({
      success: true,
      count: sanitized.length,
      data: sanitized,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/interview/sessions/:id
 * Retrieve single mock interview session with full question details.
 */
export const getSessionById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Interview session not found.',
      });
    }

    const session = await MockInterviewSession.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Interview session not found.',
      });
    }

    // Strict user-ownership isolation
    if (!session.user.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this interview session.',
      });
    }

    return res.json({
      success: true,
      data: sanitizeSessionForClient(session),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/interview/sessions/:id/evaluate
 * Submit student's code/answer for a specific question, run real code execution
 * or theory evaluation, and update overall session scores.
 */
export const evaluateAnswer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { questionId, userAnswer, language } = req.body;

    // 1. Mandatory Submission Validation
    if (!userAnswer || typeof userAnswer !== 'string' || !userAnswer.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please write and submit your code first.',
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Interview session not found.',
      });
    }

    const session = await MockInterviewSession.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Interview session not found.',
      });
    }

    // Strict user-ownership isolation
    if (!session.user.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to submit answers for this session.',
      });
    }

    // Find target question
    const question = session.questions.find(
      (q) => q.questionId === questionId || q._id.toString() === questionId
    );

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found in this interview session.',
      });
    }

    const cleanAnswer = userAnswer.trim();
    const chosenLang = (language || question.language || 'java').toLowerCase();
    const isCoding =
      question.questionType === 'coding' ||
      (Array.isArray(question.testCases) && question.testCases.length > 0) ||
      (question.category && question.category.includes('DSA'));

    let evaluation = null;
    let executionResult = null;

    if (isCoding) {
      // 2. Real Sandboxed Code Execution via Judge0
      const execResult = await executeCodingSubmission({
        sourceCode: cleanAnswer,
        language: chosenLang,
        question,
      });

      executionResult = {
        status: execResult.status,
        passed: execResult.passed,
        totalTestCases: execResult.totalTestCases,
        passedTestCases: execResult.passedTestCases,
        compileOutput: execResult.compileOutput,
        runtimeError: execResult.runtimeError,
        testCaseResults: execResult.testCaseResults,
      };

      evaluation = {
        overallScore: execResult.overallScore,
        technicalAccuracy: execResult.technicalAccuracy,
        communication: execResult.communication,
        completeness: execResult.completeness,
        status: execResult.status,
        passed: execResult.passed,
        strengths: execResult.strengths,
        areasForImprovement: execResult.areasForImprovement,
        aiFeedback: execResult.aiFeedback,
        evaluatedAt: new Date(),
      };

      question.language = chosenLang;
      question.executionResult = executionResult;
    } else {
      // 3. Theory / Behavioral Question Rubric Evaluation
      const theoryEval = await evaluateInterviewAnswer({
        question,
        userAnswer: cleanAnswer,
        company: session.company,
        role: session.role,
      });

      evaluation = {
        overallScore: theoryEval.overallScore,
        technicalAccuracy: theoryEval.technicalAccuracy,
        communication: theoryEval.communication,
        completeness: theoryEval.completeness,
        status: 'Evaluated',
        passed: theoryEval.overallScore >= 70,
        strengths: theoryEval.strengths,
        areasForImprovement: theoryEval.areasForImprovement,
        aiFeedback: theoryEval.aiFeedback,
        evaluatedAt: new Date(),
      };
    }

    question.userAnswer = cleanAnswer;
    question.isEvaluated = true;
    question.submittedAt = new Date();
    question.evaluation = evaluation;

    // Recalculate aggregate session scores
    const evaluatedQuestions = session.questions.filter((q) => q.isEvaluated && q.evaluation);
    if (evaluatedQuestions.length > 0) {
      const totalOverall = evaluatedQuestions.reduce((acc, q) => acc + (q.evaluation.overallScore || 0), 0);
      const totalTech = evaluatedQuestions.reduce((acc, q) => acc + (q.evaluation.technicalAccuracy || 0), 0);
      const totalComm = evaluatedQuestions.reduce((acc, q) => acc + (q.evaluation.communication || 0), 0);

      session.overallScore = Math.round(totalOverall / evaluatedQuestions.length);
      session.technicalScore = Math.round(totalTech / evaluatedQuestions.length);
      session.commScore = Math.round(totalComm / evaluatedQuestions.length);
    }

    // Check if all questions are completed
    if (evaluatedQuestions.length === session.questions.length) {
      session.status = 'completed';
      session.completedAt = new Date();
    }

    await session.save();

    // Sanitize test cases in evaluation for client
    const sanitizedEvaluation = { ...evaluation };
    const sanitizedExecution = executionResult
      ? {
          ...executionResult,
          testCaseResults: (executionResult.testCaseResults || []).map((tr) => {
            if (tr.isHidden) {
              return {
                testCaseIndex: tr.testCaseIndex,
                passed: tr.passed,
                status: tr.status,
                executionTime: tr.executionTime,
                memory: tr.memory,
                isHidden: true,
              };
            }
            return tr;
          }),
        }
      : null;

    return res.json({
      success: true,
      message: isCoding
        ? executionResult.passed
          ? 'Accepted: All test cases passed!'
          : `Evaluation complete: ${executionResult.status}`
        : 'Answer evaluated successfully.',
      data: {
        evaluation: sanitizedEvaluation,
        executionResult: sanitizedExecution,
        sessionStatus: session.status,
        overallScore: session.overallScore,
        technicalScore: session.technicalScore,
        commScore: session.commScore,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/interview/sessions/:id
 * Delete a mock interview session.
 */
export const deleteSession = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Interview session not found.',
      });
    }

    const session = await MockInterviewSession.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Interview session not found.',
      });
    }

    // Strict user-ownership isolation
    if (!session.user.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this session.',
      });
    }

    await session.deleteOne();

    return res.json({
      success: true,
      message: 'Interview session deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
