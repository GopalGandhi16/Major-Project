import React from 'react';
import Card, { CardContent } from '../ui/Card';
import Badge from '../ui/Badge';
import { cn } from '../../utils/helpers';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBg = 'bg-brand-50 text-brand-600',
  trend,
  badge,
  className = '',
}) => {
  return (
    <Card className={cn('relative overflow-hidden', className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{title}</span>
            <span className="text-2xl font-bold text-slate-900 tracking-tight">{value}</span>
          </div>

          {Icon && (
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', iconBg)}>
              <Icon className="w-5 h-5" />
            </div>
          )}
        </div>

        {(subtitle || trend || badge) && (
          <div className="mt-3 flex items-center gap-2 text-xs">
            {badge && (
              <Badge variant={badge.variant || 'neutral'} size="sm">
                {badge.text}
              </Badge>
            )}
            {trend && (
              <span className={cn('font-medium', trend.positive ? 'text-emerald-600' : 'text-slate-500')}>
                {trend.text}
              </span>
            )}
            {subtitle && <span className="text-slate-500 truncate">{subtitle}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StatCard;
