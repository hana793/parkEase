import { useMemo, useState } from 'react'
import type { DataTableColumn } from './DataTable'
import { sortTableRows } from './tableSorting'
import type { TableSortDirection, TableSortState } from './tableSorting'

export function useTableSorting<Row>(
  rows: readonly Row[],
  columns: readonly DataTableColumn<Row>[],
  onSortChange?: () => void,
  initialSort: TableSortState | null = null,
) {
  const [sortState, setSortState] = useState<TableSortState | null>(initialSort)
  const sortedRows = useMemo(
    () => sortTableRows(rows, columns, sortState),
    [columns, rows, sortState],
  )

  function toggleSort(key: string) {
    const nextDirection: TableSortDirection = sortState?.key === key && sortState.direction === 'asc'
      ? 'desc'
      : 'asc'
    setSortState({ key, direction: nextDirection })
    onSortChange?.()
  }

  return { sortedRows, sortState, toggleSort }
}
