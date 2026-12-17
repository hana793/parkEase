import { useMemo } from 'react'

export interface PaginationProps {
  currentPage: number
  totalRecords: number
  recordsPerPage: number
  onPageChange: (page: number) => void
  onRecordsPerPageChange?: (recordsPerPage: number) => void
  recordsPerPageOptions?: readonly number[]
  ariaLabel?: string
}

function Pagination({
  currentPage,
  totalRecords,
  recordsPerPage,
  onPageChange,
  onRecordsPerPageChange,
  recordsPerPageOptions = [5, 10, 20],
  ariaLabel = 'Table pagination',
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalRecords / recordsPerPage))
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages)
  const firstRecord = totalRecords === 0 ? 0 : (safeCurrentPage - 1) * recordsPerPage + 1
  const lastRecord = Math.min(safeCurrentPage * recordsPerPage, totalRecords)
  const pageNumbers = useMemo(() => {
    const start = Math.max(1, Math.min(safeCurrentPage - 2, totalPages - 4))
    const end = Math.min(totalPages, start + 4)
    return Array.from({ length: end - start + 1 }, (_, index) => start + index)
  }, [safeCurrentPage, totalPages])

  return (
    <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
        <p aria-live="polite">
          Showing {firstRecord}–{lastRecord} of {totalRecords}
        </p>
        {onRecordsPerPageChange && (
          <label className="flex items-center gap-2">
            <span>Rows per page</span>
            <select
              aria-label="Rows per page"
              className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
              onChange={(event) => {
                const nextValue = Number(event.currentTarget.value)
                if (recordsPerPageOptions.includes(nextValue)) {
                  onRecordsPerPageChange(nextValue)
                }
              }}
              value={recordsPerPage}
            >
              {recordsPerPageOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      <nav aria-label={ariaLabel} className="flex flex-wrap items-center gap-1.5">
        <button
          aria-label="Previous page"
          className="min-h-9 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          disabled={safeCurrentPage <= 1 || totalRecords === 0}
          onClick={() => onPageChange(Math.max(1, safeCurrentPage - 1))}
          type="button"
        >
          Previous
        </button>
        {pageNumbers.map((page) => (
          <button
            aria-current={page === safeCurrentPage ? 'page' : undefined}
            aria-label={`Go to page ${page}`}
            className={`min-h-9 min-w-9 rounded-lg border px-2.5 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              page === safeCurrentPage
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
            disabled={totalRecords === 0}
            key={page}
            onClick={() => onPageChange(page)}
            type="button"
          >
            {page}
          </button>
        ))}
        <button
          aria-label="Next page"
          className="min-h-9 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          disabled={safeCurrentPage >= totalPages || totalRecords === 0}
          onClick={() => onPageChange(Math.min(totalPages, safeCurrentPage + 1))}
          type="button"
        >
          Next
        </button>
      </nav>
    </div>
  )
}

export default Pagination
