import React from 'react';
import { cn } from '../../utils/helpers';

export const ProgressBar = ({
  value = 0,
  max = 100,
  label,
  showValue = false,
  variant = 'brand',
  size = 'md',
  className = '',
  barClassName = '',
}) => {
  const clampedValue = Math.min(Math.max(value, 0), max);
  const percentage = Math.round((clampedValue / max) * 100);

  const variants = {
    brand: 'bg-brand-600',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    purple: 'bg-purple-600',
    sky: 'bg-sky-500'
  };

  const sizes = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-3.5',
  };

  return (
    <div className={cn('w-full flex flex-col gap-1.5', className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between text-xs font-medium">
          {label && <span className="text-slate-700">{label}</span>}
          {showValue && <span className="text-slate-500 font-semibold">{percentage}%</span>}
        </div>
      )}

      <div className={cn('w-full bg-slate-200/80 rounded-full overflow-hidden', sizes[size])}>
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500 ease-out',
            variants[variant] || variants.brand,
            barClassName
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
