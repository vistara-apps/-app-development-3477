import React from 'react';
import { cn } from '../../utils/cn';

interface CardProps {
  variant?: 'default' | 'elevated';
  className?: string;
  children: React.ReactNode;
}

export function Card({ variant = 'default', className, children }: CardProps) {
  const baseClasses = 'bg-surface rounded-lg border border-gray-200';
  
  const variants = {
    default: 'p-6',
    elevated: 'p-6 shadow-card'
  };

  return (
    <div className={cn(baseClasses, variants[variant], className)}>
      {children}
    </div>
  );
}