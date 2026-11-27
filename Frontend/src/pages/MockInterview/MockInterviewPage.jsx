import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Bot,
  Play,
  Clock,
  Sparkles,
  CheckCircle2,
  Award,
  ArrowRight,
  ShieldAlert,
  Trash2,
  Search,
  Building2,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent, CardFooter } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Badge from '../../components/ui/Badge';
import { apiService } from '../../services/api';

export const MockInterviewPage = () => {
  const navigate = useNavigate();

  const [company, setCompany] = useState('Juspay');
  const [role, setRole] = useState('SDE-1 (Backend)');
  const [interviewType, setInterviewType] = useState('Technical DSA');
  const [difficulty, setDifficulty] = useState('Medium-Hard');
  const [questionCount, setQuestionCount] = useState('3');

  const [catalogCompanies, setCatalogCompanies] = useState([]);
  const [companySearch, setCompanySearch] = useState('');
  const [pastSessions, setPastSessions] = useState([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState(null);

  // Load catalog and past sessions on mount
  useEffect(() => {
    loadSessions();
    loadCatalog();
  }, []);

  const loadSessions = async () => {
    setIsLoadingSessions(true);
    try {
      const data = await apiService.getMockInterviewSessions();
      setPastSessions(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      console.error('Failed to load past sessions:', err);
      setError('Unable to load past mock interview sessions.');
    } finally {
      setIsLoadingSessions(false);
    }
  };

  const loadCatalog = async () => {
    try {
      const data = await apiService.getPreparationCatalog();
      if (data?.success && Array.isArray(data.companies)) {
        setCatalogCompanies(data.companies);
      }
    } catch (err) {
      console.warn('Could not load recruiter catalog, using default recruiters:', err);
    }
  };

  const handleStartInterview = async (e) => {
    e.preventDefault();
    if (!company.trim()) return;

    setIsStarting(true);
    setError(null);
    try {
      const session = await apiService.startMockInterviewSession({
        company: company.trim(),
        role: role.trim() || 'Software Engineer',
        interviewType,
        difficulty,
        questionCount,
      });

      if (session?._id) {
        navigate(`/app/interview/${session._id}`);
      } else {
        throw new Error('Failed to generate interview session.');
      }
    } catch (err) {
      console.error('Failed to start interview:', err);
      setError(err.response?.data?.message || 'Failed to start interview session. Please try again.');
      setIsStarting(false);
    }
  };

  const handleDeleteSession = async (e, sessionId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this interview record?')) return;

    try {
      await apiService.deleteMockInterviewSession(sessionId);
      setPastSessions((prev) => prev.filter((s) => s._id !== sessionId && s.id !== sessionId));
    } catch (err) {
      console.error('Failed to delete session:', err);
      alert('Could not delete session. Please try again.');
    }
  };

  // Filter companies for autocomplete / quick-pick
  const filteredCompanies = catalogCompanies
    .filter((c) => c.company_name?.toLowerCase().includes(companySearch.toLowerCase()))
    .slice(0, 8);

  const popularRecruiters = ['Juspay', 'Nutanix', 'Cognizant', 'Schneider Electric', 'EPAM', 'DE Shaw', 'TCS'];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          AI Placement Mock Interviews
          <Badge variant="purple" size="sm">Live Evaluation</Badge>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Simulate timed technical, systems, and behavioral rounds tailored to any campus recruiter with automated AI scoring rubrics.
        </p>
      </div>

      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setError(null)}>Dismiss</Button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Setup Configuration Form (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border-brand-200/80 shadow-card">
            <CardHeader className="pb-3 bg-brand-50/30">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold text-xs">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <CardTitle>Configure Interview Session</CardTitle>
                  <p className="text-xs text-slate-500">Personalized to target company and role</p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-4">
              <form onSubmit={handleStartInterview} className="space-y-4">
                {/* Company Selection */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Recruiter
                  </label>
                  <div className="space-y-2">
                    <Input
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. Nutanix, Juspay, Cognizant..."
                      leftIcon={Building2}
                      required
                    />
                    {/* Quick Pick Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {popularRecruiters.map((rec) => (
                        <button
                          key={rec}
                          type="button"
                          onClick={() => {
                            setCompany(rec);
                            if (rec === 'Nutanix') setRole('SRE Role - Intern');
                            else if (rec === 'Cognizant') setRole('Engineer Trainee');
                            else if (rec === 'Schneider Electric') setRole('Graduate Engineer Trainee');
                            else if (rec === 'Juspay') setRole('SDE-1 (Backend)');
                          }}
                          className={`px-2 py-0.5 text-[11px] rounded-md font-medium border transition-colors ${
                            company.toLowerCase() === rec.toLowerCase()
                              ? 'bg-brand-50 border-brand-300 text-brand-700 font-semibold'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {rec}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <Input
                  label="Role Designation"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. SDE-1 Backend, Systems Intern"
                />

                <Select
                  label="Interview Type"
                  value={interviewType}
                  onChange={(e) => setInterviewType(e.target.value)}
                  options={[
                    { value: 'Technical DSA', label: 'Technical DSA (Trees, Graphs, DP)' },
                    { value: 'System Design & Concurrency', label: 'System Design & Concurrency (LLD/HLD)' },
                    { value: 'Core CS & OS', label: 'Core CS (OS, DBMS, Networks)' },
                    { value: 'Behavioral & Leadership', label: 'Behavioral & Culture (STAR method)' },
                  ]}
                />

                <div className="grid grid-cols-2 gap-3">
                  <Select
                    label="Difficulty Level"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    options={[
                      { value: 'Medium', label: 'Medium' },
                      { value: 'Medium-Hard', label: 'Medium-Hard' },
                      { value: 'Hard', label: 'Hard' },
                    ]}
                  />

                  <Select
                    label="Question Count"
                    value={questionCount}
                    onChange={(e) => setQuestionCount(e.target.value)}
                    options={[
                      { value: '1', label: '1 Question (Quick)' },
                      { value: '3', label: '3 Questions (Standard)' },
                      { value: '5', label: '5 Questions (Full)' },
                    ]}
                  />
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-500 space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                    <Clock className="w-3.5 h-3.5 text-brand-600" />
                    Estimated Duration: ~{parseInt(questionCount, 10) * 10} Minutes
                  </div>
                  <p>Includes live coding/explanation editor, countdown timer, and automated post-submission AI scoring.</p>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    className="w-full shadow-sm"
                    rightIcon={Play}
                    isLoading={isStarting}
                  >
                    Start Timed Interview
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right: Past Sessions & Rubric Guidelines (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Past Sessions */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle>Previous Mock Sessions</CardTitle>
                <p className="text-xs text-slate-500">Review past score breakdowns and AI feedback</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={loadSessions}
                  className="p-1 h-7 w-7 text-slate-400 hover:text-slate-700"
                  title="Refresh Sessions"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSessions ? 'animate-spin' : ''}`} />
                </Button>
                <Badge variant="neutral" size="sm">
                  {pastSessions.length} {pastSessions.length === 1 ? 'Session' : 'Sessions'}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="pt-2 space-y-3.5">
              {isLoadingSessions ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-brand-600" />
                  Loading interview records from MongoDB...
                </div>
              ) : pastSessions.length === 0 ? (
                <div className="py-10 text-center px-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/50">
                  <Bot className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                  <p className="text-xs font-semibold text-slate-700">No Mock Interviews Taken Yet</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    Select a recruiter on the left and start your first simulated interview to generate AI-evaluated scores and rubric feedback.
                  </p>
                </div>
              ) : (
                pastSessions.map((session) => {
                  const sId = session._id || session.id;
                  const isCompleted = session.status === 'completed' || session.overallScore !== null;
                  const formattedDate = session.createdAt
                    ? new Date(session.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'Recent';

                  return (
                    <div
                      key={sId}
                      className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="primary" size="sm">{session.company}</Badge>
                          <span className="text-xs font-semibold text-slate-800">{session.interviewType}</span>
                          {session.status === 'in_progress' && (
                            <Badge variant="warning" size="sm" dot>In Progress</Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {formattedDate} • {session.role} ({session.difficulty})
                        </p>
                        {isCompleted && session.technicalScore !== null && (
                          <div className="flex items-center gap-3 text-xs pt-1">
                            <span className="text-slate-600">
                              Technical: <strong className="text-slate-900">{session.technicalScore}%</strong>
                            </span>
                            <span>•</span>
                            <span className="text-slate-600">
                              Communication: <strong className="text-slate-900">{session.commScore || session.technicalScore}%</strong>
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {session.overallScore !== null ? (
                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Score</span>
                            <span className="text-xl font-bold text-emerald-600">{session.overallScore}%</span>
                          </div>
                        ) : (
                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Questions</span>
                            <span className="text-sm font-semibold text-slate-600">
                              {session.questions?.length || session.questionCount || 3} Qs
                            </span>
                          </div>
                        )}

                        <Link to={`/app/interview/${sId}`}>
                          <Button variant="outline" size="sm" rightIcon={ArrowRight}>
                            {session.status === 'in_progress' ? 'Resume' : 'Review'}
                          </Button>
                        </Link>

                        <button
                          type="button"
                          onClick={(e) => handleDeleteSession(e, sId)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                          title="Delete Session"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* AI Evaluation Rubric Information */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Evaluation Dimension Rubrics</CardTitle>
              <p className="text-xs text-slate-500">How your mock interview answers are evaluated</p>
            </CardHeader>
            <CardContent className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-slate-100 bg-slate-50">
                <span className="font-bold text-slate-900 block mb-1">1. Technical Accuracy</span>
                <p className="text-slate-500">Correct time/space complexity, algorithmic correctness, and proper edge case coverage.</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-slate-50">
                <span className="font-bold text-slate-900 block mb-1">2. Communication</span>
                <p className="text-slate-500">Clarity of reasoning, explaining tradeoffs, and structured approach before coding.</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-slate-50">
                <span className="font-bold text-slate-900 block mb-1">3. Completeness</span>
                <p className="text-slate-500">Full handling of problem constraints, clean variable naming, and verification test cases.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MockInterviewPage;
