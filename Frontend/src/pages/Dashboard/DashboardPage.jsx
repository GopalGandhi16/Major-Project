import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CheckCircle,
  Building2,
  CalendarCheck,
  ArrowRight,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Briefcase,
  Target,
  Clock,
  FileSearch,
  Award,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import StatCard from '../../components/dashboard/StatCard';
import Button from '../../components/ui/Button';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import ProgressBar from '../../components/ui/ProgressBar';

const formatRelativeDate = (dateInput) => {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const stats = await apiService.getDashboardData();
      setData(stats);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setError(err?.response?.data?.message || err.message || 'Unable to load dashboard metrics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 bg-white rounded-xl border border-slate-200" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-white rounded-xl border border-slate-200" />
          ))}
        </div>
        <div className="h-24 bg-white rounded-xl border border-slate-200" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 h-64 bg-white rounded-xl border border-slate-200" />
          <div className="lg:col-span-7 h-64 bg-white rounded-xl border border-slate-200" />
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <Card className="border-red-200 bg-red-50/40">
        <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-red-900">Failed to load your live dashboard</h2>
              <p className="text-xs text-red-700 mt-0.5">{error}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" leftIcon={RefreshCw} onClick={loadData}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const catalog = data?.catalog || {};
  const resume = data?.resume || {};
  const prep = data?.preparation || {};
  const analysis = data?.analysis || {};
  const activeSprint = prep.activeSprint || null;
  const readinessScore = data?.readinessScore;
  const readinessBreakdown = data?.readinessBreakdown || [];
  const recommendedActions = data?.recommendedActions || [];
  const recentActivities = data?.recentActivities || [];

  const targetCompany = data?.user?.targetCompany || user?.targetCompany || null;
  const targetRole = data?.user?.targetRole || user?.targetRole || null;

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-subtle">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Welcome back, {(data?.user?.name || user?.name || 'Candidate').split(' ')[0]}
            </h1>
            <Badge variant="primary" size="sm" dot>CDPC 2027 Drive</Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            {targetCompany ? (
              <>
                Targeting <span className="font-semibold text-slate-800">{targetCompany}</span>
                {targetRole ? ` (${targetRole})` : ''}. Tracking live progress across {catalog.totalCompanies || 103} campus recruiters.
              </>
            ) : (
              <>
                Browse {catalog.totalCompanies || 103} verified campus recruiters ({catalog.totalRoles || 128} roles) or set your target company in Profile.
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Button variant="ghost" size="sm" leftIcon={RefreshCw} onClick={loadData}>
            Refresh
          </Button>
          <Link to="/app/preparation">
            <Button variant="outline" size="sm" leftIcon={CalendarCheck}>
              Sprints
            </Button>
          </Link>
          <Link to="/app/companies">
            <Button variant="primary" size="sm" rightIcon={ArrowRight}>
              Explore Companies
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Key Real Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Placement Catalog"
          value={`${catalog.totalCompanies ?? 0} Companies`}
          subtitle={`${catalog.totalRoles ?? 0} verified job roles`}
          icon={Building2}
          iconBg="bg-indigo-50 text-indigo-600"
          badge={{
            text: catalog.hasAcademicProfile
              ? `${catalog.eligibleCompanies ?? 0} Eligible`
              : 'Add CGPA for Eligibility',
            variant: catalog.hasAcademicProfile ? 'success' : 'warning',
          }}
        />

        <StatCard
          title="Resume Quality Score"
          value={resume.hasResume && resume.resumeScore !== null ? `${resume.resumeScore}%` : 'Not Uploaded'}
          subtitle={
            resume.hasResume
              ? `${resume.verifiedSkillsCount || 0} extracted skills`
              : 'Upload PDF resume to score'
          }
          icon={FileText}
          iconBg="bg-blue-50 text-blue-600"
          badge={{
            text: resume.hasResume ? 'Parsed' : 'Action Needed',
            variant: resume.hasResume ? 'success' : 'neutral',
          }}
        />

        <StatCard
          title="Preparation Sprints"
          value={`${prep.totalPlans ?? 0} ${prep.totalPlans === 1 ? 'Plan' : 'Plans'}`}
          subtitle={
            prep.totalTasks > 0
              ? `${prep.completedTasks}/${prep.totalTasks} tasks completed`
              : 'No sprints generated yet'
          }
          icon={CalendarCheck}
          iconBg="bg-emerald-50 text-emerald-600"
          badge={{
            text: prep.totalPlans > 0 ? `${prep.overallProgress}% Done` : 'Start Sprint',
            variant: prep.overallProgress >= 50 ? 'success' : 'primary',
          }}
        />

        <StatCard
          title="Eligible Recruiters"
          value={
            catalog.hasAcademicProfile
              ? `${catalog.eligibleCompanies ?? 0} / ${catalog.totalCompanies ?? 0}`
              : 'Set CGPA'
          }
          subtitle={
            catalog.hasAcademicProfile
              ? `${catalog.eligibleRoles ?? 0} matching roles (CGPA: ${data?.user?.cgpa})`
              : 'Update academic profile'
          }
          icon={CheckCircle}
          iconBg="bg-purple-50 text-purple-600"
          badge={{
            text: targetCompany || 'No Target Set',
            variant: targetCompany ? 'purple' : 'neutral',
          }}
        />
      </div>

      {/* Active Sprint Banner OR Empty Sprint CTA */}
      {activeSprint ? (
        <Card className="border-brand-200/80 bg-brand-50/30">
          <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 w-full sm:w-auto">
              <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shrink-0 font-bold text-sm">
                D{activeSprint.currentDay}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
                    {activeSprint.status === 'Completed' ? 'Sprint Completed' : 'Active Sprint'}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs text-slate-600 font-medium">
                    {activeSprint.company} ({activeSprint.durationDays}-Day)
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {activeSprint.currentDayTitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
              <div className="w-36 hidden md:block">
                <ProgressBar
                  value={activeSprint.progressPercentage}
                  showValue
                  label={`${activeSprint.completedTasks}/${activeSprint.totalTasks} tasks`}
                  size="sm"
                />
              </div>
              <Link to={`/app/preparation/${activeSprint.id}`}>
                <Button variant="primary" size="sm" rightIcon={ArrowRight}>
                  {activeSprint.status === 'Completed' ? 'Review Sprint' : `Resume Day ${activeSprint.currentDay}`}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed border-slate-300 bg-white">
          <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">No Active Preparation Sprint Yet</h3>
                <p className="text-xs text-slate-500">
                  Pick any of the {catalog.totalCompanies || 103} campus companies to generate a personalized 7-day or 15-day roadmap.
                </p>
              </div>
            </div>
            <Link to="/app/preparation">
              <Button variant="primary" size="sm" rightIcon={ArrowRight}>
                Generate Sprint
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Main Grid: Live Readiness Breakdown & Next Recommended Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Readiness & Preparation Progress (5 cols) */}
        <div className="lg:col-span-5">
          <Card className="h-full flex flex-col justify-between">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                  <Target className="w-4 h-4" />
                </div>
                <div>
                  <CardTitle>Live Readiness Overview</CardTitle>
                  <p className="text-xs text-slate-500">
                    Computed from your real database records
                  </p>
                </div>
              </div>
              <Link
                to="/app/skill-gap"
                className="text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                Skill Gap
              </Link>
            </CardHeader>

            <CardContent className="pt-2 pb-5 flex-1 flex flex-col justify-between gap-5">
              {readinessScore !== null ? (
                <>
                  <div className="flex items-center gap-5 p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="relative flex items-center justify-center w-20 h-20 shrink-0">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <path
                          className="text-slate-200"
                          strokeWidth="3.5"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                          className="text-brand-600 transition-all duration-700"
                          strokeDasharray={`${readinessScore}, 100`}
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      <div className="absolute flex flex-col items-center justify-center">
                        <span className="text-lg font-bold text-slate-900 leading-none">{readinessScore}%</span>
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-medium">Index</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-sm font-semibold text-slate-800 block">
                        {targetCompany ? `Target: ${targetCompany}` : 'Overall Placement Index'}
                      </span>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Average across {readinessBreakdown.length} verified signal{readinessBreakdown.length > 1 ? 's' : ''} ({analysis.jdCount || 0} JDs analyzed, {prep.totalPlans || 0} saved sprints).
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-xs font-semibold text-slate-700 block">Verified Signal Breakdown</span>
                    {readinessBreakdown.map((item) => (
                      <div key={item.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-700 font-medium">{item.label}</span>
                          <span className="font-semibold text-slate-800">{item.score}%</span>
                        </div>
                        <ProgressBar
                          value={item.score}
                          variant={item.score >= 75 ? 'success' : item.score >= 45 ? 'brand' : 'warning'}
                          size="sm"
                        />
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center space-y-2 my-auto">
                  <Award className="w-8 h-8 text-slate-400 mx-auto" />
                  <h4 className="text-sm font-semibold text-slate-800">No Readiness Signals Yet</h4>
                  <p className="text-xs text-slate-500">
                    Upload your resume, run a skill-gap analysis, or create a sprint to see your live readiness score.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Recommended Actions & Saved Sprints (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="h-full flex flex-col">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <CardTitle>Recommended Next Steps</CardTitle>
                  <p className="text-xs text-slate-500">Dynamically tailored to your current account state</p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-2 flex-1 space-y-3">
              {recommendedActions.length > 0 ? (
                recommendedActions.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={rec.priority === 'High' ? 'danger' : 'warning'} size="sm" dot>
                          {rec.priority} Priority
                        </Badge>
                      </div>
                      <h4 className="text-xs sm:text-sm font-semibold text-slate-900">{rec.title}</h4>
                      <p className="text-xs text-slate-500">{rec.description}</p>
                    </div>

                    <Link to={rec.route} className="shrink-0">
                      <Button variant="outline" size="sm" rightIcon={ArrowRight}>
                        {rec.cta}
                      </Button>
                    </Link>
                  </div>
                ))
              ) : (
                <div className="p-6 rounded-xl bg-emerald-50/50 border border-emerald-200 text-center space-y-1.5">
                  <CheckCircle className="w-7 h-7 text-emerald-600 mx-auto" />
                  <h4 className="text-sm font-semibold text-emerald-900">All Core Setup Milestones Complete</h4>
                  <p className="text-xs text-emerald-700">
                    Your resume, profile, JDs, and preparation sprints are all active.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Section: Recent Real Activity */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Activity</CardTitle>
            <p className="text-xs text-slate-500">Live history from your saved resumes, JDs, skill gaps, and sprints</p>
          </div>
          <Link to="/app/preparation" className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
            All Sprints <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </CardHeader>
        <CardContent className="pt-2">
          {recentActivities.length > 0 ? (
            <div className="space-y-3">
              {recentActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-0.5">
                    {act.type === 'resume' ? (
                      <FileText className="w-4 h-4 text-blue-600" />
                    ) : act.type === 'jd' ? (
                      <FileSearch className="w-4 h-4 text-purple-600" />
                    ) : act.type === 'preparation' ? (
                      <CalendarCheck className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Briefcase className="w-4 h-4 text-amber-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-slate-800">{act.title}</p>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500 flex-wrap">
                      <span>{act.meta}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Clock className="w-3 h-3" /> {formatRelativeDate(act.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-slate-500">
              No recorded activity yet. Upload a resume or generate your first company sprint to start tracking!
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardPage;
