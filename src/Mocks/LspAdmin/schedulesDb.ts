import detailJson from '@project/Mocks/LspAdmin/lsp.schedules.detail.response.json'
import historyJson from '@project/Mocks/LspAdmin/lsp.schedules.history.response.json'
import type { DetailResponse } from '@project/Types/Features/admin'
import type {
  LspSchedule,
  LspScheduleHistoryItem,
} from '@project/Types/Features/lsp'

/**
 * In-memory copy of the Assessment Schedules mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
interface SchedulesDb {
  schedules: LspSchedule[]
  history: Record<string, LspScheduleHistoryItem[]>
}

let db: SchedulesDb | null = null

export const getSchedulesDb = (): SchedulesDb => {
  db ??= {
    schedules: Object.values(
      structuredClone(
        (detailJson as unknown as DetailResponse<Record<string, LspSchedule>>)
          .data
      )
    ),
    history: structuredClone(
      (
        historyJson as unknown as DetailResponse<
          Record<string, LspScheduleHistoryItem[]>
        >
      ).data
    ),
  }
  return db
}

/** Next code in the same series as the latest existing one, e.g. SCH-2027-0012. */
export const nextScheduleCode = (existing: string[]): string => {
  const parsed = existing.flatMap((code) => {
    const match = /^(SCH-\d{4}-)(\d+)$/.exec(code)
    return match ? [{ prefix: match[1] ?? '', seq: Number(match[2]) }] : []
  })
  const latest = parsed.reduce<{ prefix: string; seq: number } | null>(
    (best, item) => (best === null || item.seq > best.seq ? item : best),
    null
  )
  const prefix = latest?.prefix ?? 'SCH-2027-'
  return `${prefix}${String((latest?.seq ?? 0) + 1).padStart(4, '0')}`
}
