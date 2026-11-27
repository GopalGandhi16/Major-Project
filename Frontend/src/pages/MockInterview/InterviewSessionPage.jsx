import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Clock,
  Send,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Code2,
  RefreshCw,
  Award,
  Layers,
  ChevronRight,
  Terminal,
  Play
} from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent, CardFooter } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import ProgressBar from '../../components/ui/ProgressBar';
import Select from '../../components/ui/Select';
import { mockInterviewQuestions } from '../../data/mockData';
import { apiService } from '../../services/api';

export const InterviewSessionPage = () => {
  const { sessionId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [questions, setQuestions] = useState(mockInterviewQuestions);
  const currentQuestion = questions[currentIndex] || questions[0];

  const [selectedLanguage, setSelectedLanguage] = useState('java');
  const [userAnswer, setUserAnswer] = useState(currentQuestion?.sampleCodeTemplate || '');
  const [validationError, setValidationError] = useState('');
  const [showHints, setShowHints] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState(null);
  const [executionResult, setExecutionResult] = useState(null);
  const [isSessionCompleted, setIsSessionCompleted] = useState(false);

  // Timer: 15-30 minutes
  const [secondsRemaining, setSecondsRemaining] = useState(900);
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  // Load session from backend
  useEffect(() => {
    loadSession();
  }, [sessionId]);

  const loadSession = async () => {
    if (!sessionId) return;
    setIsLoadingSession(true);
    try {
      const data = await apiService.getMockInterviewSessionById(sessionId);
      if (data && Array.isArray(data.questions) && data.questions.length > 0) {
        setSession(data);
        setQuestions(data.questions);
        if (data.durationMinutes) {
          setSecondsRemaining(data.durationMinutes * 60);
        }

        // Set initial question state
        const firstQ = data.questions[0];
        setUserAnswer(firstQ.userAnswer || firstQ.sampleCodeTemplate || '');
        setSelectedLanguage(firstQ.language || 'java');
        if (firstQ.evaluation && firstQ.isEvaluated) {
          setEvaluationResult(firstQ.evaluation);
          setExecutionResult(firstQ.executionResult || null);
        }
        if (data.status === 'completed') {
          setIsSessionCompleted(true);
        }
      }
    } catch (err) {
      console.warn('Could not load session from backend, using fallback:', err);
      if (location.state?.company) {
        const adapted = mockInterviewQuestions.map((q) => ({
          ...q,
          company: location.state.company,
          role: location.state.role || q.role,
        }));
        setQuestions(adapted);
        setUserAnswer(adapted[0]?.sampleCodeTemplate || '');
      }
    } finally {
      setIsLoadingSession(false);
    }
  };

  useEffect(() => {
    let interval = null;
    if (isTimerRunning && secondsRemaining > 0 && !isSessionCompleted) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, secondsRemaining, isSessionCompleted]);

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`;
  };

  const handleSelectQuestion = (index) => {
    if (index === currentIndex) return;
    const targetQ = questions[index];
    if (!targetQ) return;

    setCurrentIndex(index);
    setUserAnswer(targetQ.userAnswer || targetQ.sampleCodeTemplate || '');
    setSelectedLanguage(targetQ.language || 'java');
    setEvaluationResult(targetQ.evaluation || null);
    setExecutionResult(targetQ.executionResult || null);
    setValidationError('');
    setShowHints(false);
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      handleSelectQuestion(currentIndex + 1);
    } else {
      setIsSessionCompleted(true);
      setIsTimerRunning(false);
    }
  };

  const isCodingQuestion =
    currentQuestion.questionType === 'coding' ||
    (Array.isArray(currentQuestion.testCases) && currentQuestion.testCases.length > 0) ||
    (currentQuestion.category && currentQuestion.category.includes('DSA'));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    // 1. Mandatory Code Submission Check
    if (!userAnswer || !userAnswer.trim()) {
      setValidationError(
        isCodingQuestion
          ? 'Please write and submit your code first.'
          : 'Please write and submit your answer first.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const qId = currentQuestion.questionId || currentQuestion._id || currentQuestion.id;
      const res = await apiService.submitInterviewEvaluation(
        sessionId,
        qId,
        userAnswer,
        selectedLanguage
      );

      const evalData = res.data?.evaluation || res.evaluation;
      const execData = res.data?.executionResult || null;

      setEvaluationResult(evalData);
      setExecutionResult(execData);

      // Update question in local questions state
      setQuestions((prev) =>
        prev.map((q, idx) =>
          idx === currentIndex
            ? {
                ...q,
                userAnswer,
                language: selectedLanguage,
                isEvaluated: true,
                evaluation: evalData,
                executionResult: execData,
              }
            : q
        )
      );

      // Update session status if returned completed
      if (res.data?.sessionStatus === 'completed') {
        setIsSessionCompleted(true);
      }
    } catch (err) {
      console.error('Submission failed:', err);
      const errMsg =
        err.response?.data?.message ||
        'Execution service encountered an error. Please verify your code and retry.';
      setValidationError(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingSession) {
    return (
      <div className="py-24 text-center">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-brand-600 mb-3" />
        <p className="text-sm font-semibold text-slate-800">Setting Up Simulated Interview Environment...</p>
        <p className="text-xs text-slate-500 mt-1">Retrieving company question parameters and compiler rubrics</p>
      </div>
    );
  }

  // Completion Summary View
  if (isSessionCompleted) {
    const evaluatedList = questions.filter((q) => q.isEvaluated && q.evaluation);
    const avgScore =
      evaluatedList.length > 0
        ? Math.round(
            evaluatedList.reduce((acc, q) => acc + (q.evaluation.overallScore || 0), 0) /
              evaluatedList.length
          )
        : (session?.overallScore || 0);

    const avgTech =
      evaluatedList.length > 0
        ? Math.round(
            evaluatedList.reduce((acc, q) => acc + (q.evaluation.technicalAccuracy || 0), 0) /
              evaluatedList.length
          )
        : (session?.technicalScore || 0);

    const avgComm =
      evaluatedList.length > 0
        ? Math.round(
            evaluatedList.reduce((acc, q) => acc + (q.evaluation.communication || 0), 0) /
              evaluatedList.length
          )
        : (session?.commScore || 0);

    return (
      <div className="max-w-3xl mx-auto space-y-6 py-6">
        <Card className="border-emerald-200/90 shadow-card">
          <CardHeader className="bg-emerald-50/50 pb-4 text-center border-b border-emerald-100">
            <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto mb-2 shadow-sm">
              <Award className="w-6 h-6" />
            </div>
            <CardTitle className="text-xl text-slate-900">
              Mock Interview Session Completed!
            </CardTitle>
            <p className="text-xs text-slate-600 mt-1">
              {session?.company || currentQuestion.company} • {session?.interviewType || 'Technical DSA'}
            </p>
          </CardHeader>

          <CardContent className="pt-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] text-slate-500 uppercase font-semibold block">Overall Performance</span>
                <span className="text-3xl font-extrabold text-emerald-600 mt-1 block">{avgScore}%</span>
                <p className="text-[11px] text-slate-400 mt-1">Verified Execution Score</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] text-slate-500 uppercase font-semibold block">Technical Accuracy</span>
                <span className="text-3xl font-extrabold text-brand-600 mt-1 block">{avgTech}%</span>
                <p className="text-[11px] text-slate-400 mt-1">Compiler & Test Cases</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] text-slate-500 uppercase font-semibold block">Communication</span>
                <span className="text-3xl font-extrabold text-indigo-600 mt-1 block">{avgComm}%</span>
                <p className="text-[11px] text-slate-400 mt-1">Code Structure & Clarity</p>
              </div>
            </div>

            {/* Questions breakdown */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Question Review & Real Compiler Results
              </h3>
              <div className="space-y-2">
                {questions.map((q, idx) => {
                  const status = q.executionResult?.status || q.evaluation?.status || (q.isEvaluated ? 'Evaluated' : 'Not Submitted');
                  const isAccepted = status === 'Accepted' || (q.evaluation?.passed && status !== 'Wrong Answer');
                  return (
                    <div
                      key={idx}
                      className="p-3.5 rounded-lg border border-slate-200 bg-white flex items-center justify-between"
                    >
                      <div>
                        <span className="text-xs font-semibold text-slate-900 block">
                          Q{idx + 1}: {q.title}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {q.category} • {q.difficulty}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={isAccepted ? 'success' : 'danger'} size="sm">
                          {status}
                        </Badge>
                        <span className="text-xs font-bold text-slate-800">
                          {q.evaluation?.overallScore ?? 0}%
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setIsSessionCompleted(false);
                            handleSelectQuestion(idx);
                          }}
                        >
                          Review
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>

          <CardFooter className="pt-4 flex flex-col sm:flex-row gap-3 justify-between bg-slate-50/50 border-t border-slate-100">
            <Link to="/app/interview">
              <Button variant="outline" size="md">
                Back to Mock Interviews
              </Button>
            </Link>
            <Link to="/app/dashboard">
              <Button variant="primary" size="md" rightIcon={ArrowRight}>
                View Dashboard Metrics
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // Determine current status variant
  const currentStatus = executionResult?.status || evaluationResult?.status;
  const isAcceptedStatus = currentStatus === 'Accepted';

  return (
    <div className="space-y-6">
      {/* Top Header with Timer and Progress */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-subtle flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Link to="/app/interview" className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                Live Simulation
              </span>
              <Badge variant="purple" size="sm">
                Question {currentIndex + 1} of {questions.length}
              </Badge>
              {currentQuestion.isEvaluated && (
                <Badge variant={isAcceptedStatus ? 'success' : 'danger'} size="sm" dot>
                  {currentStatus || 'Evaluated'}
                </Badge>
              )}
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
              {session?.company || currentQuestion.company} {session?.role || 'SDE-1'} Interview
            </h2>
          </div>
        </div>

        {/* Timer UI & Question Switcher */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-1.5">
            {questions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectQuestion(idx)}
                className={`w-7 h-7 rounded-lg text-xs font-bold transition-all ${
                  idx === currentIndex
                    ? 'bg-brand-600 text-white shadow-sm ring-2 ring-brand-300'
                    : q.executionResult?.status === 'Accepted'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : q.isEvaluated
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
                title={`Question ${idx + 1}: ${q.title}`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 font-mono text-xs sm:text-sm font-bold text-slate-800">
            <Clock className="w-4 h-4 text-brand-600" />
            <span>{formatTimer(secondsRemaining)}</span>
          </div>

          {evaluationResult && (
            <Button variant="primary" size="sm" onClick={handleNextQuestion} rightIcon={ArrowRight}>
              {currentIndex < questions.length - 1 ? 'Next Question' : 'Finish Session'}
            </Button>
          )}
        </div>
      </div>

      {/* Validation Alert */}
      {validationError && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span className="font-semibold">{validationError}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setValidationError('')}>Dismiss</Button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Problem Statement & Hints & Public Test Cases (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle>{currentQuestion.title}</CardTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="warning" size="sm">{currentQuestion.difficulty}</Badge>
                  <span className="text-xs text-slate-400">{currentQuestion.category}</span>
                  {isCodingQuestion && (
                    <Badge variant="neutral" size="sm">Code Execution</Badge>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-2 space-y-4">
              <div className="text-xs text-slate-700 whitespace-pre-line leading-relaxed font-sans bg-slate-50/60 p-4 rounded-xl border border-slate-100">
                {currentQuestion.prompt}
              </div>

              {/* Sample Test Cases (if coding) */}
              {isCodingQuestion && Array.isArray(currentQuestion.testCases) && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 block">Sample Test Cases:</span>
                  <div className="space-y-2">
                    {currentQuestion.testCases
                      .filter((tc) => !tc.isHidden)
                      .slice(0, 2)
                      .map((tc, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] space-y-1">
                          <div className="text-slate-400"># Input:</div>
                          <pre className="whitespace-pre-wrap">{tc.input || 'None'}</pre>
                          <div className="text-slate-400 pt-1"># Expected Output:</div>
                          <pre className="text-emerald-400">{tc.expectedOutput}</pre>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Hints Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowHints(!showHints)}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1.5"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {showHints ? 'Hide Algorithmic Hints' : 'Need a hint? (Click to view)'}
                </button>

                {showHints && (
                  <div className="mt-2 p-3 bg-amber-50/70 border border-amber-200 rounded-lg space-y-1.5 text-xs text-amber-900">
                    {(currentQuestion.hints || []).map((hint, idx) => (
                      <p key={idx} className="flex items-start gap-1.5">
                        <span className="font-bold">•</span>
                        <span>{hint}</span>
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Code/Answer Editor or Post-Submission Compiler Results (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {!evaluationResult ? (
            /* Code / Answer Submission Editor */
            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div>
                  <CardTitle>
                    {isCodingQuestion ? 'Your Code Implementation' : 'Your Technical Answer & Explanation'}
                  </CardTitle>
                  <p className="text-xs text-slate-500">
                    {isCodingQuestion
                      ? 'Code will be compiled & executed against test cases on Judge0 sandbox'
                      : 'Provide your structured answer and reasoning'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {isCodingQuestion && (
                    <select
                      value={selectedLanguage}
                      onChange={(e) => setSelectedLanguage(e.target.value)}
                      className="text-xs bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-500"
                    >
                      <option value="java">Java (JDK 17)</option>
                      <option value="python">Python 3</option>
                      <option value="cpp">C++ (GCC)</option>
                      <option value="javascript">JavaScript (Node)</option>
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={() => setUserAnswer(currentQuestion.sampleCodeTemplate || '')}
                    className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 font-medium"
                    title="Reset template"
                  >
                    <RefreshCw className="w-3 h-3" /> Reset
                  </button>
                </div>
              </CardHeader>

              <CardContent className="pt-2">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <textarea
                    rows={17}
                    value={userAnswer}
                    onChange={(e) => {
                      setUserAnswer(e.target.value);
                      if (validationError) setValidationError('');
                    }}
                    placeholder={
                      isCodingQuestion
                        ? '// Write your solution here...\n// Press Submit Code to compile and execute against all test cases.'
                        : 'Write your answer, approach, and complexity analysis here...'
                    }
                    className="w-full font-mono text-xs bg-slate-900 text-slate-100 p-4 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-y leading-relaxed"
                  />

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-slate-400">
                      {userAnswer.length} characters written
                    </span>

                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      isLoading={isSubmitting}
                      rightIcon={isCodingQuestion ? Play : Send}
                      className="shadow-sm font-semibold"
                    >
                      {isCodingQuestion ? 'Submit Code' : 'Submit for AI Evaluation'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          ) : (
            /* Post-Submission AI / Compiler Evaluation Feedback */
            <Card className="border-brand-200/90 shadow-card animate-in fade-in duration-300">
              <CardHeader className="pb-3 bg-brand-50/40 flex flex-row items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle>
                      {isCodingQuestion ? 'Compiler Execution Results' : 'AI Evaluation & Score Breakdown'}
                    </CardTitle>
                    <Badge variant={isAcceptedStatus ? 'success' : 'danger'} size="sm" dot>
                      {currentStatus}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500">
                    {isCodingQuestion
                      ? `Executed on Judge0 Sandboxed Compiler (${selectedLanguage.toUpperCase()})`
                      : `Evaluated against ${session?.company || currentQuestion.company} rubric`}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Execution Score</span>
                  <span
                    className={`text-2xl font-bold ${
                      isAcceptedStatus ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {evaluationResult.overallScore}%
                  </span>
                </div>
              </CardHeader>

              <CardContent className="pt-4 space-y-5">
                {/* Compiler Output / Error Box if compilation or runtime error */}
                {executionResult?.compileOutput && (
                  <div className="p-3.5 bg-red-950 text-red-200 rounded-xl border border-red-800 font-mono text-xs space-y-1">
                    <div className="flex items-center gap-2 font-bold text-red-300">
                      <Terminal className="w-4 h-4 text-red-400" />
                      <span>Compilation Error Output:</span>
                    </div>
                    <pre className="whitespace-pre-wrap text-[11px] leading-relaxed pt-1">
                      {executionResult.compileOutput}
                    </pre>
                  </div>
                )}

                {executionResult?.runtimeError && (
                  <div className="p-3.5 bg-amber-950 text-amber-200 rounded-xl border border-amber-800 font-mono text-xs space-y-1">
                    <div className="flex items-center gap-2 font-bold text-amber-300">
                      <AlertCircle className="w-4 h-4 text-amber-400" />
                      <span>Runtime Error Stack Trace:</span>
                    </div>
                    <pre className="whitespace-pre-wrap text-[11px] leading-relaxed pt-1">
                      {executionResult.runtimeError}
                    </pre>
                  </div>
                )}

                {/* Test Cases Results List (for coding questions) */}
                {executionResult && Array.isArray(executionResult.testCaseResults) && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-800">
                        Test Cases: {executionResult.passedTestCases} / {executionResult.totalTestCases} Passed
                      </span>
                      <span className="text-slate-500">
                        {isAcceptedStatus ? 'All Required Tests Passed' : 'One or More Tests Failed'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {executionResult.testCaseResults.map((tc, idx) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-lg border text-xs ${
                            tc.passed
                              ? 'bg-emerald-50/50 border-emerald-200'
                              : 'bg-red-50/50 border-red-200'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {tc.passed ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              ) : (
                                <XCircle className="w-4 h-4 text-red-600" />
                              )}
                              <span className="font-bold text-slate-800">
                                {tc.isHidden ? `Hidden Test Case #${tc.testCaseIndex}` : `Test Case #${tc.testCaseIndex}`}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {tc.executionTime && (
                                <span className="text-[11px] text-slate-400 font-mono">{tc.executionTime}</span>
                              )}
                              <Badge variant={tc.passed ? 'success' : 'danger'} size="sm">
                                {tc.status}
                              </Badge>
                            </div>
                          </div>

                          {/* Show input / output details only for public test cases */}
                          {!tc.isHidden && (
                            <div className="mt-2 pt-2 border-t border-slate-200/60 font-mono text-[11px] grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700">
                              <div>
                                <span className="text-slate-400 block">Your Output:</span>
                                <span className={tc.passed ? 'text-emerald-700' : 'text-red-700'}>
                                  {tc.actualOutput !== undefined ? tc.actualOutput : '(No output)'}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-400 block">Expected Output:</span>
                                <span className="text-slate-900">{tc.expectedOutput}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3 Metrics: Technical Accuracy, Communication, Completeness */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">Technical</span>
                      <span className="font-bold text-slate-900">{evaluationResult.technicalAccuracy}%</span>
                    </div>
                    <ProgressBar
                      value={evaluationResult.technicalAccuracy}
                      size="sm"
                      variant={isAcceptedStatus ? 'success' : 'danger'}
                    />
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">Communication</span>
                      <span className="font-bold text-slate-900">{evaluationResult.communication}%</span>
                    </div>
                    <ProgressBar value={evaluationResult.communication} size="sm" variant="brand" />
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">Completeness</span>
                      <span className="font-bold text-slate-900">{evaluationResult.completeness}%</span>
                    </div>
                    <ProgressBar
                      value={evaluationResult.completeness}
                      size="sm"
                      variant={isAcceptedStatus ? 'sky' : 'danger'}
                    />
                  </div>
                </div>

                {/* Feedback Note */}
                {evaluationResult.aiFeedback && (
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 leading-relaxed">
                    <span className="font-semibold text-slate-900 block mb-0.5">Evaluation Feedback:</span>
                    {evaluationResult.aiFeedback}
                  </div>
                )}

                {/* Strengths & Weaknesses */}
                <div className="space-y-3">
                  {evaluationResult.strengths?.length > 0 && (
                    <div>
                      <span className="text-xs font-semibold text-emerald-800 block mb-1">
                        Key Strengths Identified
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-700 bg-emerald-50/40 border border-emerald-200 p-3 rounded-lg">
                        {evaluationResult.strengths.map((str, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-emerald-600 font-bold shrink-0">✓</span>
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {evaluationResult.areasForImprovement?.length > 0 && (
                    <div>
                      <span className="text-xs font-semibold text-amber-800 block mb-1">
                        Areas for Improvement
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-700 bg-amber-50/40 border border-amber-200 p-3 rounded-lg">
                        {evaluationResult.areasForImprovement.map((imp, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-amber-600 font-bold shrink-0">!</span>
                            <span>{imp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Reference Benchmark Solution */}
                {currentQuestion.modelAnswer && (
                  <div>
                    <span className="text-xs font-semibold text-slate-700 block mb-1">
                      Model Benchmark Solution Summary
                    </span>
                    <div className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs whitespace-pre-line leading-relaxed">
                      {currentQuestion.modelAnswer}
                    </div>
                  </div>
                )}
              </CardContent>

              <CardFooter className="pt-3 flex justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEvaluationResult(null);
                    setExecutionResult(null);
                  }}
                >
                  Edit & Re-submit Code
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleNextQuestion}
                  rightIcon={ArrowRight}
                >
                  {currentIndex < questions.length - 1 ? 'Proceed to Next Question' : 'Complete Session'}
                </Button>
              </CardFooter>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewSessionPage;
