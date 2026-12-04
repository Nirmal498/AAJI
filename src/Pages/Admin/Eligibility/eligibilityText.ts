import type { Translate } from '@project/Utils/adminLookups'

import type { Prerequisite } from './eligibilityRules'

/**
 * Tooltip text for a disabled "Confirm Eligible" action, listing what is missing.
 * Returns `null` when nothing is missing.
 */
export const confirmBlockedReason = (
  t: Translate,
  name: string,
  missing: Prerequisite[]
): string | null =>
  missing.length === 0
    ? null
    : t('admin.eligibility.confirmBlocked', {
        name,
        missing: missing
          .map((item) => t(`admin.eligibility.prerequisites.${item}`))
          .join(', '),
      })
