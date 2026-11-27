import React from 'react';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import Badge from '../ui/Badge';
import { Bot, FileSearch, CalendarCheck, FileText, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const iconMap = {
  interview: { icon: Bot, bg: 'bg-purple-50 text-purple-600' },
  jd_analysis: { icon: FileSearch, bg: 'bg-blue-50 text-blue-600' },
  prep: { icon: CalendarCheck, bg: 'bg-emerald-50 text-emerald-600' },
  resume: { icon: FileText, bg: 'bg-amber-50 text-amber-600' }
};

export const ActivityCard = ({ activities = [] }) => {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Activity</CardTitle>
          <p className="text-xs text-slate-500">Your recent preparation milestones</p>
        </div>
        <Link
          to="/app/preparation"
          className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1 group"
        >
          View all
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </CardHeader>

      <CardContent className="pt-2 flex-1">
        <div className="space-y-4">
          {activities.map((act) => {
            const config = iconMap[act.type] || iconMap.prep;
            const Icon = config.icon;

            return (
              <div key={act.id} className="flex items-start gap-3 group">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${config.bg}`}>
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 leading-snug group-hover:text-brand-600 transition-colors">
                    {act.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[11px] text-slate-400">{act.timestamp}</span>
                    {act.score && (
                      <Badge variant="success" size="sm">
                        Score: {act.score}%
                      </Badge>
                    )}
                    {act.company && (
                      <span className="text-[11px] text-slate-500 font-medium px-1.5 py-0.5 bg-slate-100 rounded">
                        {act.company}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default ActivityCard;
