import React from 'react';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const RecommendationCard = ({ recommendations = [] }) => {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <CardTitle>Recommended Actions</CardTitle>
            <p className="text-xs text-slate-500">AI-curated next steps based on your gap analysis</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-2 flex-1 space-y-3">
        {recommendations.map((rec) => (
          <div
            key={rec.id}
            className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <Badge
                  variant={rec.priority === 'High' ? 'danger' : 'warning'}
                  size="sm"
                  dot
                >
                  {rec.priority} Priority
                </Badge>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  {rec.category}
                </span>
                <span className="text-[11px] font-medium text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                  {rec.company}
                </span>
              </div>
              <h4 className="text-xs sm:text-sm font-semibold text-slate-900">{rec.title}</h4>
              <p className="text-xs text-slate-500">{rec.reason}</p>
            </div>

            <Link to={rec.actionUrl} className="shrink-0">
              <Button variant="outline" size="sm" rightIcon={ArrowRight}>
                {rec.actionLabel}
              </Button>
            </Link>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default RecommendationCard;
