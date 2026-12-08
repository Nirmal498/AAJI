import type {
  LspOnlineMeeting,
  LspScheduleSession,
} from '@project/Types/Features/lsp'

/**
 * Stand-in for the Zoom integration. In production the platform backend calls
 * the Zoom Meetings API when a schedule is published or a session is
 * rescheduled; the browser never talks to Zoom. These functions only produce
 * data in the same shape so the screens can be built.
 */

const DIGITS = '0123456789'
const PASSCODE_CHARS =
  'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'

const randomFrom = (chars: string, length: number): string =>
  Array.from(
    { length },
    () => chars[Math.floor(Math.random() * chars.length)] ?? ''
  ).join('')

/** POST /users/{userId}/meetings */
export const createZoomMeeting = (): LspOnlineMeeting => {
  const meetingId = `8${randomFrom(DIGITS, 10)}`
  const passcode = randomFrom(PASSCODE_CHARS, 6)
  return {
    provider: 'ZOOM',
    meetingId,
    joinUrl: `https://zoom.us/j/${meetingId}?pwd=${randomFrom(PASSCODE_CHARS, 24)}`,
    passcode,
  }
}

/**
 * Keeps the session's Zoom meeting in step with its mode after a save,
 * publish or reschedule. A new date or time is a PATCH on the same meeting, so
 * the join link stays the same for candidates who already have it.
 *
 * @param isPublished meetings exist only for published schedules
 */
export const syncZoomMeeting = (
  session: Pick<LspScheduleSession, 'mode' | 'meeting'>,
  isPublished: boolean
): LspOnlineMeeting | null => {
  if (session.mode !== 'ONLINE') return null // DELETE /meetings/{meetingId}
  if (!isPublished) return session.meeting
  return session.meeting ?? createZoomMeeting()
}
