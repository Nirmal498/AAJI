import { z } from 'zod'

import {
  findDoubleBookings,
  findInternalDoubleBookings,
  isEndAfterStart,
} from '@project/Pages/Lsp/Schedules/scheduleRules'
import {
  LSP_ASSESSMENT_TYPES,
  type LspAssessmentType,
  type LspAssessorBooking,
  type LspSessionMode,
} from '@project/Types/Features/lsp'

/** Messages are i18n keys, translated where the error is displayed. */
const K = 'lsp.schedules.validation'
const MAX_NAME_LENGTH = 150

export interface ScheduleSessionFormValues {
  /** Absent on a new session */
  id?: string | undefined
  name: string
  date: string
  startTime: string
  endTime: string
  mode: LspSessionMode
  centerId: string
  capacity: number
  assessorIds: string[]
  /** Candidates already enrolled, owned by Candidate Enrollment (Module 8) */
  enrolledCount: number
  /** Date when the form opened. An unchanged past date is not re-validated. */
  originalDate: string
}

export interface ScheduleFormValues {
  name: string
  schemeId: string
  formTrack: 'CL' | 'PORTFOLIO'
  assessmentTypes: LspAssessmentType[]
  instructions: string
  sessions: ScheduleSessionFormValues[]
}

interface SchemaContext {
  /** Today as an ISO date */
  today: string
  bookings: LspAssessorBooking[]
  /** Schedule being edited, its own bookings are not conflicts */
  scheduleId?: string | undefined
}

const sessionSchema = z.object({
  id: z.string().optional(),
  name: z
    .string()
    .trim()
    .min(1, `${K}.sessionNameRequired`)
    .max(MAX_NAME_LENGTH, `${K}.nameMax`),
  date: z.string().min(1, `${K}.dateRequired`),
  startTime: z.string().min(1, `${K}.startTimeRequired`),
  endTime: z.string().min(1, `${K}.endTimeRequired`),
  mode: z.enum(['ONLINE', 'OFFLINE']),
  centerId: z.string(),
  // Checked in the cross-field pass below, so an empty field (NaN) does not
  // stop the other session errors from showing
  capacity: z.custom<number>(() => true),
  assessorIds: z.array(z.string()).min(1, `${K}.assessorRequired`),
  enrolledCount: z.number(),
  originalDate: z.string(),
})

/**
 * Validation of the schedule form (doc 4.2.2). `bookings` makes the schema
 * block assessors that are double-booked at the same date and time.
 */
export const createScheduleSchema = ({
  today,
  bookings,
  scheduleId,
}: SchemaContext) =>
  z
    .object({
      name: z
        .string()
        .trim()
        .min(1, `${K}.nameRequired`)
        .max(MAX_NAME_LENGTH, `${K}.nameMax`),
      schemeId: z.string().min(1, `${K}.schemeRequired`),
      formTrack: z.enum(['CL', 'PORTFOLIO'], {
        error: `${K}.formTrackRequired`,
      }),
      assessmentTypes: z
        .array(z.enum(LSP_ASSESSMENT_TYPES))
        .min(1, `${K}.assessmentTypeRequired`),
      instructions: z.string(),
      sessions: z.array(sessionSchema).min(1, `${K}.sessionRequired`),
    })
    .superRefine(
      (values, ctx) => {
        const addIssue = (index: number, field: string, message: string) => {
          ctx.addIssue({
            code: 'custom',
            path: ['sessions', index, field],
            message,
          })
        }

        values.sessions.forEach((session, index) => {
          if (
            session.date &&
            session.date < today &&
            session.date !== session.originalDate
          ) {
            addIssue(index, 'date', `${K}.datePast`)
          }
          if (
            session.startTime &&
            session.endTime &&
            !isEndAfterStart(session.startTime, session.endTime)
          ) {
            addIssue(index, 'endTime', `${K}.endBeforeStart`)
          }
          if (session.mode === 'OFFLINE' && !session.centerId) {
            addIssue(index, 'centerId', `${K}.centerRequired`)
          }
          if (
            typeof session.capacity !== 'number' ||
            Number.isNaN(session.capacity)
          ) {
            addIssue(index, 'capacity', `${K}.capacityRequired`)
          } else if (!Number.isInteger(session.capacity)) {
            addIssue(index, 'capacity', `${K}.capacityInteger`)
          } else if (session.capacity < 1) {
            addIssue(index, 'capacity', `${K}.capacityMin`)
          } else if (session.capacity < session.enrolledCount) {
            // Capacity cannot be exceeded, so it cannot drop below the enrolled count
            addIssue(index, 'capacity', `${K}.capacityBelowEnrolled`)
          }
          if (
            session.date &&
            session.startTime &&
            session.endTime &&
            findDoubleBookings(
              session,
              session.assessorIds,
              bookings,
              (booking) => booking.scheduleId === scheduleId
            ).length > 0
          ) {
            addIssue(index, 'assessorIds', `${K}.assessorDoubleBooked`)
          }
        })

        const timed = values.sessions.filter(
          (session) => session.date && session.startTime && session.endTime
        )
        if (timed.length === values.sessions.length) {
          findInternalDoubleBookings(values.sessions).forEach((_ids, index) => {
            addIssue(index, 'assessorIds', `${K}.assessorDoubleBooked`)
          })
        }
      },
      // Run even when basic field errors exist, so every error shows after one
      // submit instead of in two rounds
      { when: () => true }
    )
