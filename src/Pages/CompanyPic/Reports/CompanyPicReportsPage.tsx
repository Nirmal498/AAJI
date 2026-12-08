import { Link } from 'react-router-dom'
import {
  BarChart3,
  CalendarDays,
  ClipboardCheck,
  UserCheck,
  UserPlus,
} from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { useAppTranslation } from '@project/i18n'
import { companyPicReportViewPath } from '@project/Routes/paths'

const KEY = 'companyPic.reports'

const REPORTS: {
  key: string
  title: string
  description: string
  icon: React.ElementType
}[] = [
  {
    key: 'agent-approvals',
    title: 'Agent Approvals',
    description: 'List of agent registration approvals by your company.',
    icon: UserCheck,
  },
  {
    key: 'candidate-enrollment',
    title: 'Candidate Enrollment',
    description: 'Candidates enrolled and their assessment schedules.',
    icon: UserPlus,
  },
  {
    key: 'deposit-management',
    title: 'Deposit Management',
    description: 'Top-up deposits and their approval status.',
    icon: CalendarDays,
  },
  {
    key: 'assessment-progress',
    title: 'Assessment Progress',
    description: 'Assessment results and competency progress.',
    icon: BarChart3,
  },
  {
    key: 'clipboard-check',
    title: 'Clipboard Check',
    description: 'Verification status overview.',
    icon: ClipboardCheck,
  },
]

const CompanyPicReportsPage: React.FC = () => {
  const { t } = useAppTranslation()

  return (
    <div>
      <PageHeader
        title={t(`${KEY}.title`)}
        description={t(`${KEY}.description`)}
      />

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {REPORTS.map((report) => {
          const Icon = report.icon
          return (
            <li key={report.key}>
              <Link
                to={companyPicReportViewPath(report.key)}
                className="flex h-full items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:border-primary-300 hover:bg-primary-50/40 focus:ring-2 focus:ring-primary-300 focus:outline-none"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-semibold text-gray-900 block">
                    {t(`${KEY}.items.${report.key}`)}
                  </span>
                  <p className="mt-1 text-sm text-gray-600 leading-relaxed">
                    {t(`${KEY}.descriptions.${report.key}`)}
                  </p>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default CompanyPicReportsPage
