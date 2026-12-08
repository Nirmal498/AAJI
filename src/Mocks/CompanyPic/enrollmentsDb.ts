import schedulesJson from '@project/Mocks/CompanyPic/assessment-schedules.list.response.json'
import enrollmentsJson from '@project/Mocks/CompanyPic/enrollments.response.json'
import type { ListResponse, Scheme } from '@project/Types/Features/admin'
import type {
  AssessmentMode,
  EnrollmentHistoryItem,
  EnrollmentStatus,
  ScheduleStatus,
} from '@project/Types/Features/companyPic'

/**
 * Stored shapes. Seats, assessor names and venue details are joined in when a
 * record is read (see companyPicEnrollments.ts), like the Admin master data.
 */

export interface SessionRecord {
  id: string
  date: string
  startTime: string
  endTime: string
  capacity: number
  /** Seats taken by other companies' candidates (not visible to this PIC) */
  reservedByOthers: number
  assessorIds: string[]
}

/**
 * Assessment schedule. Owned by the LSP Admin (SOW Module 7), which is not
 * built yet, so the schedules are read-only mock data here.
 */
export interface ScheduleRecord {
  id: string
  code: string
  scheme: Scheme
  mode: AssessmentMode
  centerId: string | null
  status: ScheduleStatus
  registrationClosesAt: string
  sessions: SessionRecord[]
}

export interface EnrollmentRecord {
  id: string
  agentId: string
  scheduleId: string
  sessionId: string | null
  assessorId: string | null
  status: EnrollmentStatus
  enrolledAt: string
  waitlistPosition: number | null
  cancellationReason: string | null
  /** Newest first */
  history: EnrollmentHistoryItem[]
}

/**
 * In-memory copy of the Candidate Enrollment mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
interface EnrollmentsDb {
  schedules: ScheduleRecord[]
  enrollments: EnrollmentRecord[]
}

let db: EnrollmentsDb | null = null

export const getEnrollmentsDb = (): EnrollmentsDb => {
  db ??= {
    schedules: structuredClone(
      (schedulesJson as unknown as ListResponse<ScheduleRecord>).data
    ),
    enrollments: structuredClone(
      (enrollmentsJson as unknown as ListResponse<EnrollmentRecord>).data
    ),
  }
  return db
}
