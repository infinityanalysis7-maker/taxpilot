import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Calculates the current Indian Financial Year (FY)
 * FY starts in April. 
 * E.g., June 2025 is FY 2025-26. Feb 2025 is FY 2024-25.
 */
export function getFinancialYear(date: Date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-indexed
  
  if (month < 3) { // Jan, Feb, Mar
    return `${year - 1}-${year.toString().slice(-2)}`;
  }
  return `${year}-${(year + 1).toString().slice(-2)}`;
}

/**
 * Calculates the Assessment Year (AY) for a given date
 * AY is always one year ahead of FY.
 */
export function getAssessmentYear(date: Date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth();
  
  if (month < 3) {
    return `${year}-${(year + 1).toString().slice(-2)}`;
  }
  return `${year + 1}-${(year + 2).toString().slice(-2)}`;
}