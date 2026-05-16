
"use client"

import React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  collapsed?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({ collapsed, className, size = 'md' }: LogoProps) {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-11 h-11',
    lg: 'w-14 h-14'
  };

  return (
    <div className={cn("flex items-center gap-3 group select-none", className)}>
      <div className={cn("relative shrink-0 transition-transform duration-500 group-hover:scale-110", sizes[size])}>
        <div className="absolute inset-0 bg-indigo-500 rounded-2xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity" />
        <svg viewBox="0 0 100 100" className="relative w-full h-full text-white fill-none stroke-current stroke-[6]" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 30L50 15L80 30L80 70L50 85L20 70V30Z" fill="rgba(255,255,255,0.05)" />
          <path d="M50 15V85" className="opacity-40" />
          <path d="M30 45L50 60L70 45" stroke="white" strokeWidth="8" />
          <circle cx="50" cy="50" r="5" fill="white" stroke="none" />
        </svg>
      </div>
      {!collapsed && (
        <span className={cn(
          "font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/40",
          size === 'sm' ? 'text-xl' : size === 'md' ? 'text-2xl' : 'text-4xl'
        )}>
          TAX<span className="text-indigo-400">PILOT</span>
        </span>
      )}
    </div>
  );
}
