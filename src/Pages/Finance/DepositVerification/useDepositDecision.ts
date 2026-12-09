import { useState } from 'react'

import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { useDecideDepositTransactionMutation } from '@project/Store/Api/finance.api'
import type {
  DepositDecision,
  DepositTransactionListItem,
} from '@project/Types/Features/finance'
import { money } from '@project/Utils/financeLookups'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

/** Approve / return flow shared by the deposit list and detail pages. */
export const useDepositDecision = () => {
  const { t } = useAppTranslation()
  const [decide, { isLoading }] = useDecideDepositTransactionMutation()
  const [target, setTarget] = useState<{
    deposit: DepositTransactionListItem
    decision: DepositDecision
  } | null>(null)

  const confirm = async (decision: DepositDecision, comment: string) => {
    if (!target) return
    try {
      await decide({ id: target.deposit.id, decision, comment }).unwrap()
      showSuccessToast(
        t(`finance.depositVerification.toast.${decision}`, {
          company: target.deposit.companyName,
          amount: money(target.deposit.amount),
        })
      )
      setTarget(null)
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, 'finance.errors.decisionFailed'))
    }
  }

  return {
    target,
    isSubmitting: isLoading,
    open: (deposit: DepositTransactionListItem, decision: DepositDecision) => {
      setTarget({ deposit, decision })
    },
    close: () => {
      setTarget(null)
    },
    confirm,
  }
}
