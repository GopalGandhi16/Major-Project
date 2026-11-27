import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  CalendarCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  Building2,
  Search,
  FileText,
  Trash2,
  Layers,
  AlertCircle,
  RefreshCw,
  Plus,
} from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent, CardFooter } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Badge from '../../components/ui/Badge';
import ProgressBar from '../../components/ui/ProgressBar';
import { apiService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const PreparationPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [catalog, setCatalog] = useState([]);
  const [plans, setPlans] = useState([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);

  // Form state
  const [companySearch, setCompanySearch] = useState('');
  const [selectedCompanyName, setSelectedCompanyName] = useState('');
  const [selectedRoleName, setSelectedRoleName] = useState('');
  const [days, setDays] = useState('15');
  const [skillLevel, setSkillLevel] = useState('Intermediate');
  const [deletingId, setDeletingId] = useState(null);

  // Load catalog & plans
  const loadInitialData = async () => {
    setError(null);
    setIsLoadingCatalog(true);
    setIsLoadingPlans(true);

    try {
      const [catalogRes, plansData] = await Promise.all([
        apiService.getPreparationCatalog().catch(() => ({ companies: [] })),
        apiService.getPreparationPlans().catch(() => []),
      ]);

      const companyList = catalogRes.companies || [];
      setCatalog(companyList);
      setPlans(plansData);

      // Preselect from URL query params or user profile or first company
      const queryCompany = searchParams.get('company');
      const target = queryCompany || user?.targetCompany || (companyList[0]?.company_name || 'Nutanix');

      const found = companyList.find(
        (c) => c.company_name.toLowerCase() === target.toLowerCase()
      ) || companyList[0];

      if (found) {
        setSelectedCompanyName(found.company_name);
        setSelectedRoleName(found.roles[0]?.role_name || '');
      }
    } catch (err) {
      console.error('Failed to load preparation data:', err);
      setError('Unable to load preparation plans. Please check backend connection.');
    } finally {
      setIsLoadingCatalog(false);
      setIsLoadingPlans(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Filtered companies based on search
  const filteredCompanies = catalog.filter((c) =>
    c.company_name.toLowerCase().includes(companySearch.toLowerCase())
  );

  const currentCompanyObj = catalog.find((c) => c.company_name === selectedCompanyName) || null;
  const currentRoleObj = currentCompanyObj?.roles.find((r) => r.role_name === selectedRoleName) || currentCompanyObj?.roles[0] || null;

  const handleSelectCompany = (cName) => {
    setSelectedCompanyName(cName);
    const comp = catalog.find((c) => c.company_name === cName);
    if (comp && comp.roles.length > 0) {
      setSelectedRoleName(comp.roles[0].role_name);
    } else {
      setSelectedRoleName('');
    }
  };

  const handleGeneratePlan = async (e) => {
    e.preventDefault();
    if (!selectedCompanyName) return;
    setIsGenerating(true);
    setError(null);

    try {
      const newPlan = await apiService.createPreparationPlan({
        company: selectedCompanyName,
        role: selectedRoleName || currentRoleObj?.role_name || '',
        days,
        level: skillLevel,
      });

      if (newPlan?._id || newPlan?.id) {
        navigate(`/app/preparation/${newPlan._id || newPlan.id}`);
      } else {
        await loadInitialData();
      }
    } catch (err) {
      console.error('Plan generation failed:', err);
      setError(err?.response?.data?.message || err.message || 'Failed to generate sprint.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeletePlan = async (planId, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this preparation sprint?')) return;
    setDeletingId(planId);
    try {
      await apiService.deletePreparationPlan(planId);
      setPlans((prev) => prev.filter((p) => (p._id || p.id) !== planId));
    } catch (err) {
      console.error('Failed to delete plan:', err);
      alert('Could not delete plan. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Company-Specific Preparation Sprints
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Generate personalized, day-by-day 7-day or 15-day roadmaps using official CDPC 2027 placement records and your skill profile.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="primary" size="md">
            {catalog.length || 103} Recruiters Catalog
          </Badge>
          <Badge variant="success" size="md">
            {plans.length} Saved Sprint{plans.length === 1 ? '' : 's'}
          </Badge>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={loadInitialData} className="font-semibold underline ml-2">Retry</button>
        </div>
      )}

      {/* Main Grid: Form on Left (5 cols), Active / Saved Plans on Right (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Generator Form (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="shadow-card">
            <CardHeader className="pb-3 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Create Targeted Sprint</CardTitle>
                  <p className="text-xs text-slate-500">Choose from 103 campus recruiting companies</p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-4">
              <form onSubmit={handleGeneratePlan} className="space-y-4">
                {/* Company Search / Picker */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Target Recruiter ({catalog.length || 103} Companies)
                  </label>
                  <div className="relative mb-2">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search company (e.g. Nutanix, Cognizant, Schneider)..."
                      value={companySearch}
                      onChange={(e) => setCompanySearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>

                  <select
                    value={selectedCompanyName}
                    onChange={(e) => handleSelectCompany(e.target.value)}
                    className="w-full text-xs py-2 px-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 bg-white"
                  >
                    {filteredCompanies.map((c) => (
                      <option key={c.company_name} value={c.company_name}>
                        {c.company_name} ({c.roles.length} {c.roles.length === 1 ? 'role' : 'roles'})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Role selection if company has multiple roles */}
                {currentCompanyObj && currentCompanyObj.roles.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Target Job Role
                    </label>
                    <select
                      value={selectedRoleName}
                      onChange={(e) => setSelectedRoleName(e.target.value)}
                      className="w-full text-xs py-2 px-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 bg-white"
                    >
                      {currentCompanyObj.roles.map((r) => (
                        <option key={r.record_id || r.role_name} value={r.role_name}>
                          {r.role_name} {r.ctc ? `• CTC: ${r.ctc}` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Company Context Pill Card */}
                {currentRoleObj && (
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">{selectedCompanyName}</span>
                      <span className="text-[11px] font-mono text-slate-500">
                        PDF pp. {currentRoleObj.page_start}–{currentRoleObj.page_end}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 flex-wrap text-[11px]">
                      {currentRoleObj.ctc && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                          CTC: {currentRoleObj.ctc}
                        </span>
                      )}
                      {currentRoleObj.stipend && (
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
                          Stipend: {currentRoleObj.stipend}
                        </span>
                      )}
                      {currentRoleObj.locations && (
                        <span className="text-slate-500">
                          {currentRoleObj.locations}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Duration Picker: 7-Day vs 15-Day */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sprint Duration
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDays('7')}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        days === '7'
                          ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/10'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="font-bold text-xs text-slate-900">7-Day Intensive</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">OA in &lt;1 week • High speed</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDays('15')}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        days === '15'
                          ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/10'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="font-bold text-xs text-slate-900">15-Day Comprehensive</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">Recommended • End-to-end</div>
                    </button>
                  </div>
                </div>

                {/* Current Skill Level */}
                <Select
                  label="Your Current Preparation Level"
                  value={skillLevel}
                  onChange={(e) => setSkillLevel(e.target.value)}
                  options={[
                    { value: 'Beginner', label: 'Beginner (Review syntax & core fundamentals)' },
                    { value: 'Intermediate', label: 'Intermediate (150+ LeetCode problems solved)' },
                    { value: 'Advanced', label: 'Advanced (Speed focus & company signature patterns)' },
                  ]}
                />

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    className="w-full shadow-sm"
                    isLoading={isGenerating}
                    rightIcon={Sparkles}
                    disabled={!selectedCompanyName || isGenerating}
                  >
                    Generate {days}-Day Personalized Sprint
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Active & Saved Sprints (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {isLoadingPlans ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-44 bg-white rounded-xl border border-slate-200" />
              <div className="h-32 bg-white rounded-xl border border-slate-200" />
            </div>
          ) : plans.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  Your Saved Sprints ({plans.length})
                </h3>
                <span className="text-xs text-slate-400">Persisted in MongoDB</span>
              </div>

              {plans.map((plan) => {
                const planId = plan._id || plan.id;
                const isCompleted = plan.status === 'Completed' || plan.progressPercentage === 100;

                return (
                  <Card
                    key={planId}
                    className="border-slate-200 hover:border-slate-300 transition-all shadow-subtle hover:shadow-card group"
                  >
                    <CardHeader className="pb-3 flex flex-row items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 font-bold text-xs flex items-center justify-center shrink-0">
                          {plan.durationDays}D
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <CardTitle className="text-sm sm:text-base font-bold text-slate-900">
                              {plan.company} — {plan.role}
                            </CardTitle>
                            <Badge variant={isCompleted ? 'success' : 'primary'} size="sm" dot={!isCompleted}>
                              {isCompleted ? 'Completed' : `Day ${plan.currentDay || 1}`}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Started {plan.startDate} • Target: {plan.targetDate || `${plan.durationDays} days`} • {plan.level || 'Intermediate'} Level
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleDeletePlan(planId, e)}
                        disabled={deletingId === planId}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete sprint"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </CardHeader>

                    <CardContent className="pt-2 pb-3">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-3 rounded-lg bg-slate-50 border border-slate-100">
                        <div className="space-y-0.5 text-xs text-slate-600">
                          <span className="font-semibold text-slate-800">
                            {plan.completedTasks || 0} of {plan.totalTasks || 0} tasks completed
                          </span>
                          {plan.companyContext?.ctc && (
                            <p className="text-[11px] text-slate-500">
                              Official CTC: {plan.companyContext.ctc} (PDF pp. {plan.companyContext.pageStart || '?'}-{plan.companyContext.pageEnd || '?'})
                            </p>
                          )}
                        </div>

                        <div className="w-full sm:w-44">
                          <ProgressBar
                            value={plan.progressPercentage || 0}
                            showValue
                            size="md"
                            variant={isCompleted ? 'success' : 'brand'}
                          />
                        </div>
                      </div>
                    </CardContent>

                    <CardFooter className="pt-2 pb-4 flex justify-end">
                      <Link to={`/app/preparation/${planId}`}>
                        <Button variant={isCompleted ? 'outline' : 'primary'} size="sm" rightIcon={ArrowRight}>
                          {isCompleted ? 'Review Roadmap' : `Continue Day ${plan.currentDay || 1} Tasks`}
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="border-dashed border-slate-300 text-center p-8 bg-slate-50/50">
              <CalendarCheck className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900">No Preparation Sprints Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                Select your target company on the left to generate a personalized day-by-day sprint. Sprints will be saved to your account.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSelectCompany(catalog[0]?.company_name || 'Nutanix')}
              >
                Pre-fill {catalog[0]?.company_name || 'Nutanix'}
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default PreparationPage;
