import type { Translate } from '@project/Utils/adminLookups'

const KEY = 'companyPic.candidateEnrollment'

/** Codes the enrollment API returns that have their own message. */
const KNOWN = new Set([
  'scheduleNotFound',
  'scheduleClosed',
  'noAgents',
  'alreadyEnrolled',
  'notEligible',
  'schemeMismatch',
  'enrollmentNotFound',
  'enrollmentLocked',
  'sameSchedule',
  'noSeats',
  'reasonRequired',
])

/**
 * Message for an enrollment API error. Errors about specific agents name them,
 * for example "Rudi Hartono already has an enrollment."
 */
export const enrollmentErrorMessage = (
  t: Translate,
  error: unknown,
  fallbackKey: string
): string => {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const { data } = error
    if (typeof data === 'object' && data !== null && 'code' in data) {
      const code = typeof data.code === 'string' ? data.code : ''
      const names =
        'names' in data && Array.isArray(data.names)
          ? data.names.filter(
              (name): name is string => typeof name === 'string'
            )
          : []
      if (KNOWN.has(code)) {
        return t(`${KEY}.errors.${code}`, { names: names.join(', ') })
      }
    }
  }
  return t(fallbackKey)
}
