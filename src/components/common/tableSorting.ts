import type { DataTableColumn } from './DataTable'

export type TableSortValue = string | number | Date | null | undefined
export type TableSortType = 'text' | 'number' | 'date' | 'currency'
export type TableSortDirection = 'asc' | 'desc'

export interface TableSortState {
  key: string
  direction: TableSortDirection
}

const textCollator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: 'base',
})

function toNumber(value: TableSortValue, type: TableSortType): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null
  }
  if (value instanceof Date) {
    const timestamp = value.getTime()
    return Number.isFinite(timestamp) ? timestamp : null
  }
  if (typeof value !== 'string' || value.trim() === '') {
    return null
  }

  if (type === 'date') {
    const timestamp = Date.parse(value)
    return Number.isFinite(timestamp) ? timestamp : null
  }

  const numericValue = type === 'currency'
    ? Number(value.replace(/[^\d.-]/g, ''))
    : Number(value)
  return Number.isFinite(numericValue) ? numericValue : null
}

function compareValues(
  left: TableSortValue,
  right: TableSortValue,
  type: TableSortType,
  direction: TableSortDirection,
): number {
  const leftIsEmpty = left === null || left === undefined || left === ''
  const rightIsEmpty = right === null || right === undefined || right === ''
  if (leftIsEmpty || rightIsEmpty) {
    if (leftIsEmpty && rightIsEmpty) return 0
    return leftIsEmpty ? 1 : -1
  }

  let comparison: number
  if (type === 'text') {
    comparison = textCollator.compare(String(left), String(right))
  } else {
    const leftNumber = toNumber(left, type)
    const rightNumber = toNumber(right, type)
    if (leftNumber === null || rightNumber === null) {
      if (leftNumber === null && rightNumber === null) return 0
      return leftNumber === null ? 1 : -1
    }
    comparison = leftNumber - rightNumber
  }

  return direction === 'asc' ? comparison : -comparison
}

export function sortTableRows<Row>(
  rows: readonly Row[],
  columns: readonly DataTableColumn<Row>[],
  sortState: TableSortState | null,
): Row[] {
  if (!sortState) {
    return [...rows]
  }

  const column = columns.find((item) => item.key === sortState.key && item.sortValue)
  if (!column?.sortValue) {
    return [...rows]
  }

  return rows
    .map((row, index) => ({ row, index }))
    .sort((left, right) => (
      compareValues(
        column.sortValue?.(left.row),
        column.sortValue?.(right.row),
        column.sortType ?? 'text',
        sortState.direction,
      ) || left.index - right.index
    ))
    .map(({ row }) => row)
}
