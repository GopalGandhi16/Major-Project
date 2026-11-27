import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Search,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Clock,
  Layers,
  Award,
  DollarSign,
  Briefcase,
  MapPin,
  Bot,
  Filter,
  Loader2,
  Target,
  Check
} from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent, CardFooter } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { apiService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const CompaniesPage = () => {
  const { user, updateUser } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [targetSuccessToast, setTargetSuccessToast] = useState(null);
  
  // AI Semantic Search State
  const [aiSearchActive, setAiSearchActive] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiSearching, setAiSearching] = useState(false);
  const [aiResults, setAiResults] = useState(null);

  const handleSetTarget = async (companyName, roleName) => {
    try {
      await apiService.updateProfile({
        targetCompany: companyName,
        targetRole: roleName || ''
      });
      updateUser({
        targetCompany: companyName,
        targetRole: roleName || ''
      });
      setTargetSuccessToast(companyName);
      setTimeout(() => setTargetSuccessToast(null), 3500);
    } catch (err) {
      console.error('Failed to set target company:', err);
    }
  };

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await apiService.getCompanies();
        setCompanies(data || []);
      } catch (err) {
        console.error('Failed to load companies:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleAiSearch = async (e) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;

    setAiSearching(true);
    try {
      const res = await apiService.searchPlacementIntelligence(aiQuery.trim(), { top_k: 6 });
      setAiResults(res.results || []);
    } catch (err) {
      console.error('AI Search error:', err);
      setAiResults([]);
    } finally {
      setAiSearching(false);
    }
  };

  const clearAiSearch = () => {
    setAiResults(null);
    setAiQuery('');
    setAiSearchActive(false);
  };

  const filteredCompanies = companies.filter((comp) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (comp.name || '').toLowerCase().includes(q) ||
      (comp.role || '').toLowerCase().includes(q) ||
      (comp.category || '').toLowerCase().includes(q) ||
      (comp.location || '').toLowerCase().includes(q) ||
      (comp.skills || []).some(s => s.toLowerCase().includes(q));

    if (selectedFilter === 'All') return matchesSearch;
    if (selectedFilter === 'High CTC') return matchesSearch && comp.category === 'High CTC';
    if (selectedFilter === 'Product') return matchesSearch && comp.category === 'Product';
    if (selectedFilter === 'Enterprise') return matchesSearch && comp.category === 'Enterprise';
    if (selectedFilter === 'Core Engineering') return matchesSearch && comp.category === 'Core Engineering';
    if (selectedFilter === 'FinTech') return matchesSearch && comp.category.includes('FinTech');
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            Placement & Recruiter Intelligence
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 font-semibold border border-brand-200">
              CDPC Batch 2027
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Explore 103 recruiters, 128 verified roles, real CTC packages, academic eligibility criteria, and selection rounds.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAiSearchActive(!aiSearchActive)}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border ${
            aiSearchActive
              ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:border-brand-500 hover:text-brand-600 shadow-subtle'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Semantic AI Search</span>
        </button>
      </div>

      {/* Target Recruiter Updated Success Toast */}
      {targetSuccessToast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 flex items-center justify-between shadow-subtle animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{targetSuccessToast} set as your primary target recruiter!</span>
          </div>
          <Link to="/app/profile" className="text-xs text-brand-700 underline font-medium hover:text-brand-800">
            View in Profile →
          </Link>
        </div>
      )}

      {/* Highlights Metric Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase text-slate-400 block tracking-wider">Recruiters</span>
            <span className="text-lg font-bold text-slate-900">103 Companies</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase text-slate-400 block tracking-wider">Hiring Roles</span>
            <span className="text-lg font-bold text-slate-900">128 Roles</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase text-slate-400 block tracking-wider">Highest Package</span>
            <span className="text-lg font-bold text-slate-900">22 LPA (Nutanix)</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase text-slate-400 block tracking-wider">Top Stipend</span>
            <span className="text-lg font-bold text-slate-900">50k/mo</span>
          </div>
        </div>
      </div>

      {/* AI Semantic Search Box (Expanded when toggled) */}
      {aiSearchActive && (
        <div className="bg-gradient-to-r from-brand-500/10 via-brand-500/5 to-slate-50 border border-brand-500/30 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-brand-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Vector Semantic Search (Powered by all-MiniLM-L6-v2)
              </h2>
            </div>
            {aiResults && (
              <button
                type="button"
                onClick={clearAiSearch}
                className="text-xs text-slate-500 hover:text-slate-800 underline"
              >
                Reset Search
              </button>
            )}
          </div>

          <form onSubmit={handleAiSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Ask anything, e.g., 'Companies requiring Python and SQL' or 'Eligibility criteria for Nutanix'..."
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-600"
              />
            </div>
            <Button variant="primary" size="sm" type="submit" disabled={aiSearching || !aiQuery.trim()}>
              {aiSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search Vectors'}
            </Button>
          </form>

          {/* AI Search Results Display */}
          {aiResults && (
            <div className="space-y-3 pt-2">
              <span className="text-xs font-semibold text-slate-500">
                Found {aiResults.length} relevant semantic matches for "{aiQuery}":
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {aiResults.map((res, idx) => (
                  <div key={idx} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-subtle space-y-2 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                        <span className="font-semibold text-brand-600">Match: {res.similarity_percentage}</span>
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">p{res.page_start}-p{res.page_end}</span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900">{res.company_name}</h4>
                      <p className="text-[11px] text-slate-600 font-medium">{res.role_name}</p>
                      <div className="text-[10px] text-brand-700 bg-brand-50 px-2 py-0.5 rounded inline-block mt-1 font-semibold">
                        {res.section_title}
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-3 mt-2 bg-slate-50 p-2 rounded border border-slate-100">
                        {res.content}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-900">{res.ctc || 'View Details'}</span>
                      <Link to={`/app/companies/${res.chunk_id?.replace(/_[a-z_]+$/, '') || res.company_name.toLowerCase().replace(/\s+/g, '_')}`}>
                        <Button variant="outline" size="xs" rightIcon={ArrowRight}>
                          View Role
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filter and Standard Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-subtle">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search company, role, skills, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'All', label: 'All Roles' },
            { id: 'High CTC', label: 'High CTC (≥10 LPA)' },
            { id: 'Product', label: 'Product & Tech' },
            { id: 'Enterprise', label: 'Enterprise / IT' },
            { id: 'Core Engineering', label: 'Core / Hardware' },
            { id: 'FinTech', label: 'FinTech & Analytics' }
          ].map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setSelectedFilter(filter.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedFilter === filter.id
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 space-y-3">
          <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
          <span className="text-xs text-slate-500 font-medium">Loading placement catalog...</span>
        </div>
      ) : (
        /* Company Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCompanies.map((comp) => (
            <Card key={comp.id} hoverable className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                      {comp.logoText}
                    </div>
                    <div>
                      <CardTitle className="text-base">{comp.name}</CardTitle>
                      <span className="text-xs text-slate-500 font-medium line-clamp-1">{comp.role}</span>
                    </div>
                  </div>

                  <Badge
                    variant={
                      comp.category === 'High CTC'
                        ? 'success'
                        : comp.category === 'Product'
                        ? 'brand'
                        : 'neutral'
                    }
                    size="sm"
                  >
                    {comp.category}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="pt-2 flex-1 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">CTC Package</span>
                    <span className="font-bold text-slate-900 truncate block">{comp.ctc}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">Location</span>
                    <span className="font-bold text-slate-900 truncate block">{comp.location}</span>
                  </div>
                </div>

                {/* Skills tags */}
                {comp.skills && comp.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {comp.skills.slice(0, 4).map((skill, sIdx) => (
                      <span
                        key={sIdx}
                        className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                    {comp.skills.length > 4 && (
                      <span className="text-[10px] text-slate-400 font-medium self-center">
                        +{comp.skills.length - 4} more
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                    {comp.selectionRoundsCount} Selection Rounds
                  </span>
                  {comp.stipend ? (
                    <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                      Stipend: {comp.stipend}
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[11px]">Direct FTE</span>
                  )}
                </div>
              </CardContent>

              <CardFooter className="pt-3 flex items-center gap-2">
                <Link to={`/app/companies/${comp.id}`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full justify-between" rightIcon={ArrowRight}>
                    View Eligibility & Details
                  </Button>
                </Link>
                {user?.targetCompany?.toLowerCase() === comp.name.toLowerCase() ? (
                  <span
                    className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0 shadow-xs"
                    title="Your Current Target Company"
                  >
                    <Check className="w-4 h-4" />
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      handleSetTarget(comp.name, comp.role);
                    }}
                    className="p-2 rounded-lg bg-slate-50 text-slate-500 hover:text-brand-600 hover:bg-brand-50 border border-slate-200 transition-colors shrink-0 cursor-pointer"
                    title={`Set ${comp.name} as your target recruiter`}
                  >
                    <Target className="w-4 h-4" />
                  </button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default CompaniesPage;
