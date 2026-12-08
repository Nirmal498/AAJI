import { useCallback, useMemo } from 'react'

import {
  useGetAssessmentCentersQuery,
  useGetAssessorsQuery,
  useGetCertificationSchemesQuery,
} from '@project/Store/Api/masterData.api'
import type {
  AssessmentCenter,
  Assessor,
  CertificationScheme,
} from '@project/Types/Features/masterData'

const PAGE_SIZE = 100
const ALL = { page: 1, pageSize: PAGE_SIZE, sort: 'name:asc' }

interface ScheduleLookups {
  assessors: Assessor[]
  /** Every center, for display. Use `activeCenters` for new choices. */
  centers: AssessmentCenter[]
  activeCenters: AssessmentCenter[]
  /** Active schemes (JK3 / JK4) */
  schemes: CertificationScheme[]
  assessorName: (id: string) => string
  assessorCompanyId: (id: string) => string | undefined
  assessorCompanyName: (id: string) => string
  centerName: (id: string | null) => string
  /** Address from the Assessment Centers master data */
  centerAddress: (id: string | null) => string
  isLoading: boolean
}

/**
 * Read-only reference data the schedule screens need: assessors, assessment
 * centers and certification schemes. Master data is owned by AAJI Admin
 * (doc 4.8, ownership is an open item).
 */
export const useScheduleLookups = (): ScheduleLookups => {
  const assessorsQuery = useGetAssessorsQuery(ALL)
  const centersQuery = useGetAssessmentCentersQuery(ALL)
  const schemesQuery = useGetCertificationSchemesQuery({
    ...ALL,
    status: 'ACTIVE',
  })

  const assessors = useMemo(
    () => assessorsQuery.data?.data ?? [],
    [assessorsQuery.data]
  )
  const centers = useMemo(
    () => centersQuery.data?.data ?? [],
    [centersQuery.data]
  )
  const schemes = useMemo(
    () => schemesQuery.data?.data ?? [],
    [schemesQuery.data]
  )
  const activeCenters = useMemo(
    () => centers.filter((center) => center.status === 'ACTIVE'),
    [centers]
  )

  const assessorOf = useCallback(
    (id: string) => assessors.find((assessor) => assessor.id === id),
    [assessors]
  )

  return {
    assessors,
    centers,
    activeCenters,
    schemes,
    assessorName: (id) => assessorOf(id)?.name ?? id,
    assessorCompanyId: (id) => assessorOf(id)?.companyId,
    assessorCompanyName: (id) => assessorOf(id)?.companyName ?? '',
    centerName: (id) =>
      id ? (centers.find((center) => center.id === id)?.name ?? id) : '',
    centerAddress: (id) =>
      id ? (centers.find((center) => center.id === id)?.address ?? '') : '',
    isLoading:
      assessorsQuery.isLoading ||
      centersQuery.isLoading ||
      schemesQuery.isLoading,
  }
}
