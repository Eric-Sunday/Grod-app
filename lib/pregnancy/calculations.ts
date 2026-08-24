/**
 * lib/pregnancy/calculations.ts
 *
 * Deterministic pregnancy arithmetic and date calculations.
 *
 * Standard Clinical Convention:
 * - Full pregnancy duration = 280 days (40 weeks) from the first day of the Last Menstrual Period (LMP).
 * - Trimester 1: 0 - 13 weeks (days 0 - 97)
 * - Trimester 2: 14 - 27 weeks (days 98 - 195)
 * - Trimester 3: 28+ weeks (days 196+)
 *
 * All calculations run in application code — never through AI model queries.
 */

import type { PregnancyProfile, PregnancyStatus } from "@/types";

export const PREGNANCY_TOTAL_DAYS = 280;
export const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Format a Date object to YYYY-MM-DD string */
export function formatDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Parse YYYY-MM-DD safely into midnight Date */
export function parseDateISO(isoString: string): Date {
  const [year, month, day] = isoString.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}

/**
 * Calculate Estimated Due Date (EDD) from LMP using standard 280-day convention.
 */
export function calculateEDDFromLMP(lmpDate: Date | string): Date {
  const lmp = typeof lmpDate === "string" ? parseDateISO(lmpDate) : new Date(lmpDate);
  const edd = new Date(lmp.getTime() + PREGNANCY_TOTAL_DAYS * MS_PER_DAY);
  return edd;
}

/**
 * Calculate estimated LMP from a known EDD.
 */
export function calculateLMPFromEDD(eddDate: Date | string): Date {
  const edd = typeof eddDate === "string" ? parseDateISO(eddDate) : new Date(eddDate);
  const lmp = new Date(edd.getTime() - PREGNANCY_TOTAL_DAYS * MS_PER_DAY);
  return lmp;
}

/**
 * Calculate Gestational Age (weeks & days) from LMP.
 */
export function calculateGestationalAge(
  lmpDate: Date | string,
  currentDate: Date = new Date()
): { weeks: number; days: number; totalDays: number } {
  const lmp = typeof lmpDate === "string" ? parseDateISO(lmpDate) : new Date(lmpDate);
  const diffMs = currentDate.getTime() - lmp.getTime();
  const totalDays = Math.max(0, Math.floor(diffMs / MS_PER_DAY));

  const weeks = Math.floor(totalDays / 7);
  const days = totalDays % 7;

  return { weeks, days, totalDays };
}

/**
 * Determine Trimester from gestational weeks.
 * First: 0–13 weeks
 * Second: 14–27 weeks
 * Third: 28+ weeks
 */
export function calculateTrimester(weeks: number): 1 | 2 | 3 {
  if (weeks <= 13) return 1;
  if (weeks <= 27) return 2;
  return 3;
}

/**
 * Calculate approximate days remaining until estimated due date.
 */
export function calculateDaysRemaining(
  eddDate: Date | string,
  currentDate: Date = new Date()
): number {
  const edd = typeof eddDate === "string" ? parseDateISO(eddDate) : new Date(eddDate);
  const diffMs = edd.getTime() - currentDate.getTime();
  const remaining = Math.ceil(diffMs / MS_PER_DAY);
  return Math.max(0, remaining);
}

/**
 * Calculate pregnancy timeline progress percentage (0 - 100%).
 * Uses: total elapsed days / 280 days.
 */
export function calculateProgress(daysElapsed: number): number {
  const ratio = (daysElapsed / PREGNANCY_TOTAL_DAYS) * 100;
  return Math.min(100, Math.max(0, Math.round(ratio)));
}

/**
 * Validate user-entered pregnancy dates.
 */
export function validatePregnancyDate(
  type: "lmp" | "edd",
  dateString: string,
  today: Date = new Date()
): { isValid: boolean; error?: string } {
  if (!dateString || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return { isValid: false, error: "Please enter a valid date in YYYY-MM-DD format." };
  }

  const parsed = parseDateISO(dateString);
  if (isNaN(parsed.getTime())) {
    return { isValid: false, error: "Invalid date value." };
  }

  const todayMid = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12, 0, 0);

  if (type === "lmp") {
    // LMP cannot be in the future
    if (parsed.getTime() > todayMid.getTime()) {
      return { isValid: false, error: "Last menstrual period date cannot be in the future." };
    }
    // LMP cannot be more than 300 days in the past for an ongoing pregnancy
    const diffDays = Math.floor((todayMid.getTime() - parsed.getTime()) / MS_PER_DAY);
    if (diffDays > 300) {
      return { isValid: false, error: "LMP is more than 42 weeks ago. Please check the date entered." };
    }
  }

  if (type === "edd") {
    // EDD cannot be in the past
    if (parsed.getTime() < todayMid.getTime() - 14 * MS_PER_DAY) {
      return { isValid: false, error: "Estimated due date cannot be in the past for an active profile." };
    }
    // EDD cannot be more than 300 days in the future
    const diffDays = Math.floor((parsed.getTime() - todayMid.getTime()) / MS_PER_DAY);
    if (diffDays > 300) {
      return { isValid: false, error: "Estimated due date is too far in the future (over 42 weeks)." };
    }
  }

  return { isValid: true };
}

/**
 * Build a complete PregnancyProfile object from user input (either LMP or EDD).
 */
export function createPregnancyProfile(input: {
  status?: PregnancyStatus;
  userName?: string;
  lmpDate?: string;
  eddDate?: string;
  notes?: string;
  currentDate?: Date;
}): PregnancyProfile {
  const today = input.currentDate ?? new Date();
  const status: PregnancyStatus = input.status ?? "pregnant";

  let lmpISO = input.lmpDate;
  let eddISO = input.eddDate;

  if (lmpISO && !eddISO) {
    const edd = calculateEDDFromLMP(lmpISO);
    eddISO = formatDateISO(edd);
  } else if (!lmpISO && eddISO) {
    const lmp = calculateLMPFromEDD(eddISO);
    lmpISO = formatDateISO(lmp);
  } else if (!lmpISO && !eddISO) {
    // Default fallback: 24 weeks pregnant today
    const fallbackLMP = new Date(today.getTime() - 24 * 7 * MS_PER_DAY);
    lmpISO = formatDateISO(fallbackLMP);
    const fallbackEDD = calculateEDDFromLMP(fallbackLMP);
    eddISO = formatDateISO(fallbackEDD);
  }

  const { weeks, days, totalDays } = calculateGestationalAge(lmpISO!, today);
  const trimester = calculateTrimester(weeks);
  const daysRemaining = calculateDaysRemaining(eddISO!, today);
  const progressPercent = calculateProgress(totalDays);

  const nowISO = new Date().toISOString();

  return {
    pregnancyStatus: status,
    userName: input.userName ?? "Sarah",
    lastMenstrualPeriod: lmpISO,
    estimatedDueDate: eddISO!,
    gestationalAgeWeeks: weeks,
    gestationalAgeDays: days,
    trimester,
    daysElapsed: totalDays,
    daysRemaining,
    progressPercent,
    notes: input.notes ?? "",
    createdAt: nowISO,
    updatedAt: nowISO,
  };
}