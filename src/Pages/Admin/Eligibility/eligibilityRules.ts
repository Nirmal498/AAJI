import type {
  AdminApprovalStatus,
  EligibilityStatus,
  PicApprovalStatus,
  VerificationStatus,
} from '@project/Types/Features/admin'

interface EligibilityState {
  picApproval: { status: PicApprovalStatus }
  adminApproval: { status: AdminApprovalStatus }
  financialVerificationStatus: VerificationStatus
  eligibilityStatus: EligibilityStatus
}

export type Prerequisite =
  'picApproval' | 'adminApproval' | 'financialVerification'

/**
 * SOW Module 6: eligibility can be confirmed only after the approval stages
 * are complete. Payment/deposit processing is handled by AAJI Finance outside
 * this module and is not tracked here; Finance marks the financial
 * verification status in the system (assumption, to confirm).
 */
export const getMissingPrerequisites = (
  state: EligibilityState
): Prerequisite[] => {
  const missing: Prerequisite[] = []
  if (state.picApproval.status !== 'APPROVED') missing.push('picApproval')
  if (state.adminApproval.status !== 'APPROVED') missing.push('adminApproval')
  if (state.financialVerificationStatus !== 'VERIFIED') {
    missing.push('financialVerification')
  }
  return missing
}

/**
 * [Prototype assumption] A case can be decided while PENDING or ON_HOLD.
 * ELIGIBLE and REJECTED are final. The SOW does not define re-opening.
 */
export const isOpen = ({ eligibilityStatus }: EligibilityState): boolean =>
  eligibilityStatus === 'PENDING' || eligibilityStatus === 'ON_HOLD'

export const canHold = ({ eligibilityStatus }: EligibilityState): boolean =>
  eligibilityStatus === 'PENDING'
