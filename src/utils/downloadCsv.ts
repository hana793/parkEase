export type CsvValue = string | number

function escapeCsvField(value: CsvValue): string {
  return `"${String(value).replace(/"/g, '""')}"`
}

export function downloadCsv(
  filename: string,
  rows: ReadonlyArray<ReadonlyArray<CsvValue>>,
): void {
  const csv = rows
    .map((row) => row.map(escapeCsvField).join(','))
    .join('\r\n')
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}
