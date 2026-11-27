import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  GitCompare,
  Building2,
  CalendarCheck,
  Bot,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Zap,
  TrendingUp,
  Target
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Card, { CardContent } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
              AP
            </div>
            <span className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
              AlignPrep
              <Badge variant="primary" size="sm">AI</Badge>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">Workflow</a>
            <a href="#problem-solution" className="hover:text-slate-900 transition-colors">Why AlignPrep</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/app/dashboard">
              <Button variant="primary" size="sm" rightIcon={ArrowRight}>
                Launch Platform
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 sm:pt-24 sm:pb-28 overflow-hidden bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Campus Placement Intelligence Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 tracking-tight leading-[1.12]">
              Close the Gap Between Your Resume and Dream Offers.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
              Analyze job descriptions with precision, uncover company-specific hiring patterns for Juspay, DE Shaw, and TCS, generate day-by-day prep roadmaps, and practice AI mock interviews.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Link to="/app/dashboard" className="w-full sm:w-auto">
                <Button size="lg" variant="primary" rightIcon={ArrowRight} className="w-full sm:w-auto shadow-md">
                  Get Started Free
                </Button>
              </Link>
              <a href="#features" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Explore Features
                </Button>
              </a>
            </div>

            {/* Quick trust metrics */}
            <div className="pt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-12 text-xs text-slate-500 font-medium">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Company-Specific OA Patterns</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Deterministic Skill Gap Analysis</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Real-Time Timed Mock Drills</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem / Solution Section */}
      <section id="problem-solution" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">The Placement Challenge</h2>
            <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Why generic interview prep fails campus candidates
            </h3>
            <p className="text-sm text-slate-500 mt-3">
              Standard DSA sheets don't prepare you for company-specific testing styles, proprietary algorithms, and strict OA time-limits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* The Old Way */}
            <Card className="border-rose-200/80 bg-white">
              <CardContent className="p-6 sm:p-8 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-rose-600 uppercase tracking-wider">
                  <XCircle className="w-4 h-4" /> Traditional Preparation
                </div>
                <h4 className="text-lg font-bold text-slate-900">Guesswork & Blind LeetCoding</h4>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <span className="text-rose-500 font-bold shrink-0">✕</span>
                    <span>Solving random DSA problems without knowing which topics target companies actually test.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-rose-500 font-bold shrink-0">✕</span>
                    <span>No visibility into why ATS rejects resumes before human technical review.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-rose-500 font-bold shrink-0">✕</span>
                    <span>Unprepared for company signature rounds like Juspay's Tree of Space or DE Shaw's systems MCQs.</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* The AlignPrep Way */}
            <Card className="border-brand-200/90 bg-white shadow-card">
              <CardContent className="p-6 sm:p-8 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-brand-700 uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> With AlignPrep AI
                </div>
                <h4 className="text-lg font-bold text-slate-900">Targeted Placement Intelligence</h4>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-600 font-bold shrink-0">✓</span>
                    <span>Automated skill gap breakdown categorizing missing, weak, and matched competencies.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-600 font-bold shrink-0">✓</span>
                    <span>Company intelligence cards outlining exact OA platforms, rounds, and question distribution.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-600 font-bold shrink-0">✓</span>
                    <span>Personalized 7, 15, or 30-day preparation sprints with tracked day-by-day tasks.</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section id="features" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">Core Capabilities</h2>
            <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Built for Serious Placement Candidates
            </h3>
            <p className="text-sm text-slate-500 mt-3">
              Six synchronized modules giving you an unfair advantage throughout placement season.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <Card hoverable className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-slate-900">Resume Analysis</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Extract skills, technical projects, and work history. Measure your ATS score against industry benchmarks and get concrete phrasing improvements.
              </p>
            </Card>

            {/* Feature 2 */}
            <Card hoverable className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <GitCompare className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-slate-900">Skill Gap Analysis</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Directly cross-reference your profile against real job descriptions to identify missing technical skills, weak areas, and immediate priorities.
              </p>
            </Card>

            {/* Feature 3 */}
            <Card hoverable className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-slate-900">Company Intelligence</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Curated insights for top recruiters like Juspay, TCS, DE Shaw, and Schneider. Detailed round breakdowns, OA platforms, and syllabus weights.
              </p>
            </Card>

            {/* Feature 4 */}
            <Card hoverable className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-slate-900">Personalized Preparation</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Generate structured 15-day or 30-day sprint roadmaps. Track daily tasks, practice curated problem sets, and mark off milestones.
              </p>
            </Card>

            {/* Feature 5 */}
            <Card hoverable className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Bot className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-slate-900">AI Mock Interviews</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Practice technical DSA, systems concurrency, and behavioral questions under timed simulation with instant multi-factor evaluation.
              </p>
            </Card>

            {/* Feature 6 */}
            <Card hoverable className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-slate-900">Grounded AI Answers</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Company-specific guidance grounded strictly in verified recruitment archives, past OA patterns, and technical interviewer rubrics.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* How it works: 6 Steps */}
      <section id="how-it-works" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">The Placement Engine</h2>
            <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              How AlignPrep Works
            </h3>
            <p className="text-sm text-slate-500 mt-3">
              A systematic 6-step pipeline transforming preparation into structured execution.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            {[
              { step: '01', title: 'Resume', desc: 'Upload PDF to extract verified skills and projects' },
              { step: '02', title: 'JD Analysis', desc: 'Extract requirements from target company openings' },
              { step: '03', title: 'Skill Gap', desc: 'Identify critical missing and weak concepts' },
              { step: '04', title: 'Company Intel', desc: 'Access round-by-round insights and OA formats' },
              { step: '05', title: 'Prep Plan', desc: 'Follow structured day-by-day roadmap sprints' },
              { step: '06', title: 'Mock Interview', desc: 'Simulate live technical questions under the clock' }
            ].map((s) => (
              <div
                key={s.step}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-mono font-bold text-brand-600 block mb-2">{s.step}</span>
                  <h4 className="text-sm font-semibold text-slate-900 mb-1">{s.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
            Ready to secure your target offer?
          </h2>
          <p className="text-base text-slate-600 max-w-xl mx-auto">
            Get instant access to company intelligence, resume benchmarking, and structured preparation plans today.
          </p>
          <div className="pt-2">
            <Link to="/app/dashboard">
              <Button size="lg" variant="primary" rightIcon={ArrowRight} className="shadow-lg">
                Enter Platform Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-900 text-slate-400 py-12 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5 text-white font-bold text-sm">
            <div className="w-6 h-6 rounded bg-brand-600 flex items-center justify-center text-[10px]">AP</div>
            AlignPrep AI
          </div>
          <p className="text-slate-500 text-center sm:text-left">
            Production-quality placement intelligence architecture for university engineering graduates.
          </p>
          <div className="flex items-center gap-4 text-slate-400">
            <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
            <Link to="/register" className="hover:text-white transition-colors">Register</Link>
            <Link to="/app/dashboard" className="hover:text-white transition-colors">App</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
