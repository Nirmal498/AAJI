import { History as HistoryIcon } from 'lucide-react'
import type React from 'react'

import { Modal } from '@project/Components/Common/Modal'
import { useAppTranslation } from '@project/i18n'
import { useGetEligibilityHistoryQuery } from '@project/Store/Api/admin.api'

import EligibilityHistoryTable from './EligibilityHistoryTable'

interface EligibilityHistoryDialogProps {
  /** `null` closes the dialog */
  agent: { id: string; fullName: string } | null
  onClose: () => void
}

/** Eligibility history for one agent, opened from a list row. */
const EligibilityHistoryDialog: React.FC<EligibilityHistoryDialogProps> = ({
  agent,
  onClose,
}) => {
  const { t } = useAppTranslation()
  const { data, isFetching, isError } = useGetEligibilityHistoryQuery(
    agent?.id ?? '',
    { skip: !agent }
  )

  return (
    <Modal
      isOpen={agent !== null}
      onClose={onClose}
      size="4xl"
      title={
        agent
          ? t('admin.eligibility.history.dialogTitle', { name: agent.fullName })
          : ''
      }
    >
      {isFetching && (
        <p className="flex items-center gap-2 text-sm text-gray-600">
          <HistoryIcon className="h-4 w-4 animate-pulse" aria-hidden="true" />
          {t('admin.eligibility.history.loading')}
        </p>
      )}
      {!isFetching && isError && (
        <p className="text-sm text-danger-700">
          {t('admin.errors.loadHistory')}
        </p>
      )}
      {!isFetching && !isError && data && (
        <EligibilityHistoryTable items={data} />
      )}
    </Modal>
  )
}

export default EligibilityHistoryDialog
