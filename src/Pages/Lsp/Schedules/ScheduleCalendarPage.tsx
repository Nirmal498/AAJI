import { useMemo, useState } from 'react'

import dayjs, { type Dayjs } from 'dayjs'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { Button } from '@project/Components/Common/Button'
import { Select } from '@project/Components/Common/Select'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { useGetScheduleCalendarQuery } from '@project/Store/Api/lsp.api'
import type {
  LspCalendarEvent,
  LspCalendarQueryArgs,
} from '@project/Types/Features/lsp'
import {
  SCHEME_LABELS,
  type SelectOption,
  toOptions,
} from '@project/Utils/adminLookups'
import {
  LSP_SCHEDULE_STATUS_LABELS,
  LSP_SESSION_MODE_LABELS,
  lspOptions,
} from '@project/Utils/lspLookups'

import { EVENT_STATUS_CLASSES } from './calendarStyles'
import ScheduleCalendarEvent from './ScheduleCalendarEvent'
import ScheduleHeaderActions from './ScheduleHeaderActions'
import { useScheduleLookups } from './useScheduleLookups'

const KEY = 'lsp.schedules.calendar'
const ISO = 'YYYY-MM-DD'
const MAX_EVENTS_PER_CELL = 3

type CalendarView = 'month' | 'week' | 'day'
const VIEWS: CalendarView[] = ['month', 'week', 'day']

interface CalendarFilters {
  scheme: string
  mode: string
  centerId: string
  assessorId: string
}

/** Monday-based start of the week. */
const startOfWeek = (date: Dayjs): Dayjs =>
  date.subtract((date.day() + 6) % 7, 'day').startOf('day')

const rangeOf = (view: CalendarView, anchor: Dayjs): [Dayjs, Dayjs] => {
  if (view === 'day') return [anchor, anchor]
  if (view === 'week') {
    const start = startOfWeek(anchor)
    return [start, start.add(6, 'day')]
  }
  const start = startOfWeek(anchor.startOf('month'))
  const end = startOfWeek(anchor.endOf('month')).add(6, 'day')
  return [start, end]
}

const ScheduleCalendarPage: React.FC = () => {
  const { t, currentLanguage } = useAppTranslation()
  const lookups = useScheduleLookups()
  const locale = currentLanguage.startsWith('id') ? 'id-ID' : 'en-US'

  const [view, setView] = useState<CalendarView>('month')
  const [anchor, setAnchor] = useState<Dayjs>(() => dayjs().startOf('day'))
  const [filters, setFilters] = useState<CalendarFilters>({
    scheme: '',
    mode: '',
    centerId: '',
    assessorId: '',
  })

  const [from, to] = rangeOf(view, anchor)

  const args = useMemo<LspCalendarQueryArgs>(() => {
    const result: LspCalendarQueryArgs = {
      dateFrom: from.format(ISO),
      dateTo: to.format(ISO),
    }
    if (filters.scheme === 'JK3' || filters.scheme === 'JK4') {
      result.scheme = filters.scheme
    }
    if (filters.mode === 'ONLINE' || filters.mode === 'OFFLINE') {
      result.mode = filters.mode
    }
    if (filters.centerId) result.centerId = filters.centerId
    if (filters.assessorId) result.assessorId = filters.assessorId
    return result
  }, [from, to, filters])

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetScheduleCalendarQuery(args)

  const eventsByDate = useMemo(() => {
    const map = new Map<string, LspCalendarEvent[]>()
    for (const event of data ?? []) {
      map.set(event.date, [...(map.get(event.date) ?? []), event])
    }
    return map
  }, [data])

  const days = useMemo(() => {
    const result: Dayjs[] = []
    for (let day = from; !day.isAfter(to); day = day.add(1, 'day')) {
      result.push(day)
    }
    return result
  }, [from, to])

  const step = (direction: 1 | -1) => {
    setAnchor((current) =>
      current.add(direction, view === 'month' ? 'month' : view)
    )
  }

  const fmt = (date: Dayjs, options: Intl.DateTimeFormatOptions): string =>
    new Intl.DateTimeFormat(locale, options).format(date.toDate())

  const title =
    view === 'month'
      ? fmt(anchor, { month: 'long', year: 'numeric' })
      : view === 'week'
        ? `${fmt(from, { day: 'numeric', month: 'short' })} - ${fmt(to, { day: 'numeric', month: 'short', year: 'numeric' })}`
        : fmt(anchor, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })

  const weekdayLabels = days
    .slice(0, 7)
    .map((day) => fmt(day, { weekday: 'short' }))

  const withAll = (options: SelectOption[]): SelectOption[] => [
    { value: '', label: t('admin.common.all') },
    ...options,
  ]
  const setFilter = (key: keyof CalendarFilters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  const today = dayjs().format(ISO)

  const dayCell = (day: Dayjs, compact: boolean) => {
    const key = day.format(ISO)
    const events = eventsByDate.get(key) ?? []
    const shown = compact ? events.slice(0, MAX_EVENTS_PER_CELL) : events
    const hidden = events.length - shown.length
    return (
      <div
        key={key}
        className={`min-h-28 border-r border-b border-gray-200 p-1.5 ${
          compact && day.month() !== anchor.month() ? 'bg-gray-50' : 'bg-white'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setAnchor(day)
            setView('day')
          }}
          aria-label={fmt(day, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
          className={`mb-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-medium ${
            key === today
              ? 'bg-primary-600 text-white'
              : 'text-gray-700 hover:bg-gray-100'
          }`}
        >
          {day.date()}
        </button>
        <div className="space-y-1">
          {shown.map((event) => (
            <ScheduleCalendarEvent
              key={event.sessionId}
              event={event}
              compact={compact}
            />
          ))}
          {hidden > 0 && (
            <button
              type="button"
              onClick={() => {
                setAnchor(day)
                setView('day')
              }}
              className="text-xs font-medium text-primary-700 hover:underline"
            >
              {t(`${KEY}.more`, { count: hidden })}
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title={t('lsp.schedules.title')}
        description={t(`${KEY}.description`)}
        actions={<ScheduleHeaderActions view="calendar" />}
      />

      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Select
            label={t('lsp.schedules.filters.scheme')}
            fullWidth
            options={withAll(toOptions(t, SCHEME_LABELS))}
            value={filters.scheme}
            onChange={(event) => {
              setFilter('scheme', event.target.value)
            }}
          />
          <Select
            label={t('lsp.schedules.filters.mode')}
            fullWidth
            options={withAll(lspOptions(t, LSP_SESSION_MODE_LABELS))}
            value={filters.mode}
            onChange={(event) => {
              setFilter('mode', event.target.value)
            }}
          />
          <Select
            searchable
            id="calendar-filter-center"
            label={t('lsp.schedules.filters.center')}
            fullWidth
            options={withAll(
              lookups.centers.map((center) => ({
                value: center.id,
                label: center.name,
              }))
            )}
            value={filters.centerId}
            onChange={(value) => {
              setFilter('centerId', value)
            }}
          />
          <Select
            searchable
            id="calendar-filter-assessor"
            label={t('lsp.schedules.filters.assessor')}
            fullWidth
            options={withAll(
              lookups.assessors.map((assessor) => ({
                value: assessor.id,
                label: assessor.name,
              }))
            )}
            value={filters.assessorId}
            onChange={(value) => {
              setFilter('assessorId', value)
            }}
          />
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Button
            variant="secondary"
            size="sm"
            aria-label={t(`${KEY}.previous`)}
            onClick={() => {
              step(-1)
            }}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setAnchor(dayjs().startOf('day'))
            }}
          >
            {t(`${KEY}.today`)}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            aria-label={t(`${KEY}.next`)}
            onClick={() => {
              step(1)
            }}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <h2
            className="ml-2 text-base font-semibold text-gray-900 capitalize"
            aria-live="polite"
          >
            {title}
          </h2>
        </div>
        <div
          role="group"
          aria-label={t(`${KEY}.viewLabel`)}
          className="inline-flex overflow-hidden rounded-lg border border-gray-300"
        >
          {VIEWS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => {
                setView(option)
              }}
              className={`px-3 py-1.5 text-sm font-medium ${
                option === 'month' ? '' : 'border-l border-gray-300'
              } ${
                view === option
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {t(`${KEY}.views.${option}`)}
            </button>
          ))}
        </div>
      </div>

      {isError ? (
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          <p>{getErrorMessage(t, error, `${KEY}.errors.load`)}</p>
          <Button
            className="mt-3"
            size="sm"
            variant="danger"
            onClick={() => {
              void refetch()
            }}
          >
            {t('admin.common.retry')}
          </Button>
        </div>
      ) : (
        <div
          aria-busy={isLoading || isFetching}
          className={`overflow-x-auto rounded-lg border-t border-l border-gray-200 transition-opacity ${
            isFetching ? 'opacity-60' : ''
          }`}
        >
          {view === 'day' ? (
            <div className="min-w-[320px]">{dayCell(anchor, false)}</div>
          ) : (
            <div className="min-w-[840px]">
              <div className="grid grid-cols-7">
                {weekdayLabels.map((label) => (
                  <div
                    key={label}
                    className="border-r border-b border-gray-200 bg-gray-50 px-2 py-1.5 text-xs font-semibold tracking-wide text-gray-600 uppercase"
                  >
                    {label}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {days.map((day) => dayCell(day, view === 'month'))}
              </div>
            </div>
          )}
        </div>
      )}

      {!isLoading && !isError && (data?.length ?? 0) === 0 && (
        <p className="mt-3 text-sm text-gray-600">{t(`${KEY}.empty`)}</p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-gray-700">
        <span className="font-medium">{t(`${KEY}.legend`)}</span>
        {Object.keys(LSP_SCHEDULE_STATUS_LABELS).map((status) => (
          <span key={status} className="inline-flex items-center gap-1.5">
            <span
              className={`inline-block h-3 w-3 rounded border ${
                EVENT_STATUS_CLASSES[
                  status as keyof typeof EVENT_STATUS_CLASSES
                ].split(' line-through')[0] ?? ''
              }`}
            />
            {t(`admin.status.${status}`)}
          </span>
        ))}
      </div>
    </div>
  )
}

export default ScheduleCalendarPage
