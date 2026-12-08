import type { FieldError } from 'react-hook-form'

import type { Translate } from '@project/Utils/adminLookups'

/**
 * Schedule schemas return i18n keys as error messages. This translates one
 * field error for display, keeping the rest of the error intact.
 */
export const translateError = (
  t: Translate,
  error: FieldError | undefined,
  params?: Record<string, unknown>
): FieldError | undefined =>
  error?.message ? { ...error, message: t(error.message, params) } : undefined
