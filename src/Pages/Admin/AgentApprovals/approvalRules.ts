import type {
  AdminApprovalStatus,
  PicApprovalStatus,
} from '@project/Types/Features/admin'

interface ApprovalState {
  picApproval: { status: PicApprovalStatus }
  adminApproval: { status: AdminApprovalStatus }
}

/**
 * SOW Module 3: only registrations approved by the Company PIC can receive an
 * AAJI Admin decision, and a decision is made once. Rejected or returned
 * registrations cannot proceed until the required action is completed.
 */
export const canDecide = ({
  picApproval,
  adminApproval,
}: ApprovalState): boolean =>
  picApproval.status === 'APPROVED' && adminApproval.status === 'PENDING'

/** SOW Module 3: payment status can be updated only after approval. */
export const canUpdatePayment = ({ adminApproval }: ApprovalState): boolean =>
  adminApproval.status === 'APPROVED'
