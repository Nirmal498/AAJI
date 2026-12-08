import type { FormTrack, Scheme } from '@project/Types/Features/admin'

// ─── LSP Admin Dashboard (Module 17) ─────────────────────────────────────────

export type LspSessionMode = 'ONLINE' | 'OFFLINE'

/** Age bands for pending APL verifications. Band limits are a placeholder. */
export type LspAplAgeBucket = 'D0_2' | 'D3_7' | 'D8_14' | 'D15_PLUS'

/** The five phases of the AAJI logical process flow. */
export type LspTrackingPhase =
  | 'REGISTRATION_APPROVAL'
  | 'SCHEDULING_ENROLLMENT'
  | 'APL_MAPA_FORMS'
  | 'ASSESSMENT_EVALUATION'
  | 'CERTIFICATION'

export interface LspDashboardStats {
  pendingAplCount: number
  returnedAplCount: number
  /** Sessions in the next 30 days */
  upcomingSessions: number
  /** Seats available across open sessions */
  seatsAvailable: number
  unassignedSessions: number
  waitlistCount: number
  inAssessmentCount: number
  /** Certificates issued in the current month */
  certificatesIssued: number
}

export interface LspUpcomingSession {
  id: string
  scheduleCode: string
  scheduleName: string
  sessionName: string
  scheme: Scheme
  formTrack: FormTrack
  /** ISO 8601 date */
  date: string
  startTime: string
  endTime: string
  mode: LspSessionMode
  /** Venue name for OFFLINE sessions, null for ONLINE */
  venue: string | null
  enrolledCount: number
  capacity: number
  assessorCount: number
}

export interface LspEnrollmentCapacityItem {
  scheduleCode: string
  scheduleName: string
  enrolledCount: number
  capacity: number
}

export interface LspDashboardSummary {
  /** ISO 8601 date-time the figures were calculated */
  asOf: string
  stats: LspDashboardStats
  upcomingSessionList: LspUpcomingSession[]
  verificationWorkload: { bucket: LspAplAgeBucket; count: number }[]
  enrollmentCapacity: LspEnrollmentCapacityItem[]
  assessmentStatistics: {
    scheduled: number
    inProgress: number
    completed: number
  }
  certificationProgress: {
    assessed: number
    competent: number
    notYetCompetent: number
    /** Total issued, all time */
    certificatesIssued: number
    awaitingCertificate: number
  }
  candidateTracking: { phase: LspTrackingPhase; count: number }[]
}
