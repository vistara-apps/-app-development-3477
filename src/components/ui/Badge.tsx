import React from 'react';
import { cn } from '../../utils/cn';

interface BadgeProps {
  variant?: 'info' | 'warning' | 'success' | 'error';
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = 'info', children, className }: BadgeProps) {
  const variants = {
    info: 'bg-blue-100 text-blue-800',
    warning: 'bg-yellow-100 text-yellow-800',
    success: 'bg-green-100 text-green-800',
    error: 'bg-red-100 text-red-800'
  };

  return (
    <span className={cn(
      'inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium',
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
}