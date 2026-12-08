import { Link } from 'react-router-dom'
import { CalendarDays, List, Plus } from 'lucide-react'
import type React from 'react'

import { useAppTranslation } from '@project/i18n'
import { AppPaths } from '@project/Routes/paths'

const KEY = 'lsp.schedules'

interface ScheduleHeaderActionsProps {
  view: 'list' | 'calendar'
}

const tabClass = (active: boolean): string =>
  `inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium transition-colors ${
    active
      ? 'bg-primary-600 text-white'
      : 'bg-white text-gray-700 hover:bg-gray-50'
  }`

/** List / Calendar switch and the "New schedule" button, shared by both views. */
const ScheduleHeaderActions: React.FC<ScheduleHeaderActionsProps> = ({
  view,
}) => {
  const { t } = useAppTranslation()

  return (
    <>
      <div
        role="group"
        aria-label={t(`${KEY}.viewSwitch`)}
        className="inline-flex overflow-hidden rounded-lg border border-gray-300"
      >
        <Link
          to={AppPaths.LSP_SCHEDULES}
          aria-current={view === 'list' ? 'page' : undefined}
          className={tabClass(view === 'list')}
        >
          <List className="h-4 w-4" aria-hidden="true" />
          {t(`${KEY}.views.list`)}
        </Link>
        <Link
          to={AppPaths.LSP_SCHEDULE_CALENDAR}
          aria-current={view === 'calendar' ? 'page' : undefined}
          className={`border-l border-gray-300 ${tabClass(view === 'calendar')}`}
        >
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          {t(`${KEY}.views.calendar`)}
        </Link>
      </div>
      <Link
        to={AppPaths.LSP_SCHEDULE_NEW}
        className="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-primary-700"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        {t(`${KEY}.new`)}
      </Link>
    </>
  )
}

export default ScheduleHeaderActions
