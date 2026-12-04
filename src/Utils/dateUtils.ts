/**
 * Date and time utilities.
 */

import i18n from '@project/i18n/i18n'

/** Returns a random `Date` between 2012-01-01 and today. Useful for generating test data. */
export const randomDate = (): Date => {
  const start = new Date(2012, 0, 1).getTime()
  const end = new Date().getTime()
  return new Date(start + (end - start))
}

/**
 * Formats a duration in seconds as `MM:SS`.
 * @example formatTime(90) // '01:30'
 */
export const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds - minutes * 60
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
}

/**
 * Returns true if `targetDate` is at least 7 days from now.
 * Used to determine whether a deadline is still safely in the future.
 */
export const isEndDateAfterTwoDays = (targetDate: string): boolean => {
  const parsedTargetDate = new Date(targetDate)
  const sevenDaysLater = new Date()
  sevenDaysLater.setDate(sevenDaysLater.getDate() + 7)
  return parsedTargetDate >= sevenDaysLater
}

/** Returns yesterday's date. Useful as a `maxDate` prop on date pickers. */
export const pastDate = (): Date => {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d
}

/**
 * Generates an array of year objects spanning `pastYears` before and
 * `futureYears` after the current year. Suitable for year-picker dropdowns.
 *
 * @example generateYears(50, 5) // [{ id: 1974, name: '1974' }, ..., { id: 2029, name: '2029' }]
 */
export const generateYears = (
  pastYears = 50,
  futureYears = 5
): { id: number; name: string }[] => {
  const currentYear = new Date().getFullYear()
  const years: { id: number; name: string }[] = []
  for (
    let year = currentYear - pastYears;
    year <= currentYear + futureYears;
    year += 1
  ) {
    years.push({ id: year, name: String(year) })
  }
  return years
}

const ISO_DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/

/** Intl locale for the active UI language (`en` or `id`). */
const activeIntlLocale = (): 'en-US' | 'id-ID' =>
  i18n.language.startsWith('id') ? 'id-ID' : 'en-US'

/** Parses ISO input. A date-only value is read as a local calendar date. */
const parseIso = (value: string): Date => {
  const match = ISO_DATE_ONLY.exec(value)
  return match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(value)
}

const formatParts = (value: string, withTime: boolean): string => {
  const date = parseIso(value)
  if (Number.isNaN(date.getTime())) return '–'

  const parts = new Intl.DateTimeFormat(activeIntlLocale(), {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime
      ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' as const }
      : {}),
  }).formatToParts(date)
  const part = (type: string): string =>
    parts.find((item) => item.type === type)?.value ?? ''

  const day = `${part('day')} ${part('month')} ${part('year')}`
  return withTime ? `${day}, ${part('hour')}:${part('minute')}` : day
}

/**
 * Formats an ISO 8601 date or date-time as `dd MMM yyyy` in the active
 * language (English or Indonesian month names). Returns an en dash for empty
 * or invalid input.
 * @example formatDisplayDate('2026-05-05') // '05 May 2026' (en), '05 Mei 2026' (id)
 */
export const formatDisplayDate = (value: string | null | undefined): string =>
  value ? formatParts(value, false) : '–'

/**
 * Formats an ISO 8601 date-time as `dd MMM yyyy, HH:mm` in the active language.
 */
export const formatDisplayDateTime = (
  value: string | null | undefined
): string => (value ? formatParts(value, true) : '–')
