import { ArrowDown, ArrowUp, ArrowUpDown, Inbox } from 'lucide-react'
import type { ReactNode } from 'react'
import type React from 'react'

import Pagination from '@project/Components/Admin/Pagination'

export interface Column<T> {
  /** Sort key sent to the API when `sortable` */
  key: string
  header: string
  sortable?: boolean
  className?: string
  /** Pins the column to the right edge while scrolling horizontally */
  stickyRight?: boolean
  cell: (row: T) => ReactNode
}

interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  getRowId: (row: T) => string
  /** First load, no data yet: shows skeleton rows */
  isLoading: boolean
  /** Refetching with data on screen: dims the table */
  isFetching?: boolean
  /** `<key>:<asc|desc>` */
  sort: string
  onSortChange: (sort: string) => void
  onRowClick?: (row: T) => void
  emptyMessage: string
  emptyAction?: ReactNode
  /** Minimum table width in px before the table scrolls horizontally */
  minWidth?: number
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

const SKELETON_ROWS = 6

const DataTable = <T,>({
  columns,
  rows,
  getRowId,
  isLoading,
  isFetching = false,
  sort,
  onSortChange,
  onRowClick,
  emptyMessage,
  emptyAction,
  minWidth = 960,
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: DataTableProps<T>): React.ReactElement => {
  const [sortKey = '', sortDir = 'asc'] = sort.split(':')

  const handleSort = (key: string) => {
    onSortChange(
      `${key}:${sortKey === key && sortDir === 'asc' ? 'desc' : 'asc'}`
    )
  }

  const ariaSort = (key: string): 'ascending' | 'descending' | 'none' => {
    if (sortKey !== key) return 'none'
    return sortDir === 'asc' ? 'ascending' : 'descending'
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      <div
        className={`overflow-x-auto transition-opacity ${
          isFetching && !isLoading ? 'opacity-60' : ''
        }`}
        aria-busy={isLoading || isFetching}
      >
        <table
          className="w-full border-collapse text-left"
          style={{ minWidth }}
        >
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={col.sortable ? ariaSort(col.key) : undefined}
                  className={`px-3 py-3 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase ${
                    col.className ?? ''
                  } ${col.stickyRight ? 'sticky right-0 bg-gray-50' : ''}`}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => {
                        handleSort(col.key)
                      }}
                      className="inline-flex items-center gap-1 uppercase hover:text-gray-900"
                    >
                      {col.header}
                      {sortKey === col.key ? (
                        sortDir === 'asc' ? (
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ArrowDown
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        )
                      ) : (
                        <ArrowUpDown
                          className="h-3.5 w-3.5 text-gray-400"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading &&
              Array.from({ length: SKELETON_ROWS }, (_, rowIndex) => (
                <tr key={rowIndex} className="border-b border-gray-100">
                  {columns.map((col) => (
                    <td key={col.key} className="px-3 py-3">
                      <div className="h-4 animate-pulse rounded bg-gray-200" />
                    </td>
                  ))}
                </tr>
              ))}

            {!isLoading &&
              rows.map((row) => (
                <tr
                  key={getRowId(row)}
                  onClick={
                    onRowClick
                      ? () => {
                          onRowClick(row)
                        }
                      : undefined
                  }
                  onKeyDown={
                    onRowClick
                      ? (event) => {
                          if (
                            event.target === event.currentTarget &&
                            event.key === 'Enter'
                          ) {
                            onRowClick(row)
                          }
                        }
                      : undefined
                  }
                  tabIndex={onRowClick ? 0 : undefined}
                  className={`border-b border-gray-100 last:border-b-0 ${
                    onRowClick
                      ? 'cursor-pointer hover:bg-primary-50/40 focus:bg-primary-50/60 focus:outline-none'
                      : ''
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-3 py-3 text-sm text-gray-800 ${col.className ?? ''} ${
                        col.stickyRight
                          ? 'sticky right-0 bg-white shadow-[-4px_0_6px_-4px_rgba(0,0,0,0.1)]'
                          : ''
                      }`}
                    >
                      {col.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>

        {!isLoading && rows.length === 0 && (
          <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
            <Inbox className="h-10 w-10 text-gray-300" aria-hidden="true" />
            <p className="text-sm text-gray-600">{emptyMessage}</p>
            {emptyAction}
          </div>
        )}
      </div>

      <Pagination
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  )
}

export default DataTable
