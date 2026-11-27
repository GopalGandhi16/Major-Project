import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  Clock,
  ChevronRight,
  BookOpen,
  Code2,
  Award,
  ArrowLeft,
  Building2,
  FileText,
  Target,
  AlertCircle,
  Trash2,
  Loader2,
  CheckSquare,
  Sparkles,
} from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import ProgressBar from '../../components/ui/ProgressBar';
import { apiService } from '../../services/api';

export const PreparationDetailPage = () => {
  const { planId } = useParams();
  const navigate = useNavigate();

  const [plan, setPlan] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [togglingTaskId, setTogglingTaskId] = useState(null);
  const [activeDayFilter, setActiveDayFilter] = useState('all');
  const [showContextDetails, setShowContextDetails] = useState(true);

  const loadPlan = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiService.getPreparationPlanById(planId);
      setPlan(data);
    } catch (err) {
      console.error('Failed to load preparation plan:', err);
      setError(err?.response?.data?.message || err.message || 'Unable to load this preparation plan.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPlan();
  }, [planId]);

  const handleToggleTask = async (taskId) => {
    if (togglingTaskId) return;
    setTogglingTaskId(taskId);
    try {
      const updatedPlan = await apiService.togglePreparationTask(planId, taskId);
      setPlan(updatedPlan);
    } catch (err) {
      console.error('Failed to update task:', err);
      alert(err?.response?.data?.message || 'Failed to update task status.');
    } finally {
      setTogglingTaskId(null);
    }
  };

  const handleDeletePlan = async () => {
    if (!window.confirm('Delete this preparation sprint permanently?')) return;
    try {
      await apiService.deletePreparationPlan(planId);
      navigate('/app/preparation');
    } catch (err) {
      console.error('Failed to delete plan:', err);
      alert(err?.response?.data?.message || 'Could not delete plan.');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-56 bg-slate-200 rounded" />
        <div className="h-32 bg-white rounded-xl border border-slate-200" />
        <div className="h-44 bg-white rounded-xl border border-slate-200" />
        <div className="h-64 bg-white rounded-xl border border-slate-200" />
      </div>
    );
  }

  if (error || !plan) {
    return (
      <Card className="border-red-200 bg-red-50/40">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-red-900">Unable to open preparation sprint</h2>
              <p className="text-xs text-red-700 mt-0.5">{error || 'Sprint not found.'}</p>
            </div>
          </div>
          <Link to="/app/preparation">
            <Button variant="outline" size="sm" leftIcon={ArrowLeft}>
              Back to Roadmaps
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const roadmap = plan.dailyRoadmap || [];
  const filteredDays = roadmap.filter((d) => {
    if (activeDayFilter === 'completed') return d.completed;
    if (activeDayFilter === 'pending') return !d.completed;
    return true;
  });

  const companyCtx = plan.companyContext || {};
  const studentCtx = plan.studentContext || {};

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Delete */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/app/preparation" className="hover:text-slate-800 flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sprints
          </Link>
          <ChevronRight className="w-3 h-3 text-slate-400" />
          <span className="font-semibold text-slate-900 truncate max-w-[260px] sm:max-w-md">{plan.title}</span>
        </div>

        <Button variant="ghost" size="sm" leftIcon={Trash2} onClick={handleDeletePlan} className="text-red-600 hover:bg-red-50">
          Delete
        </Button>
      </div>

      {/* Plan Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">{plan.company} — {plan.role}</h1>
            <Badge variant="primary" size="sm">{plan.durationDays}-Day Sprint</Badge>
            <Badge variant={plan.status === 'Completed' ? 'success' : 'warning'} size="sm" dot>
              {plan.status}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Level: <span className="font-semibold text-slate-700">{plan.level}</span> • {plan.completedTasks} of {plan.totalTasks} Tasks Completed • Started {plan.startDate}
            {companyCtx.pageStart ? ` • Source PDF pp. ${companyCtx.pageStart}–${companyCtx.pageEnd}` : ''}
          </p>
        </div>

        <div className="w-full md:w-64 space-y-1.5 shrink-0">
          <ProgressBar
            value={plan.progressPercentage || 0}
            showValue
            label={`Sprint Progress (Day ${plan.currentDay || 1}/${plan.durationDays})`}
            variant={plan.progressPercentage === 100 ? 'success' : 'brand'}
            size="md"
          />
        </div>
      </div>

      {/* Personalization Context Panel (JD + Eligibility + Rounds + Skill Gaps) */}
      <Card className="border-slate-200/90">
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-600" />
            <CardTitle className="text-sm">Personalization & Official Company Blueprint</CardTitle>
          </div>
          <button
            type="button"
            onClick={() => setShowContextDetails((s) => !s)}
            className="text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            {showContextDetails ? 'Hide Details' : 'Show Details'}
          </button>
        </CardHeader>

        {showContextDetails && (
          <CardContent className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Official Company Intel */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-brand-600" />
                Official Company & Role Criteria
              </div>
              <div className="flex flex-wrap gap-1.5">
                {companyCtx.ctc && <Badge variant="success" size="sm">CTC: {companyCtx.ctc}</Badge>}
                {companyCtx.stipend && <Badge variant="primary" size="sm">Stipend: {companyCtx.stipend}</Badge>}
                {companyCtx.locations && <Badge variant="neutral" size="sm">{companyCtx.locations}</Badge>}
              </div>
              {companyCtx.academicRequirements && (
                <div>
                  <span className="font-semibold text-slate-700">Eligibility: </span>
                  <span className="text-slate-600">{companyCtx.academicRequirements.slice(0, 180)}</span>
                </div>
              )}
              {companyCtx.selectionProcess && (
                <div>
                  <span className="font-semibold text-slate-700">Selection Rounds: </span>
                  <span className="text-slate-600 whitespace-pre-line">
                    {companyCtx.selectionProcess.slice(0, 260)}
                    {companyCtx.selectionProcess.length > 260 ? '...' : ''}
                  </span>
                </div>
              )}
            </div>

            {/* Student Personalization Basis */}
            <div className="p-3.5 rounded-xl bg-indigo-50/40 border border-indigo-100 space-y-2.5">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-indigo-600" />
                Tailored to Your Resume & Skill Gaps
              </div>
              <div className="text-slate-600">
                Resume Score: <strong className="text-slate-900">{studentCtx.resumeAtsScore || 0}%</strong>
                {studentCtx.cgpa ? <> • CGPA: <strong className="text-slate-900">{studentCtx.cgpa}</strong></> : ''}
              </div>
              {studentCtx.missingSkills?.length > 0 && (
                <div>
                  <span className="font-semibold text-amber-800 block mb-1">Priority Gaps Addressed in Sprint:</span>
                  <div className="flex flex-wrap gap-1">
                    {studentCtx.missingSkills.map((sk, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-medium text-[11px]">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {studentCtx.matchedSkills?.length > 0 && (
                <div>
                  <span className="font-semibold text-emerald-800 block mb-1">Your Verified Strengths Leveraged:</span>
                  <div className="flex flex-wrap gap-1">
                    {studentCtx.matchedSkills.map((sk, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-medium text-[11px]">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-slate-400 font-medium">Filter Days:</span>
        {[
          { key: 'all', label: `All ${plan.durationDays} Days` },
          { key: 'pending', label: `Pending (${roadmap.filter((d) => !d.completed).length})` },
          { key: 'completed', label: `Completed (${roadmap.filter((d) => d.completed).length})` },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setActiveDayFilter(f.key)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
              activeDayFilter === f.key
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Day-by-Day Detailed Cards */}
      <div className="space-y-4">
        {filteredDays.map((dayItem) => (
          <Card
            key={dayItem.day}
            className={`transition-all ${
              dayItem.isCurrent
                ? 'border-brand-300 ring-2 ring-brand-500/10 shadow-card'
                : dayItem.completed
                ? 'border-emerald-200/80 bg-emerald-50/10'
                : 'border-slate-200'
            }`}
          >
            <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ${
                    dayItem.completed
                      ? 'bg-emerald-100 text-emerald-800'
                      : dayItem.isCurrent
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  D{dayItem.day}
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <CardTitle className="text-sm sm:text-base">{dayItem.title}</CardTitle>
                    {dayItem.isCurrent && <Badge variant="primary" size="sm" dot>Current Day</Badge>}
                    {dayItem.completed && <Badge variant="success" size="sm">Completed</Badge>}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5 flex-wrap">
                    <span>{dayItem.phase}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                      <Clock className="w-3 h-3" /> Est. {dayItem.estimatedHours || 3} hrs
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {(dayItem.topics || []).map((top) => (
                  <span
                    key={top}
                    className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600"
                  >
                    {top}
                  </span>
                ))}
              </div>
            </CardHeader>

            <CardContent className="pt-2 space-y-4">
              {/* Structured Daily Study Metadata */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {dayItem.learningObjectives && (
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <div className="font-semibold text-slate-700 flex items-center gap-1.5 mb-1">
                      <BookOpen className="w-3.5 h-3.5 text-blue-600" /> Learning Objectives
                    </div>
                    <p className="text-slate-600 leading-relaxed">{dayItem.learningObjectives}</p>
                  </div>
                )}

                {dayItem.companySpecificPrep && (
                  <div className="p-3 rounded-lg bg-indigo-50/50 border border-indigo-100">
                    <div className="font-semibold text-indigo-900 flex items-center gap-1.5 mb-1">
                      <Building2 className="w-3.5 h-3.5 text-indigo-600" /> Company-Specific Prep
                    </div>
                    <p className="text-slate-700 leading-relaxed">{dayItem.companySpecificPrep}</p>
                  </div>
                )}

                {dayItem.dsaPractice && (
                  <div className="p-3 rounded-lg bg-purple-50/40 border border-purple-100">
                    <div className="font-semibold text-purple-900 flex items-center gap-1.5 mb-1">
                      <Code2 className="w-3.5 h-3.5 text-purple-600" /> Technical / DSA Practice
                    </div>
                    <p className="text-slate-700 leading-relaxed">{dayItem.dsaPractice}</p>
                  </div>
                )}

                {dayItem.completionCriteria && (
                  <div className="p-3 rounded-lg bg-emerald-50/40 border border-emerald-100">
                    <div className="font-semibold text-emerald-900 flex items-center gap-1.5 mb-1">
                      <Award className="w-3.5 h-3.5 text-emerald-600" /> Completion Criteria
                    </div>
                    <p className="text-slate-700 leading-relaxed">{dayItem.completionCriteria}</p>
                  </div>
                )}
              </div>

              {/* Exercises / Assessments */}
              {dayItem.exercises?.length > 0 && (
                <div className="text-xs px-3 py-2.5 rounded-lg bg-amber-50/40 border border-amber-100">
                  <span className="font-semibold text-amber-900 flex items-center gap-1.5 mb-1">
                    <FileText className="w-3.5 h-3.5 text-amber-600" /> Recommended Exercises & Self-Assessment
                  </span>
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                    {dayItem.exercises.map((ex, i) => (
                      <li key={i}>{ex}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Checkable Daily Tasks */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <CheckSquare className="w-3.5 h-3.5 text-brand-600" /> Daily Action Tasks (Click to mark complete):
                </span>
                <div className="space-y-2">
                  {(dayItem.tasks || []).map((task) => {
                    const isBusy = togglingTaskId === task.id;
                    return (
                      <div
                        key={task.id}
                        onClick={() => handleToggleTask(task.id)}
                        className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-3 cursor-pointer transition-colors select-none ${
                          task.completed
                            ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900'
                            : 'bg-white border-slate-200 text-slate-800 hover:border-brand-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {isBusy ? (
                            <Loader2 className="w-4 h-4 text-brand-600 animate-spin shrink-0" />
                          ) : task.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                          )}
                          <span className={task.completed ? 'line-through text-slate-500' : 'font-medium'}>
                            {task.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {task.estimatedMinutes && (
                            <span className="text-[11px] text-slate-400">{task.estimatedMinutes}m</span>
                          )}
                          {task.link && (
                            <span className="hidden sm:inline text-[11px] text-brand-600 font-mono bg-brand-50 px-2 py-0.5 rounded">
                              {task.link}
                            </span>
                          )}
                          <Badge variant={task.type === 'problem' ? 'purple' : task.type === 'assessment' ? 'warning' : 'neutral'} size="sm">
                            {task.type}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default PreparationDetailPage;
