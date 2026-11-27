import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Briefcase,
  Sparkles,
  Upload,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  FileSearch,
  Building2,
  Trash2,
  Loader2,
  Calendar,
  X
} from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Select from '../../components/ui/Select';
import Badge from '../../components/ui/Badge';
import { sampleJDs } from '../../data/mockData';
import { apiService } from '../../services/api';

export const JobDescriptionPage = () => {
  const navigate = useNavigate();

  const [company, setCompany] = useState('Juspay');
  const [role, setRole] = useState('Software Development Engineer 1 (Backend)');
  const [jdText, setJdText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [recentJDs, setRecentJDs] = useState([]);
  const [isLoadingJDs, setIsLoadingJDs] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Fetch user's analyzed job descriptions from MongoDB on mount
  useEffect(() => {
    let isMounted = true;
    const loadJDs = async () => {
      try {
        const jds = await apiService.getRecentJDs();
        if (isMounted) {
          setRecentJDs(jds || []);
          if (jds && jds.length > 0) {
            setAnalysisResult(jds[0]);
          } else {
            // Load default sample text into textarea for easy onboarding
            setJdText(sampleJDs[0].rawContent);
          }
        }
      } catch (err) {
        console.warn('Could not load previous JDs:', err.message);
      } finally {
        if (isMounted) {
          setIsLoadingJDs(false);
        }
      }
    };

    loadJDs();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelectSample = (sample) => {
    setCompany(sample.company);
    setRole(sample.role);
    setJdText(sample.rawContent);
    setErrorMsg(null);
  };

  const handleSelectSavedJD = (jd) => {
    setAnalysisResult(jd);
    setCompany(jd.company);
    setRole(jd.role);
    setJdText(jd.rawContent || '');
    setErrorMsg(null);
  };

  const handleDeleteJD = async (e, jdId) => {
    e.stopPropagation();
    try {
      await apiService.deleteJd(jdId);
      const updated = recentJDs.filter((j) => j.id !== jdId);
      setRecentJDs(updated);
      if (analysisResult?.id === jdId) {
        setAnalysisResult(updated.length > 0 ? updated[0] : null);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to delete job description');
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!jdText || jdText.trim().length < 25) {
      setErrorMsg('Please provide a detailed job description (minimum 25 characters).');
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const result = await apiService.analyzeJobDescription(jdText, company, role);
      if (result) {
        setAnalysisResult(result);
        setRecentJDs((prev) => [result, ...prev.filter((j) => j.id !== result.id)]);
        setSuccessMsg(`Successfully extracted requirements for ${company} — ${role}!`);
        setTimeout(() => setSuccessMsg(null), 5000);
      }
    } catch (err) {
      console.error('JD analysis error:', err);
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to analyze job description.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const extracted = analysisResult?.extractedRequirements;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Job Description Intelligence
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Paste a company job posting to extract technical criteria, required skills, and assessment formats.
        </p>
      </div>

      {/* Notifications */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800 flex items-start justify-between gap-3 shadow-subtle">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-rose-900">Job Description Notice</p>
              <p className="mt-0.5 text-rose-700">{errorMsg}</p>
            </div>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-rose-400 hover:text-rose-600 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 flex items-center gap-2.5 shadow-subtle">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Input JD (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle>Analyze New Job Posting</CardTitle>
                <p className="text-xs text-slate-500">Fill in role metadata and paste requirements</p>
              </div>

              {/* Sample Quick Loader */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400">Load sample:</span>
                <button
                  type="button"
                  onClick={() => handleSelectSample(sampleJDs[0])}
                  className="text-[11px] font-semibold text-brand-600 hover:underline px-1.5 py-0.5 rounded bg-brand-50"
                >
                  Juspay
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectSample(sampleJDs[1])}
                  className="text-[11px] font-semibold text-brand-600 hover:underline px-1.5 py-0.5 rounded bg-brand-50"
                >
                  TCS
                </button>
              </div>
            </CardHeader>

            <CardContent className="pt-2">
              <form onSubmit={handleAnalyze} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Select
                    label="Company Name"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    options={[
                      { value: 'Juspay', label: 'Juspay' },
                      { value: 'TCS', label: 'TCS' },
                      { value: 'DE Shaw', label: 'DE Shaw' },
                      { value: 'Schneider Electric', label: 'Schneider Electric' },
                      { value: 'Capgemini', label: 'Capgemini' },
                      { value: 'Infosys', label: 'Infosys' },
                      { value: 'Amazon', label: 'Amazon' },
                      { value: 'Google', label: 'Google' },
                      { value: 'Microsoft', label: 'Microsoft' },
                      { value: 'Other', label: 'Other Company' },
                    ]}
                  />

                  <Input
                    label="Role / Designation"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. SDE-1 Backend"
                    required
                  />
                </div>

                <Textarea
                  label="Job Description Text"
                  rows={8}
                  placeholder="Paste the full job description here (responsibilities, required qualifications, technical stack, eligibility)..."
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  required
                />

                <div className="flex items-center justify-end gap-3 pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isAnalyzing}
                    rightIcon={Sparkles}
                    className="w-full sm:w-auto"
                  >
                    Analyze Job Description
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Recent JDs Section */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle>Saved Job Descriptions</CardTitle>
                <p className="text-xs text-slate-500">Previously analyzed recruitment postings</p>
              </div>
              <Badge variant="neutral" size="sm">
                {recentJDs.length} Saved
              </Badge>
            </CardHeader>
            <CardContent className="pt-2">
              {isLoadingJDs ? (
                <div className="py-6 flex justify-center text-slate-400 text-xs">
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Loading saved JDs...
                </div>
              ) : recentJDs.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {recentJDs.map((jd) => {
                    const isSelected = analysisResult?.id === jd.id;
                    return (
                      <div
                        key={jd.id}
                        onClick={() => handleSelectSavedJD(jd)}
                        className={`py-3 flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-all ${
                          isSelected ? 'bg-brand-50/70 border border-brand-200' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                              isSelected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-semibold text-slate-900">{jd.company}</h4>
                            <p className="text-[11px] text-slate-500">{jd.role}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-medium ${
                              isSelected ? 'text-brand-700 font-bold' : 'text-brand-600 hover:underline'
                            }`}
                          >
                            {isSelected ? 'Viewing' : 'View'}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteJD(e, jd.id)}
                            className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                            title="Delete this JD"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-slate-400">
                  <FileSearch className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                  No saved job descriptions yet. Paste and analyze a posting above!
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Output: Extracted Requirements (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border-brand-200/90 shadow-card">
            <CardHeader className="pb-3 flex flex-row items-center justify-between bg-brand-50/30">
              <div>
                <CardTitle>Extracted Placement Intelligence</CardTitle>
                <p className="text-xs text-slate-500">
                  {extracted?.companyName || analysisResult?.company || company} Requirements
                </p>
              </div>
              {extracted && (
                <Badge variant="primary" size="sm" dot>
                  {extracted.primaryDomain || 'Parsed'}
                </Badge>
              )}
            </CardHeader>

            <CardContent className="pt-4 space-y-5">
              {extracted ? (
                <>
                  <div>
                    <span className="text-xs font-semibold text-slate-700 block mb-1">Target Role & Eligibility</span>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                      <p className="text-xs font-bold text-slate-900">{extracted.roleTitle}</p>
                      <p className="text-xs text-slate-600">
                        <span className="font-medium text-slate-500">Experience:</span>{' '}
                        {extracted.experience || 'Not specified in posting'}
                      </p>
                      <p className="text-xs text-slate-600">
                        <span className="font-medium text-slate-500">CGPA Cutoff:</span>{' '}
                        {extracted.cgpaCutoff ? (
                          <span className="font-semibold text-brand-700">{extracted.cgpaCutoff}</span>
                        ) : (
                          'Not specified in posting'
                        )}
                      </p>
                      {extracted.eligibleBatches && extracted.eligibleBatches.length > 0 && (
                        <p className="text-xs text-slate-600">
                          <span className="font-medium text-slate-500">Eligible Batches:</span>{' '}
                          {extracted.eligibleBatches.join(', ')}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Must-Have Technical Skills ({extracted.mustHaveSkills?.length || 0})
                    </span>
                    {extracted.mustHaveSkills && extracted.mustHaveSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {extracted.mustHaveSkills.map((s) => (
                          <span
                            key={s}
                            className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-medium"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No mandatory technical skills isolated.</p>
                    )}
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Good-To-Have / Preferred Skills ({extracted.goodToHaveSkills?.length || 0})
                    </span>
                    {extracted.goodToHaveSkills && extracted.goodToHaveSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {extracted.goodToHaveSkills.map((s) => (
                          <span
                            key={s}
                            className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No secondary skills specified.</p>
                    )}
                  </div>

                  {extracted.responsibilities && extracted.responsibilities.length > 0 && (
                    <div>
                      <span className="text-xs font-semibold text-slate-700 block mb-1">Key Responsibilities</span>
                      <ul className="space-y-1 text-xs text-slate-600 bg-slate-50/60 p-2.5 rounded-lg border border-slate-100">
                        {extracted.responsibilities.map((resp, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-slate-400">•</span>
                            <span>{resp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <span className="text-xs font-semibold text-slate-700 block mb-1">Expected OA Format</span>
                    <p className="text-xs text-slate-600 bg-amber-50/60 border border-amber-200 p-2.5 rounded-lg leading-relaxed">
                      {extracted.oaFormat || 'Standard technical evaluation (coding challenge & technical interview rounds)'}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <Link to={`/app/skill-gap?jdId=${analysisResult.id}`} className="block w-full">
                      <Button variant="primary" size="md" className="w-full" rightIcon={ArrowRight}>
                        Run Skill Gap Analysis
                      </Button>
                    </Link>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-slate-400 text-xs">
                  Paste a job description on the left and click "Analyze Job Description" to view extracted requirements.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default JobDescriptionPage;
