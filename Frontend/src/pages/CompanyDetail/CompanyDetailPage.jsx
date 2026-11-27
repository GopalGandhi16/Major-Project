import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Clock,
  Code2,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Award,
  ChevronRight,
  Users,
  MapPin,
  Briefcase,
  DollarSign,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Loader2,
  Check,
  HelpCircle,
  Target
} from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent, CardFooter } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import ProgressBar from '../../components/ui/ProgressBar';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { mockCompanies } from '../../data/mockData';

export const CompanyDetailPage = () => {
  const { companyId } = useParams();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSettingTarget, setIsSettingTarget] = useState(false);
  const [targetSuccessMsg, setTargetSuccessMsg] = useState(false);

  const handleSetTarget = async () => {
    if (!company) return;
    setIsSettingTarget(true);
    try {
      await apiService.updateProfile({
        targetCompany: company.name,
        targetRole: company.role
      });
      updateUser({
        targetCompany: company.name,
        targetRole: company.role
      });
      setTargetSuccessMsg(true);
      setTimeout(() => setTargetSuccessMsg(false), 4000);
    } catch (err) {
      console.error('Failed to set target company:', err);
    } finally {
      setIsSettingTarget(false);
    }
  };

  // Student Eligibility Checker Form State
  const [eligibilityForm, setEligibilityForm] = useState({
    cgpa: user?.cgpa || '8.0',
    class10: '85',
    class12: '85',
    branch: user?.degree || 'Computer Science & Engineering',
    activeBacklogs: '0'
  });

  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState(null);
  const [evalError, setEvalError] = useState(null);

  useEffect(() => {
    async function loadCompanyDetail() {
      setLoading(true);
      setError(null);
      try {
        const data = await apiService.getCompanyById(companyId);
        if (data) {
          setCompany(data);
        } else {
          setError('Company details not found.');
        }
      } catch (err) {
        console.error('Error fetching company details:', err);
        setError('Failed to load company profile. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    if (companyId) {
      loadCompanyDetail();
    }
  }, [companyId]);

  const handleEligibilityCheck = async (e) => {
    e.preventDefault();
    if (!company) return;

    setEvaluating(true);
    setEvalError(null);
    try {
      const res = await apiService.checkPlacementEligibility(company.id, {
        cgpa: parseFloat(eligibilityForm.cgpa) || 0,
        class10: parseFloat(eligibilityForm.class10) || 0,
        class12: parseFloat(eligibilityForm.class12) || 0,
        branch: eligibilityForm.branch,
        activeBacklogs: parseInt(eligibilityForm.activeBacklogs, 10) || 0
      });

      if (res?.data) {
        setEvalResult(res.data);
      } else if (res?.success) {
        setEvalResult(res);
      } else {
        setEvalResult(res);
      }
    } catch (err) {
      console.error('Eligibility check error:', err);
      setEvalError('Failed to verify eligibility criteria. Please check input values.');
    } finally {
      setEvaluating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[420px] space-y-4">
        <Loader2 className="w-10 h-10 text-brand-600 animate-spin" />
        <p className="text-sm font-medium text-slate-600">
          Loading Placement Recruiter Profile...
        </p>
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="p-8 max-w-xl mx-auto text-center space-y-4 bg-white rounded-xl border border-slate-200">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Profile Not Found</h2>
        <p className="text-sm text-slate-600">
          {error || `Unable to locate details for company role '${companyId}'.`}
        </p>
        <Link to="/app/companies">
          <Button variant="primary" size="md">
            Return to Recruiter Directory
          </Button>
        </Link>
      </div>
    );
  }

  const categoryBadgeVariant = {
    'High CTC': 'purple',
    'Product': 'brand',
    'Enterprise': 'neutral',
    'Core Engineering': 'warning',
    'FinTech & Analytics': 'sky'
  }[company.category] || 'brand';

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/app/companies" className="hover:text-slate-800 transition-colors">
          Companies
        </Link>
        <ChevronRight className="w-3 h-3 text-slate-400" />
        <span className="text-slate-600">{company.name}</span>
        <ChevronRight className="w-3 h-3 text-slate-400" />
        <span className="font-semibold text-slate-900 truncate max-w-xs">{company.role}</span>
      </div>

      {/* Header Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-subtle flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 text-white font-bold text-xl flex items-center justify-center shadow-sm shrink-0">
            {company.logoText || 'CO'}
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {company.name}
              </h1>
              <Badge variant={categoryBadgeVariant} size="sm">
                {company.category}
              </Badge>
              <Badge variant="emerald" size="sm" dot>
                CDPC 2027 Verified
              </Badge>
            </div>

            <p className="text-sm font-semibold text-slate-700">
              {company.role}
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1 font-medium text-slate-700">
                <Briefcase className="w-3.5 h-3.5 text-brand-600" />
                {company.ctc}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {company.location}
              </span>
              {company.stipend && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
                    <Award className="w-3.5 h-3.5" />
                    Stipend: {company.stipend}
                  </span>
                </>
              )}
              {company.pageStart && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-slate-400 font-mono">
                    <BookOpen className="w-3.5 h-3.5" />
                    pp. {company.pageStart}–{company.pageEnd}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0 w-full sm:w-auto">
          {user?.targetCompany?.toLowerCase() === company.name.toLowerCase() ? (
            <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold shadow-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Your Primary Target</span>
            </div>
          ) : (
            <Button
              variant="outline"
              size="md"
              leftIcon={Target}
              onClick={handleSetTarget}
              isLoading={isSettingTarget}
              className="w-full sm:w-auto border-brand-300 text-brand-700 hover:bg-brand-50 shadow-sm"
            >
              Set as Target Company
            </Button>
          )}

          <Link
            to={`/app/preparation?company=${encodeURIComponent(company.name)}&role=${encodeURIComponent(company.role)}`}
            className="w-full sm:w-auto"
          >
            <Button variant="primary" size="md" rightIcon={ArrowRight} className="w-full sm:w-auto shadow-md">
              Create Preparation Plan
            </Button>
          </Link>
        </div>
      </div>

      {/* Target Recruiter Updated Success Alert */}
      {targetSuccessMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 flex items-center gap-2.5 shadow-subtle animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-semibold">
            {company.name} is now set as your primary target recruiter! Your header, readiness metrics, and roadmap are updated.
          </span>
        </div>
      )}

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Overview, JD, Skills, Selection Process, Criteria */}
        <div className="lg:col-span-7 space-y-6">
          {/* Company Overview */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-brand-600" />
                  Company & Role Overview
                </CardTitle>
                <p className="text-xs text-slate-500">Official description from placement specification</p>
              </div>
            </CardHeader>
            <CardContent className="pt-2 text-xs sm:text-sm text-slate-700 leading-relaxed space-y-3">
              <p>{company.overview || `${company.name} is hiring 2027 batch campus engineers for the ${company.role} role.`}</p>
            </CardContent>
          </Card>

          {/* Job Description & Responsibilities */}
          {company.jobDescription && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-brand-600" />
                  Job Description & Key Responsibilities
                </CardTitle>
                <p className="text-xs text-slate-500">Day-to-day focus and expected responsibilities</p>
              </CardHeader>
              <CardContent className="pt-2 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line space-y-2">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 font-sans text-xs leading-relaxed text-slate-800">
                  {company.jobDescription}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Required Skills & Competencies */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-brand-600" />
                  Required Technical & Functional Competencies
                </CardTitle>
                <p className="text-xs text-slate-500">Skills evaluated during hiring rounds</p>
              </div>
              <Badge variant="brand" size="sm">
                {company.requiredSkills?.length || 0} Skills
              </Badge>
            </CardHeader>
            <CardContent className="pt-2 space-y-3">
              {company.requiredSkills && company.requiredSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {company.requiredSkills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-lg bg-brand-50/80 border border-brand-100 text-brand-900 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3 h-3 text-brand-600" />
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  {company.skillsRaw || 'General computer engineering, problem solving, and aptitude fundamentals.'}
                </p>
              )}

              {company.skillsRaw && company.requiredSkills && company.requiredSkills.length > 0 && (
                <div className="mt-3 p-3 rounded-lg bg-slate-50 text-[11px] text-slate-600 border border-slate-100">
                  <span className="font-semibold text-slate-700 block mb-0.5">Full Requirements Notice:</span>
                  <p className="line-clamp-3">{company.skillsRaw}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recruitment Process & Selection Rounds */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand-600" />
                  Verified Recruitment Process
                </CardTitle>
                <p className="text-xs text-slate-500">Campus selection pipeline and evaluation stages</p>
              </div>
              <Badge variant="neutral" size="sm">
                {company.selectionProcess?.length || 3} Stages
              </Badge>
            </CardHeader>
            <CardContent className="pt-2 space-y-3">
              {company.selectionProcess && company.selectionProcess.length > 0 ? (
                company.selectionProcess.map((round, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all flex items-start gap-3.5"
                  >
                    <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      R{idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                        {round}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Round {idx + 1} of campus recruitment evaluation.
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 text-xs text-slate-600">
                  {company.selectionProcessRaw || 'Standard 3-stage process: Online Assessment, Technical Interview, and HR Discussion.'}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Academic & Eligibility Criteria */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-brand-600" />
                Documented Academic Requirements
              </CardTitle>
              <p className="text-xs text-slate-500">Eligibility cutoffs specified by recruiter and placement cell</p>
            </CardHeader>
            <CardContent className="pt-2 space-y-3 text-xs sm:text-sm">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="font-semibold text-slate-800">
                  Academic Norms & Cutoffs:
                </div>
                <p className="text-slate-600 text-xs leading-relaxed">
                  {company.academicRequirements || company.eligibility || 'Open to all eligible branches with satisfactory academic track record as per institute placement guidelines.'}
                </p>
              </div>

              {company.eligibility && company.eligibility !== company.academicRequirements && (
                <div className="p-3 rounded-lg bg-brand-50/40 border border-brand-100 text-xs text-slate-700">
                  <span className="font-semibold text-brand-900 block mb-1">Eligible Batches & Degrees:</span>
                  <p>{company.eligibility}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column (5 cols): Interactive Eligibility Checker & Specifications */}
        <div className="lg:col-span-5 space-y-6">
          {/* Interactive Student Eligibility Evaluator */}
          <Card className="border-brand-200/90 shadow-md">
            <CardHeader className="pb-3 bg-brand-50/40 border-b border-brand-100/60">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-brand-700" />
                  <div>
                    <CardTitle className="text-sm sm:text-base text-slate-900">
                      Check Your Eligibility
                    </CardTitle>
                    <p className="text-xs text-slate-500">
                      Instant evaluation against {company.name}'s criteria
                    </p>
                  </div>
                </div>
                <Badge variant="brand" size="sm">Rule-Engine</Badge>
              </div>
            </CardHeader>

            <CardContent className="pt-4 space-y-4">
              <form onSubmit={handleEligibilityCheck} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Current CGPA"
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={eligibilityForm.cgpa}
                    onChange={(e) =>
                      setEligibilityForm((prev) => ({ ...prev, cgpa: e.target.value }))
                    }
                    placeholder="e.g. 8.2"
                    required
                  />

                  <Input
                    label="Active Backlogs"
                    type="number"
                    min="0"
                    max="10"
                    value={eligibilityForm.activeBacklogs}
                    onChange={(e) =>
                      setEligibilityForm((prev) => ({ ...prev, activeBacklogs: e.target.value }))
                    }
                    placeholder="0"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Class 10th %"
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={eligibilityForm.class10}
                    onChange={(e) =>
                      setEligibilityForm((prev) => ({ ...prev, class10: e.target.value }))
                    }
                    placeholder="e.g. 85"
                  />

                  <Input
                    label="Class 12th %"
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={eligibilityForm.class12}
                    onChange={(e) =>
                      setEligibilityForm((prev) => ({ ...prev, class12: e.target.value }))
                    }
                    placeholder="e.g. 85"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 tracking-wide block mb-1.5">
                    Engineering Discipline / Branch
                  </label>
                  <input
                    type="text"
                    value={eligibilityForm.branch}
                    onChange={(e) =>
                      setEligibilityForm((prev) => ({ ...prev, branch: e.target.value }))
                    }
                    placeholder="e.g. Computer Science & Engineering"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-colors"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="w-full shadow-sm mt-2"
                  disabled={evaluating}
                  leftIcon={evaluating ? Loader2 : CheckCircle2}
                >
                  {evaluating ? 'Verifying Criteria...' : 'Evaluate My Eligibility'}
                </Button>
              </form>

              {/* Evaluation Result Box */}
              {evalError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{evalError}</span>
                </div>
              )}

              {evalResult && (
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  {/* Verdict Banner */}
                  <div
                    className={`p-3.5 rounded-xl border flex items-center gap-3 ${
                      evalResult.isEligible
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    {evalResult.isEligible ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                    )}
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold">
                        {evalResult.isEligible ? 'Eligible to Apply' : 'Criteria Not Met / Review Required'}
                      </h4>
                      <p className="text-[11px] opacity-90 mt-0.5">
                        {evalResult.verdict} — {evalResult.advice}
                      </p>
                    </div>
                  </div>

                  {/* Checklist Items */}
                  {evalResult.criteriaChecks && evalResult.criteriaChecks.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                        Criteria Breakdown
                      </span>
                      {evalResult.criteriaChecks.map((check, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-start justify-between gap-2 text-xs"
                        >
                          <div className="space-y-0.5">
                            <span className="font-semibold text-slate-800 block">
                              {check.criterion}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              Req: {check.required} (Your: {check.userValue})
                            </span>
                          </div>
                          <Badge
                            variant={check.passed ? 'emerald' : 'rose'}
                            size="sm"
                          >
                            {check.passed ? 'PASS' : 'FAIL'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Official Audit & Document Source Citation */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-brand-600" />
                Placement Specification Source
              </CardTitle>
              <p className="text-xs text-slate-500">Document citations from official CDPC release</p>
            </CardHeader>
            <CardContent className="pt-2 space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Source Document:</span>
                  <span className="font-semibold text-slate-800 font-mono text-[11px]">
                    JD (CDPC 2027 Batch).pdf
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Document Page Range:</span>
                  <span className="font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                    Pages {company.pageStart} – {company.pageEnd}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Extraction Confidence:</span>
                  <span className="font-semibold text-slate-800">
                    {Math.round((company.confidence || 0.8) * 100)}% Verified
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Catalog Record ID:</span>
                  <span className="font-mono text-[10px] text-slate-500 truncate max-w-[170px]">
                    {company.id}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preparation Sprint Roadmap Action */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0 shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Target {company.name} Sprint
              </CardTitle>
              <p className="text-xs text-slate-300">
                Tailored 15-day interview preparation roadmap
              </p>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <p className="text-slate-300 leading-relaxed">
                Generate a structured daily study plan covering {company.name}'s specific
                technical requirements, coding assessment patterns, and behavioral topics.
              </p>
              <Link
                to={`/app/preparation?company=${encodeURIComponent(company.name)}&role=${encodeURIComponent(company.role)}`}
                className="block pt-2"
              >
                <Button
                  variant="primary"
                  size="md"
                  className="w-full bg-brand-500 hover:bg-brand-600 text-white font-semibold shadow-md"
                  rightIcon={ArrowRight}
                >
                  Generate 15-Day Preparation Plan
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CompanyDetailPage;
