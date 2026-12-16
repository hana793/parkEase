import type { ReactNode } from 'react'

export interface DataTableColumn<Row> {
  key: string
  header: string
  render: (row: Row) => ReactNode
  headerClassName?: string
  cellClassName?: string
}

interface DataTableProps<Row> {
  columns: DataTableColumn<Row>[]
  rows: Row[]
  getRowKey: (row: Row) => string
  caption: string
  emptyMessage: string
  tableClassName?: string
}

function DataTable<Row>({
  columns,
  rows,
  getRowKey,
  caption,
  emptyMessage,
  tableClassName = 'w-full min-w-[720px] border-collapse text-left',
}: DataTableProps<Row>) {
  return (
    <div className="overflow-x-auto">
      <table className={tableClassName}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {columns.map((column) => (
              <th
                className={`pb-3 pr-4 ${column.headerClassName ?? ''}`}
                key={column.key}
                scope="col"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.length > 0 ? (
            rows.map((row) => (
              <tr className="text-xs text-slate-600" key={getRowKey(row)}>
                {columns.map((column) => (
                  <td className={`py-3.5 pr-4 ${column.cellClassName ?? ''}`} key={column.key}>
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td
                className="py-10 text-center text-sm text-slate-500"
                colSpan={columns.length}
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable