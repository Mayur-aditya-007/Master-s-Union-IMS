import { format, formatDistanceToNow, parseISO, isValid } from 'date-fns';

/**
 * Formats a number into Indian Rupee format (en-IN): e.g. ₹1,23,456
 */
export function formatINR(value: number, includeSymbol: boolean = true): string {
  if (value === undefined || value === null || isNaN(value)) {
    return includeSymbol ? '₹0' : '0';
  }

  const formatter = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  });

  const formatted = formatter.format(Math.round(value));
  return includeSymbol ? `₹${formatted}` : formatted;
}

/**
 * Formats standard date: 27 Nov 2026
 */
export function formatDate(dateInput: string | Date | undefined | null): string {
  if (!dateInput) return '—';
  try {
    const d = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
    if (!isValid(d)) return '—';
    return format(d, 'dd MMM yyyy');
  } catch {
    return '—';
  }
}

/**
 * Formats date and time: 27 Nov 2026, 04:30 PM
 */
export function formatDateTime(dateInput: string | Date | undefined | null): string {
  if (!dateInput) return '—';
  try {
    const d = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
    if (!isValid(d)) return '—';
    return format(d, 'dd MMM yyyy, hh:mm a');
  } catch {
    return '—';
  }
}

/**
 * Formats relative time: "2 hours ago", "yesterday", "94 days ago"
 */
export function formatRelativeTime(dateInput: string | Date | undefined | null): string {
  if (!dateInput) return 'Never';
  try {
    const d = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
    if (!isValid(d)) return 'Never';
    return formatDistanceToNow(d, { addSuffix: true });
  } catch {
    return 'Never';
  }
}

/**
 * Calculate days difference between two ISO dates or from now
 */
export function getDaysAgo(dateInput: string | Date | undefined | null): number {
  if (!dateInput) return 999;
  try {
    const d = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
    if (!isValid(d)) return 999;
    const diffMs = Date.now() - d.getTime();
    return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  } catch {
    return 999;
  }
}
