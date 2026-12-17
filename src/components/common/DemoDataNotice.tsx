import { Info } from 'lucide-react'

function DemoDataNotice() {
  return (
    <div
      aria-label="Admin demo data notice"
      className="mb-5 flex items-start gap-2.5 rounded-lg border border-blue-100 bg-blue-50/80 px-3.5 py-2.5 text-xs leading-5 text-slate-700 sm:px-4"
      role="note"
    >
      <Info aria-hidden="true" className="mt-0.5 shrink-0 text-blue-700" size={16} />
      <p className="min-w-0">
        <span className="font-semibold text-blue-800">Demo Data:</span>
        {' '}This Admin Portal currently displays sample data for demonstration purposes; figures, charts, and records are not live platform data.
      </p>
    </div>
  )
}

export default DemoDataNotice
