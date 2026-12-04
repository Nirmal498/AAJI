import { ChevronLeft, ChevronRight } from 'lucide-react'
import type React from 'react'

import { useAppTranslation } from '@project/i18n'

const PAGE_SIZES = [10, 20, 50]

interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

const Pagination: React.FC<PaginationProps> = ({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}) => {
  const { t } = useAppTranslation()
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  const navButton =
    'inline-flex h-8 w-8 items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
      <p>{t('admin.common.showing', { from, to, total })}</p>

      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2">
          {t('admin.common.rows')}
          <select
            value={pageSize}
            onChange={(event) => {
              onPageSizeChange(Number(event.target.value))
            }}
            className="rounded border border-gray-300 bg-white px-2 py-1"
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className={navButton}
            disabled={page <= 1}
            onClick={() => {
              onPageChange(page - 1)
            }}
            aria-label={t('admin.common.previousPage')}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <span aria-live="polite">
            {t('admin.common.pageOf', { page, totalPages })}
          </span>
          <button
            type="button"
            className={navButton}
            disabled={page >= totalPages}
            onClick={() => {
              onPageChange(page + 1)
            }}
            aria-label={t('admin.common.nextPage')}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default Pagination
