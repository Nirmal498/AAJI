import { Link } from 'react-router-dom'
import {
  Award,
  CalendarDays,
  ClipboardCheck,
  Gauge,
  Hourglass,
  type LucideIcon,
  Timer,
  Trophy,
  UserCheck,
  UserPlus,
  UserX,
} from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { Button } from '@project/Components/Common/Button'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { lspReportViewPath } from '@project/Routes/paths'
import { useGetLspReportCatalogQuery } from '@project/Store/Api/lsp.api'
import type { LspReportKey } from '@project/Types/Features/lsp'

const KEY = 'lsp.reports'

const REPORT_ICONS: Record<LspReportKey, LucideIcon> = {
  'assessment-schedule': CalendarDays,
  enrollment: UserPlus,
  'candidate-status': UserCheck,
  'assessment-result-summary': ClipboardCheck,
  certification: Award,
  'assessor-performance': Trophy,
  'pending-activities': Hourglass,
  'rejected-candidates': UserX,
  'apl-verification-turnaround': Timer,
  'seat-utilisation': Gauge,
}

const SKELETON_CARDS = 10

const LspReportsCatalogPage: React.FC = () => {
  const { t } = useAppTranslation()
  const { data, isLoading, isError, error, refetch } =
    useGetLspReportCatalogQuery()

  return (
    <div>
      <PageHeader
        title={t(`${KEY}.title`)}
        description={t(`${KEY}.description`)}
      />

      {isError ? (
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          <p>{getErrorMessage(t, error, `${KEY}.errors.loadCatalog`)}</p>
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
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {isLoading &&
            Array.from({ length: SKELETON_CARDS }, (_, index) => (
              <li
                key={index}
                className="h-20 animate-pulse rounded-lg border border-gray-200 bg-gray-100"
              />
            ))}
          {data?.map(({ id, key }) => {
            const Icon = REPORT_ICONS[key]
            return (
              <li key={id}>
                <Link
                  to={lspReportViewPath(key)}
                  className="flex h-full items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:border-primary-300 hover:bg-primary-50/40 focus:ring-2 focus:ring-primary-300 focus:outline-none"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-gray-900">
                      {t(`${KEY}.items.${key}`)}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-gray-600">
                      {t(`${KEY}.descriptions.${key}`)}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default LspReportsCatalogPage
