import React from 'react';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import ProgressBar from '../ui/ProgressBar';
import Badge from '../ui/Badge';
import { Target, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const ReadinessCard = ({ readinessScore = 74, targetCompany = 'Juspay', breakdown = [] }) => {
  return (
    <Card className="h-full flex flex-col justify-between">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <CardTitle>Placement Readiness</CardTitle>
            <p className="text-xs text-slate-500">Benchmark for {targetCompany}</p>
          </div>
        </div>

        <Link
          to="/app/skill-gap"
          className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 group"
        >
          Skill Gap
          <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </CardHeader>

      <CardContent className="pt-2 pb-5 flex-1 flex flex-col justify-between gap-5">
        {/* Readiness Meter Hero */}
        <div className="flex items-center gap-6 p-4 rounded-xl bg-slate-50 border border-slate-100">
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
                className="text-brand-600 transition-all duration-1000 ease-out"
                strokeDasharray={`${readinessScore}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-lg font-bold text-slate-900 leading-none">{readinessScore}%</span>
              <span className="text-[9px] uppercase tracking-wider text-slate-400 font-medium">Ready</span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-800">Targeting {targetCompany}</span>
              <Badge variant="success" size="sm" dot>Competitive</Badge>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Your profile is on track for Tier-1 Product assessment cutoffs. Focus on remaining graph DP and concurrency gaps.
            </p>
          </div>
        </div>

        {/* Skill Pillar Breakdown */}
        <div className="space-y-3">
          <span className="text-xs font-semibold text-slate-700 tracking-wide block">
            Domain Competency Breakdown
          </span>
          {breakdown.map((item) => (
            <div key={item.category} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-700 font-medium">{item.category}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 font-mono">{item.weight} weight</span>
                  <span className="font-semibold text-slate-800">{item.score}%</span>
                </div>
              </div>
              <ProgressBar
                value={item.score}
                variant={item.score >= 80 ? 'success' : item.score >= 70 ? 'brand' : 'warning'}
                size="sm"
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ReadinessCard;
