import { Check } from 'lucide-react'
import { PROPERTY_STEP_LABELS } from '../../../utils/propertyValidation'

interface PropertyStepperProps {
  activeStep: number
  maxAccessibleStep: number
  onNavigate: (step: number) => void
}

function PropertyStepper({
  activeStep,
  maxAccessibleStep,
  onNavigate,
}: PropertyStepperProps) {
  const progress = Math.round(((activeStep + 1) / PROPERTY_STEP_LABELS.length) * 100)

  return (
    <section
      aria-label="Property registration progress"
      className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex items-center justify-between gap-4 md:hidden">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Step {activeStep + 1} of {PROPERTY_STEP_LABELS.length}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-slate-900">
            {PROPERTY_STEP_LABELS[activeStep]}
          </p>
        </div>
        <span className="text-sm font-semibold text-blue-700">{progress}%</span>
      </div>
      <div
        aria-label={`${progress}% complete`}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={progress}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100 md:hidden"
        role="progressbar"
      >
        <div
          className="h-full rounded-full bg-blue-600 transition-[width] duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ol className="hidden grid-cols-6 gap-2 md:grid">
        {PROPERTY_STEP_LABELS.map((label, index) => {
          const isActive = index === activeStep
          const isCompleted = index < maxAccessibleStep && !isActive
          const isAccessible = index <= maxAccessibleStep

          return (
            <li className="min-w-0" key={label}>
              <button
                aria-current={isActive ? 'step' : undefined}
                className={`flex w-full min-w-0 items-center gap-2 rounded-lg px-2 py-2 text-left transition ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : isAccessible
                      ? 'text-slate-600 hover:bg-slate-50'
                      : 'cursor-not-allowed text-slate-400'
                }`}
                disabled={!isAccessible}
                onClick={() => onNavigate(index)}
                type="button"
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                    isCompleted
                      ? 'border-emerald-500 bg-emerald-500 text-white'
                      : isActive
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 bg-white text-slate-500'
                  }`}
                >
                  {isCompleted ? <Check aria-hidden="true" size={14} /> : index + 1}
                </span>
                <span className="min-w-0 truncate text-[11px] font-medium xl:text-xs">{label}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="mt-3 hidden h-1.5 overflow-hidden rounded-full bg-slate-100 md:block">
        <div
          className="h-full rounded-full bg-blue-600 transition-[width] duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ol className="mt-3 flex gap-2 overflow-x-auto pb-1 md:hidden">
        {PROPERTY_STEP_LABELS.map((label, index) => {
          const isActive = index === activeStep
          const isCompleted = index < maxAccessibleStep && !isActive
          const isAccessible = index <= maxAccessibleStep

          return (
            <li className="shrink-0" key={label}>
              <button
                aria-current={isActive ? 'step' : undefined}
                aria-label={`${index + 1}. ${label}${isCompleted ? ', completed' : ''}`}
                className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold transition ${
                  isCompleted
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : isActive
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-300 bg-white text-slate-400'
                }`}
                disabled={!isAccessible}
                onClick={() => onNavigate(index)}
                type="button"
              >
                {isCompleted ? <Check aria-hidden="true" size={14} /> : index + 1}
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default PropertyStepper
