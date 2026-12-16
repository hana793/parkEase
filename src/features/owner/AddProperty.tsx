import { useState } from 'react'
import type { MouseEvent } from 'react'
import { ArrowLeft, ArrowRight, LoaderCircle, Save, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import AmenitiesPhotos from '../../components/owner/property/AmenitiesPhotos'
import BasicInformation from '../../components/owner/property/BasicInformation'
import CapacityPricing from '../../components/owner/property/CapacityPricing'
import LocationDetails from '../../components/owner/property/LocationDetails'
import OperatingHours from '../../components/owner/property/OperatingHours'
import PropertyReview from '../../components/owner/property/PropertyReview'
import PropertyStepper from '../../components/owner/property/PropertyStepper'
import SubmissionSuccess from '../../components/owner/property/SubmissionSuccess'
import { demoOwner } from '../../data/mockData'
import { usePropertyForm } from '../../hooks/usePropertyForm'
import { PROPERTY_STEP_LABELS } from '../../utils/propertyValidation'

function AddProperty() {
  const propertyForm = usePropertyForm()
  const [isSuccessOpen, setIsSuccessOpen] = useState(false)

  function handleBack(event: MouseEvent<HTMLAnchorElement>) {
    if (propertyForm.isDirty && !window.confirm('You have unsaved changes. Leave without saving a draft?')) {
      event.preventDefault()
    }
  }

  async function handleSubmit() {
    const submitted = await propertyForm.submit()
    if (submitted) {
      setIsSuccessOpen(true)
    }
  }

  function renderActiveStep() {
    switch (propertyForm.step) {
      case 0:
        return (
          <BasicInformation
            errors={propertyForm.errors}
            onChange={(value) => propertyForm.updateSection('basic', value)}
            value={propertyForm.form.basic}
          />
        )
      case 1:
        return (
          <LocationDetails
            errors={propertyForm.errors}
            onChange={(value) => propertyForm.updateSection('location', value)}
            value={propertyForm.form.location}
          />
        )
      case 2:
        return (
          <CapacityPricing
            errors={propertyForm.errors}
            onChange={(value) => propertyForm.updateSection('capacity', value)}
            value={propertyForm.form.capacity}
          />
        )
      case 3:
        return (
          <AmenitiesPhotos
            amenities={propertyForm.form.amenities}
            onAmenitiesChange={propertyForm.updateAmenities}
            onPhotosChange={(photos) => propertyForm.updateSection('photos', photos)}
            photoError={propertyForm.errors.photos}
            photos={propertyForm.form.photos}
          />
        )
      case 4:
        return (
          <OperatingHours
            amenities={propertyForm.form.amenities}
            errors={propertyForm.errors}
            onChange={propertyForm.updateOperatingHours}
            value={propertyForm.form.operatingHours}
          />
        )
      case 5:
        return (
          <PropertyReview
            errors={propertyForm.errors}
            onConfirmationsChange={propertyForm.updateConfirmations}
            onEdit={propertyForm.goToStep}
            value={propertyForm.form}
          />
        )
      default:
        return null
    }
  }

  if (propertyForm.isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-600" role="status">
          <LoaderCircle aria-hidden="true" className="animate-spin text-blue-600" size={20} />
          Loading your property form…
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link
            className="mb-3 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-slate-600 transition hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            onClick={handleBack}
            to="/owner/properties"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Back to Properties
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]">
            Add Parking Property
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#64748B]">
            Register your parking space and start receiving reservations after approval.
          </p>
        </div>
        <button
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={propertyForm.isSaving || Boolean(propertyForm.submission)}
          onClick={() => void propertyForm.saveDraft()}
          type="button"
        >
          {propertyForm.isSaving
            ? <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
            : <Save aria-hidden="true" size={16} />}
          Save as Draft
        </button>
      </header>

      <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-600">
        <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-500">Local demo</span>
        <span>Drafts and submissions are stored in this browser under owner {demoOwner.id}.</span>
      </div>

      {propertyForm.restoredDraft && (
        <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800" role="status">
          Your latest saved draft has been restored. Continue where you left off.
        </div>
      )}

      {propertyForm.storageError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {propertyForm.storageError}
        </div>
      )}

      {propertyForm.notice && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            propertyForm.notice.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
          role={propertyForm.notice.type === 'success' ? 'status' : 'alert'}
        >
          <div className="flex items-center justify-between gap-3">
            <span>{propertyForm.notice.message}</span>
            <button
              aria-label="Dismiss message"
              className="shrink-0 rounded px-1 text-current opacity-70 hover:opacity-100"
              onClick={propertyForm.clearNotice}
              type="button"
            >
              <X aria-hidden="true" size={14} />
            </button>
          </div>
        </div>
      )}

      <PropertyStepper
        activeStep={propertyForm.step}
        maxAccessibleStep={propertyForm.maxAccessibleStep}
        onNavigate={propertyForm.goToStep}
      />

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-7">
        {renderActiveStep()}

        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={propertyForm.step === 0 || propertyForm.isSaving}
            onClick={propertyForm.previousStep}
            type="button"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Previous
          </button>

          {propertyForm.step < PROPERTY_STEP_LABELS.length - 1 ? (
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              onClick={propertyForm.nextStep}
              type="button"
            >
              Continue
              <ArrowRight aria-hidden="true" size={16} />
            </button>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={propertyForm.isSaving}
                onClick={() => void propertyForm.saveDraft()}
                type="button"
              >
                <Save aria-hidden="true" size={16} />
                Save as Draft
              </button>
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-wait disabled:opacity-60"
                disabled={propertyForm.isSaving || Boolean(propertyForm.submission)}
                onClick={() => void handleSubmit()}
                type="button"
              >
                {propertyForm.isSaving && <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />}
                Submit for Approval
              </button>
            </div>
          )}
        </div>
      </section>

      {propertyForm.isDirty && (
        <p className="text-center text-xs text-slate-500" role="status">
          Unsaved changes · Save as Draft before leaving to resume later.
        </p>
      )}

      <SubmissionSuccess
        onAddAnother={() => {
          setIsSuccessOpen(false)
          propertyForm.startNewProperty()
        }}
        open={isSuccessOpen}
        propertyName={propertyForm.submission?.data.basic.name ?? ''}
      />
    </div>
  )
}

export default AddProperty
