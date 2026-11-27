import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  GitCompare,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ArrowRight,
  Sparkles,
  Target,
  Clock,
  Layers,
  FileText,
  Briefcase,
  Loader2,
  AlertCircle
} from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Select from '../../components/ui/Select';
import { apiService } from '../../services/api';

export const SkillGapPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlJdId = searchParams.get('jdId');

  const [savedJDs, setSavedJDs] = useState([]);
  const [selectedJdId, setSelectedJdId] = useState(urlJdId || '');
  const [resume, setResume] = useState(null);
  const [gapData, setGapData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Initialize and load saved JDs + resume
  useEffect(() => {
    let isMounted = true;
    const initializeData = async () => {
      setIsLoading(true);
      setErrorMsg(null);

      try {
        // 1. Fetch user resume
        const resumeRes = await apiService.getResume();
        const userResume = resumeRes?.data || null;
        if (isMounted) setResume(userResume);

        // 2. Fetch user's saved JDs
        const jds = await apiService.getRecentJDs();
        if (isMounted) setSavedJDs(jds || []);

        if (!userResume) {
          if (isMounted) setIsLoading(false);
          return;
        }

        if (!jds || jds.length === 0) {
          if (isMounted) setIsLoading(false);
          return;
        }

        // 3. Determine which JD to analyze against
        const activeJdId = urlJdId && jds.some((j) => j.id === urlJdId) ? urlJdId : jds[0].id;
        if (isMounted) setSelectedJdId(activeJdId);

        // 4. Run or fetch skill gap analysis
        const gap = await apiService.analyzeSkillGap(activeJdId);
        if (isMounted) setGapData(gap);
      } catch (err) {
        console.error('Error initializing skill gap analysis:', err);
        if (isMounted) {
          setErrorMsg(err.response?.data?.message || err.message || 'Failed to initialize skill gap analysis.');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    initializeData();
    return () => {
      isMounted = false;
    };
  }, [urlJdId]);

  // Handle changing target JD from dropdown
  const handleSelectJD = async (jdId) => {
    setSelectedJdId(jdId);
    setSearchParams({ jdId });
    setIsAnalyzing(true);
    setErrorMsg(null);

    try {
      const gap = await apiService.analyzeSkillGap(jdId);
      setGapData(gap);
    } catch (err) {
      console.error('Failed to analyze skill gap for selected JD:', err);
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to analyze skill gap.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // State: Loading Initial
  if (isLoading) {
    return (
      <Card className="bg-white border-slate-200 p-12 text-center">
        <div className="flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
          <p className="text-sm font-medium text-slate-600">Evaluating profile competencies against job requirements...</p>
        </div>
      </Card>
    );
  }

  // State: Missing Resume
  if (!resume) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Skill Gap & Competency Analysis
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Compare verified profile skills against target technical requirements.
          </p>
        </div>

        <Card className="bg-white border-dashed border-amber-200 text-center py-12">
          <CardContent className="flex flex-col items-center justify-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <FileText className="w-7 h-7" />
            </div>
            <div className="max-w-md space-y-1">
              <h3 className="text-base font-bold text-slate-800">Resume Upload Required</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                You must upload and parse your technical resume before running a skill-gap analysis. The platform needs your verified technical skills to calculate competency alignment.
              </p>
            </div>
            <Link to="/app/resume" className="mt-2">
              <Button variant="primary" size="md" rightIcon={ArrowRight}>
                Upload Resume Now
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // State: Missing Saved JDs
  if (!savedJDs || savedJDs.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Skill Gap & Competency Analysis
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Compare verified profile skills against target technical requirements.
          </p>
        </div>

        <Card className="bg-white border-dashed border-brand-200 text-center py-12">
          <CardContent className="flex flex-col items-center justify-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <Briefcase className="w-7 h-7" />
            </div>
            <div className="max-w-md space-y-1">
              <h3 className="text-base font-bold text-slate-800">No Job Descriptions Analyzed</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Please paste and analyze at least one job description. The skill-gap engine will benchmark your resume against the target role's mandatory and preferred stack.
              </p>
            </div>
            <Link to="/app/job-description" className="mt-2">
              <Button variant="primary" size="md" rightIcon={ArrowRight}>
                Analyze Job Description
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentJD = savedJDs.find((j) => j.id === selectedJdId) || savedJDs[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Skill Gap & Competency Analysis
            </h1>
            <Badge variant="primary" size="sm">Deterministic Match</Badge>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
            <span className="text-xs font-semibold text-slate-600 shrink-0">Target JD:</span>
            <div className="max-w-xs w-full">
              <Select
                value={selectedJdId}
                onChange={(e) => handleSelectJD(e.target.value)}
                options={savedJDs.map((j) => ({
                  value: j.id,
                  label: `${j.company} — ${j.role}`,
                }))}
              />
            </div>
            {isAnalyzing && (
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Recalculating...
              </span>
            )}
          </div>
        </div>

        {gapData && (
          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <span className="text-xs text-slate-400 block font-medium">Readiness Match</span>
              <span className="text-3xl font-extrabold text-brand-600">
                {gapData.overallReadinessScore}%
              </span>
              <span className="text-[10px] text-slate-400 block">Heuristic Benchmark</span>
            </div>

            <Link to="/app/preparation">
              <Button variant="primary" size="sm" rightIcon={ArrowRight}>
                Generate Prep Plan
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Methodology Notice */}
      {gapData?.scoringMethodology && (
        <div className="px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-600 shrink-0" />
          <span>{gapData.scoringMethodology}</span>
        </div>
      )}

      {/* Error Alert */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800 flex items-center gap-2.5 shadow-subtle">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {gapData && (
        <>
          {/* 3 Columns: Matched, Weak, and Missing Skills */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Matched Skills */}
            <Card className="border-emerald-200/80 bg-white shadow-card">
              <CardHeader className="pb-3 flex flex-row items-center justify-between bg-emerald-50/40">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <CardTitle className="text-emerald-950">Matched Skills</CardTitle>
                </div>
                <Badge variant="success" size="sm">
                  {gapData.matchedSkills?.length || 0} Verified
                </Badge>
              </CardHeader>
              <CardContent className="pt-3 divide-y divide-slate-100 max-h-96 overflow-y-auto">
                {gapData.matchedSkills && gapData.matchedSkills.length > 0 ? (
                  gapData.matchedSkills.map((s, idx) => (
                    <div key={idx} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-800">{s.name}</span>
                        <Badge variant="success" size="sm">{s.status}</Badge>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <span>Level: {s.studentLevel}</span>
                        <span>•</span>
                        <span>{s.requiredLevel}</span>
                      </div>
                      {s.evidence && (
                        <p className="text-[10px] text-emerald-700 bg-emerald-50/70 px-2 py-0.5 rounded leading-tight">
                          {s.evidence}
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 py-4 text-center italic">No matching skills identified.</p>
                )}
              </CardContent>
            </Card>

            {/* Weak Skills */}
            <Card className="border-amber-200/80 bg-white shadow-card">
              <CardHeader className="pb-3 flex flex-row items-center justify-between bg-amber-50/40">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <CardTitle className="text-amber-950">Weak / Needs Focus</CardTitle>
                </div>
                <Badge variant="warning" size="sm">
                  {gapData.weakSkills?.length || 0} Topics
                </Badge>
              </CardHeader>
              <CardContent className="pt-3 divide-y divide-slate-100 max-h-96 overflow-y-auto">
                {gapData.weakSkills && gapData.weakSkills.length > 0 ? (
                  gapData.weakSkills.map((s, idx) => (
                    <div key={idx} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-800">{s.name}</span>
                        <Badge variant={s.priority === 'High' ? 'danger' : 'warning'} size="sm">
                          {s.priority} Priority
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <span>Current: {s.studentLevel}</span>
                        <span>•</span>
                        <span>Target: {s.requiredLevel}</span>
                      </div>
                      {s.recommendation && (
                        <p className="text-[10px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded leading-tight">
                          {s.recommendation}
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 py-4 text-center italic">No critical weak skill flags.</p>
                )}
              </CardContent>
            </Card>

            {/* Missing Critical Skills */}
            <Card className="border-rose-200/80 bg-white shadow-card">
              <CardHeader className="pb-3 flex flex-row items-center justify-between bg-rose-50/40">
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-rose-600" />
                  <CardTitle className="text-rose-950">Missing Critical</CardTitle>
                </div>
                <Badge variant="danger" size="sm">
                  {gapData.missingCriticalSkills?.length || 0} Critical
                </Badge>
              </CardHeader>
              <CardContent className="pt-3 divide-y divide-slate-100 max-h-96 overflow-y-auto">
                {gapData.missingCriticalSkills && gapData.missingCriticalSkills.length > 0 ? (
                  gapData.missingCriticalSkills.map((s, idx) => (
                    <div key={idx} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-800">{s.name}</span>
                        <Badge variant="danger" size="sm">{s.gap}</Badge>
                      </div>
                      <p className="text-[10px] text-rose-700 bg-rose-50/80 px-2 py-0.5 rounded leading-tight">
                        {s.impact}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-emerald-600 py-4 text-center font-medium">
                    All mandatory requirements satisfied!
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Skill Comparison Visualizer & Priority Action Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Priority Action Areas (7 cols) */}
            <div className="lg:col-span-7">
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle>Recommended Action Plan by Urgency</CardTitle>
                  <p className="text-xs text-slate-500">
                    High-leverage focus areas to clear OA for {currentJD.company}
                  </p>
                </CardHeader>
                <CardContent className="pt-2 space-y-3.5">
                  {gapData.priorityActionPlan && gapData.priorityActionPlan.length > 0 ? (
                    gapData.priorityActionPlan.map((action) => (
                      <div
                        key={action.id}
                        className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={action.urgency === 'Immediate' ? 'danger' : 'warning'}
                              size="sm"
                              dot
                            >
                              {action.urgency}
                            </Badge>
                            <span className="text-[11px] font-semibold text-slate-500">{action.category}</span>
                            <span className="text-[11px] text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" /> ~{action.estimatedHours} hrs
                            </span>
                          </div>
                          <h4 className="text-xs sm:text-sm font-semibold text-slate-900">{action.topic}</h4>
                          <p className="text-xs text-slate-500">{action.description}</p>
                        </div>

                        <Link to="/app/preparation" className="shrink-0">
                          <Button variant="outline" size="sm">
                            Add to Plan
                          </Button>
                        </Link>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 py-4 text-center">No immediate action plan needed.</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Skill Comparison Visualizer (5 cols) */}
            <div className="lg:col-span-5">
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle>Competency Level Comparison</CardTitle>
                  <p className="text-xs text-slate-500">
                    Student proficiency vs. {currentJD.company} requirement threshold
                  </p>
                </CardHeader>
                <CardContent className="pt-2 space-y-4">
                  {gapData.competencyComparison && gapData.competencyComparison.length > 0 ? (
                    gapData.competencyComparison.map((comp) => (
                      <div key={comp.name} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-800">{comp.name}</span>
                          <span className="text-slate-400 font-mono text-[11px]">
                            {comp.current}% / {comp.required}%
                          </span>
                        </div>
                        <div className="relative w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="absolute top-0 bottom-0 w-0.5 bg-slate-400 z-10"
                            style={{ left: `${comp.required}%` }}
                            title={`Required: ${comp.required}%`}
                          />
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              comp.current >= comp.required
                                ? 'bg-emerald-500'
                                : comp.current >= comp.required - 20
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: `${comp.current}%` }}
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 py-4 text-center">No competency comparison data available.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SkillGapPage;
