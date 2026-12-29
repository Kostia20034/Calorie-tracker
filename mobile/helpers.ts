import type { MealCategory } from './api';

/** The date on this phone, like "2026-12-29". (toISOString would give the date in London.) */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function shiftDate(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T12:00:00`);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

/** The meal to suggest at this hour (0-23). */
export function mealForHour(hour: number): MealCategory {
  if (hour < 12) return 'breakfast';
  if (hour < 15) return 'lunch';
  return 'dinner';
}

/** Read a typed number. Accepts "1,5" as well as "1.5". Empty or wrong text gives NaN. */
export function toNumber(text: string): number {
  return text.trim() ? Number(text.replace(',', '.')) : NaN;
}
