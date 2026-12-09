import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import {
  Check,
  Circle,
  CircleDashed,
  CornerUpLeft,
  Minus,
  X,
} from 'lucide-react'
import type React from 'react'

import StatusBadge from '@project/Components/Admin/StatusBadge'
import { useAppTranslation } from '@project/i18n'
import {
  AppPaths,
  lspAplVerificationDetailPath,
  lspScheduleDetailPath,
} from '@project/Routes/paths'
import type {
  LspTimelineRelatedType,
  LspTimelineStep,
  LspTimelineStepStatus,
} from '@project/Types/Features/lsp'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'
import {
  LSP_CANDIDATE_STEP_LABELS,
  LSP_TIMELINE_ACTOR_ROLE_LABELS,
  lspLabel,
} from '@project/Utils/lspLookups'

import { phaseOfStep, RELATED_LINK_LABELS } from './candidateSteps'

const KEY = 'lsp.candidates.timeline'

const MARKERS: Record<
  LspTimelineStepStatus,
  { icon: LucideIcon; className: string }
> = {
  COMPLETED: { icon: Check, className: 'bg-success-600 text-white' },
  IN_PROGRESS: { icon: Circle, className: 'bg-primary-600 text-white' },
  PENDING: { icon: CircleDashed, className: 'bg-gray-100 text-gray-500' },
  RETURNED: { icon: CornerUpLeft, className: 'bg-secondary-600 text-white' },
  REJECTED: { icon: X, className: 'bg-danger-600 text-white' },
  NOT_APPLICABLE: { icon: Minus, className: 'bg-gray-100 text-gray-400' },
}

/** Where a related-record link goes. Only records that have a screen are linked. */
const relatedPath = (type: LspTimelineRelatedType, ref: string): string => {
  switch (type) {
    case 'SCHEDULE':
      return lspScheduleDetailPath(ref)
    case 'APL_VERIFICATION':
      return lspAplVerificationDetailPath(ref)
    case 'ENROLLMENT':
      // The enrollment list has no detail page: open it filtered to this number
      return `${AppPaths.LSP_ENROLLMENTS}?q=${encodeURIComponent(ref)}`
  }
}

interface CandidateTimelineProps {
  steps: LspTimelineStep[]
}

/** The 18 flow steps of one candidate, grouped by phase. Read-only. */
const CandidateTimeline: React.FC<CandidateTimelineProps> = ({ steps }) => {
  const { t } = useAppTranslation()

  return (
    <ol className="space-y-0">
      {steps.map((item, index) => {
        const { icon: Icon, className } = MARKERS[item.status]
        const phase = phaseOfStep(item.step)
        const startsPhase =
          index === 0 ||
          phaseOfStep(steps[index - 1]?.step ?? item.step) !== phase
        const muted =
          item.status === 'PENDING' || item.status === 'NOT_APPLICABLE'
        return (
          <li key={item.step}>
            {startsPhase && (
              <p className="mt-4 mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase first:mt-0">
                {t(`lsp.dashboard.candidateTracking.phases.${phase}`)}
              </p>
            )}
            <div className="relative flex gap-3 pb-4">
              {index < steps.length - 1 && (
                <span
                  className="absolute top-8 bottom-0 left-4 w-px bg-gray-200"
                  aria-hidden="true"
                />
              )}
              <span
                className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${className}`}
                aria-hidden="true"
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    className={`text-sm font-medium ${muted ? 'text-gray-500' : 'text-gray-900'}`}
                  >
                    {t(`${KEY}.stepTitle`, {
                      step: item.step,
                      name: t(LSP_CANDIDATE_STEP_LABELS[item.step]),
                    })}
                  </h3>
                  <StatusBadge status={item.status} />
                </div>
                <dl className="mt-1 flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-600">
                  <div className="flex gap-1">
                    <dt className="text-gray-500">
                      {t(`${KEY}.performedBy`)}:
                    </dt>
                    <dd>
                      {item.actorName
                        ? `${item.actorName} (${lspLabel(t, LSP_TIMELINE_ACTOR_ROLE_LABELS, item.actorRole)})`
                        : lspLabel(
                            t,
                            LSP_TIMELINE_ACTOR_ROLE_LABELS,
                            item.actorRole
                          )}
                    </dd>
                  </div>
                  <div className="flex gap-1">
                    <dt className="text-gray-500">{t(`${KEY}.date`)}:</dt>
                    <dd>{formatDisplayDateTime(item.date)}</dd>
                  </div>
                  {item.related && (
                    <div>
                      <Link
                        to={relatedPath(item.related.type, item.related.ref)}
                        className="text-primary-700 hover:underline"
                      >
                        {t(RELATED_LINK_LABELS[item.related.type])}
                      </Link>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default CandidateTimeline
