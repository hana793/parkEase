import { useEffect, useRef } from 'react'
import { BadgeCheck, Check, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

interface SubmissionSuccessProps {
  open: boolean
  propertyName: string
  onAddAnother: () => void
}

function SubmissionSuccess({ open, propertyName, onAddAnother }: SubmissionSuccessProps) {
  const propertiesLinkRef = useRef<HTMLAnchorElement>(null)
  const dialogRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!open) {
      return
    }

    propertiesLinkRef.current?.focus()

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        propertiesLinkRef.current?.click()
        return
      }

      if (event.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        )
        const first = focusable?.[0]
        const last = focusable?.[focusable.length - 1]

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [open])

  if (!open) {
    return null
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4">
      <section
        aria-labelledby="property-submission-title"
        aria-modal="true"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl shadow-slate-950/20 sm:p-8"
        ref={dialogRef}
        role="dialog"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <Check aria-hidden="true" size={27} strokeWidth={2.5} />
        </div>
        <p className="mt-5 text-center text-xs font-semibold uppercase tracking-wider text-emerald-700">
          Local demo · Pending approval
        </p>
        <h2 className="mt-2 text-center text-2xl font-semibold tracking-tight text-slate-900" id="property-submission-title">
          Property Submitted Successfully
        </h2>
        <p className="mt-3 text-center text-sm leading-6 text-slate-600">
          Your parking property has been submitted for review. It will become available for reservations only after owner verification and property approval.
        </p>
        <div className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
          <MapPin aria-hidden="true" size={14} />
          <span className="truncate">{propertyName}</span>
          <BadgeCheck aria-hidden="true" className="shrink-0 text-amber-600" size={14} />
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            ref={propertiesLinkRef}
            to="/owner/properties"
          >
            View My Properties
          </Link>
          <button
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            onClick={onAddAnother}
            type="button"
          >
            Add Another Property
          </button>
        </div>
      </section>
    </div>
  )
}

export default SubmissionSuccess
