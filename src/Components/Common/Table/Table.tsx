interface TableProps {
  columns: { key: string; label: string }[]
  data: Record<string, unknown>[]
  className?: string
}

export default function Table({ columns, data, className }: TableProps) {
  return (
    <div className={`overflow-x-auto ${className ?? ''}`}>
      <table className="w-full text-left border-collapse border border-gray-200">
        <thead>
          <tr className="bg-gray-100 border-b border-gray-200">
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-sm font-medium text-gray-600 border-b border-gray-200"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="border-b border-gray-200 hover:bg-gray-50"
            >
              {columns.map((col) => {
                const cellValue = row[col.key]
                const displayValue =
                  typeof cellValue === 'string' || typeof cellValue === 'number'
                    ? String(cellValue)
                    : ''
                return (
                  <td
                    key={col.key}
                    className="px-4 py-3 text-sm text-gray-700 border-b border-gray-200"
                  >
                    {displayValue}
                  </td>
                )
              })}
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-gray-500"
              >
                No records found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
