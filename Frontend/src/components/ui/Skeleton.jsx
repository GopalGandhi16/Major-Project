import React from 'react';
import { cn } from '../../utils/helpers';

export const Skeleton = ({ className = '', ...props }) => {
  return (
    <div
      className={cn('animate-pulse rounded bg-slate-200/80', className)}
      {...props}
    />
  );
};

export default Skeleton;
