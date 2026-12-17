import type { ReactNode } from 'react'
import { ArrowDown, ArrowDownUp, ArrowUp } from 'lucide-react'
import type { TableSortState, TableSortType, TableSortValue } from './tableSorting'

export interface DataTableColumn<Row> {
  key: string
  header: string
  render: (row: Row) => ReactNode
  headerClassName?: string
  cellClassName?: string
  sortType?: TableSortType
  sortValue?: (row: Row) => TableSortValue
}

interface DataTableProps<Row> {
  columns: DataTableColumn<Row>[]
  rows: Row[]
  getRowKey: (row: Row) => string
  caption: string
  emptyMessage: string
  tableClassName?: string
  sortState?: TableSortState | null
  onSortChange?: (key: string) => void
}

function DataTable<Row>({
  columns,
  rows,
  getRowKey,
  caption,
  emptyMessage,
  tableClassName = 'w-full min-w-[720px] border-collapse text-left',
  sortState,
  onSortChange,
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
                aria-sort={column.sortValue && sortState?.key === column.key
                  ? sortState.direction === 'asc' ? 'ascending' : 'descending'
                  : column.sortValue ? 'none' : undefined}
                key={column.key}
                scope="col"
              >
                {column.sortValue && onSortChange ? (
                  <button
                    aria-label={`Sort by ${column.header}${
                      sortState?.key === column.key
                        ? `, currently ${sortState.direction === 'asc' ? 'ascending' : 'descending'}`
                        : ''
                    }`}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded px-1 text-left transition hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    onClick={() => onSortChange(column.key)}
                    type="button"
                  >
                    {column.header}
                    {sortState?.key === column.key
                      ? sortState.direction === 'asc'
                        ? <ArrowUp aria-hidden="true" size={13} />
                        : <ArrowDown aria-hidden="true" size={13} />
                      : <ArrowDownUp aria-hidden="true" className="opacity-50" size={13} />}
                  </button>
                ) : column.header}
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