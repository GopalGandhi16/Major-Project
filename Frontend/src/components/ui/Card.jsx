import React from 'react';
import { cn } from '../../utils/helpers';

export const Card = ({ children, className = '', hoverable = false, ...props }) => {
  return (
    <div
      className={cn(
        'bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden transition-all duration-200',
        hoverable && 'hover:shadow-card hover:border-slate-300',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = '', ...props }) => {
  return (
    <div className={cn('px-6 py-5 border-b border-slate-100 flex flex-col gap-1', className)} {...props}>
      {children}
    </div>
  );
};

export const CardTitle = ({ children, className = '', as: Component = 'h3', ...props }) => {
  return (
    <Component className={cn('text-base font-semibold text-slate-900 tracking-tight', className)} {...props}>
      {children}
    </Component>
  );
};

export const CardDescription = ({ children, className = '', ...props }) => {
  return (
    <p className={cn('text-sm text-slate-500', className)} {...props}>
      {children}
    </p>
  );
};

export const CardContent = ({ children, className = '', ...props }) => {
  return (
    <div className={cn('px-6 py-5', className)} {...props}>
      {children}
    </div>
  );
};

export const CardFooter = ({ children, className = '', ...props }) => {
  return (
    <div className={cn('px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center', className)} {...props}>
      {children}
    </div>
  );
};

export default Card;
