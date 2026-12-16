import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  OwnerPropertyRecord,
  PropertyAmenity,
  PropertyFormData,
  PropertyOperatingDay,
  PropertySubmissionConfirmations,
} from '../types/property.types'
import { demoOwner } from '../data/mockData'
import {
  getLatestOwnerDraft,
  savePropertyDraft,
  submitPropertyForApproval,
} from '../services/propertyStorage'
import { getPropertyImage } from '../services/imageStorage'
import { createLocalId } from '../utils/ids'
import {
  getStepForValidationError,
  PROPERTY_STEP_LABELS,
  validatePropertyStep,
  validatePropertySubmission,
  type PropertyValidationErrors,
} from '../utils/propertyValidation'

const weekDays: PropertyOperatingDay['day'][] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

export function createEmptyPropertyForm(): PropertyFormData {
  return {
    basic: {
      name: '',
      description: '',
      category: '',
      structureType: '',
      vehicleType: 'Car',
      contactName: '',
      contactMobile: '',
      contactEmail: '',
    },
    location: {
      addressLine1: '',
      addressLine2: '',
      area: '',
      city: 'Hyderabad',
      district: '',
      state: 'Telangana',
      pinCode: '',
      country: 'India',
      landmark: '',
      latitude: '',
      longitude: '',
      googleMapsUrl: '',
      entranceInstructions: '',
    },
    capacity: {
      totalPhysicalSpaces: '10',
      allocatedSpaces: '5',
      hourlyPrice: '40',
      dailyPrice: '',
      minimumBookingHours: '1',
      maximumBookingHours: '12',
    },
    amenities: [] as PropertyAmenity[],
    photos: [],
    operatingHours: {
      open24Hours: false,
      schedule: weekDays.map((day) => ({
        day,
        isOpen: true,
        openingTime: '06:00',
        closingTime: '22:00',
      })),
      parkingRules: '',
      maximumVehicleHeight: '',
      vehicleRestrictions: '',
      overnightParkingAllowed: false,
      advanceBookingAllowed: true,
      arrivalGracePeriodMinutes: '15',
    },
    confirmations: {
      informationIsAccurate: false,
      authorizedToOfferSpaces: false,
      understandsApprovalRequirement: false,
    },
  }
}

function createPropertyRecord(
  propertyId: string,
  createdAt: string,
  form: PropertyFormData,
  step: number,
  status: OwnerPropertyRecord['status'],
): OwnerPropertyRecord {
  return {
    id: propertyId,
    ownerId: demoOwner.id,
    status,
    step,
    createdAt,
    updatedAt: new Date().toISOString(),
    data: form,
  }
}

interface FormNotice {
  type: 'success' | 'error'
  message: string
}

export interface UsePropertyFormResult {
  form: PropertyFormData
  step: number
  maxAccessibleStep: number
  errors: PropertyValidationErrors
  isLoading: boolean
  isSaving: boolean
  isDirty: boolean
  storageError: string | null
  notice: FormNotice | null
  submission: OwnerPropertyRecord | null
  restoredDraft: boolean
  updateSection: <K extends keyof PropertyFormData>(
    section: K,
    value: PropertyFormData[K],
  ) => void
  updateOperatingHours: (value: PropertyFormData['operatingHours']) => void
  updateAmenities: (value: PropertyAmenity[]) => void
  updateConfirmations: (value: PropertySubmissionConfirmations) => void
  nextStep: () => boolean
  previousStep: () => void
  goToStep: (step: number) => void
  saveDraft: () => Promise<boolean>
  submit: () => Promise<boolean>
  startNewProperty: () => void
  clearNotice: () => void
}

export function usePropertyForm(): UsePropertyFormResult {
  const [form, setForm] = useState<PropertyFormData>(createEmptyPropertyForm)
  const [step, setStep] = useState(0)
  const [maxAccessibleStep, setMaxAccessibleStep] = useState(0)
  const [errors, setErrors] = useState<PropertyValidationErrors>({})
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [storageError, setStorageError] = useState<string | null>(null)
  const [notice, setNotice] = useState<FormNotice | null>(null)
  const [submission, setSubmission] = useState<OwnerPropertyRecord | null>(null)
  const [restoredDraft, setRestoredDraft] = useState(false)
  const [propertyId, setPropertyId] = useState(() => createLocalId('property'))
  const [createdAt, setCreatedAt] = useState(() => new Date().toISOString())
  const operationInProgress = useRef(false)

  useEffect(() => {
    let active = true
    void Promise.resolve()
      .then(() => getLatestOwnerDraft(demoOwner.id))
      .then((draft) => {
        if (!active) {
          return
        }
      if (draft) {
        setForm(draft.data)
        setStep(draft.step)
        setMaxAccessibleStep(draft.step)
        setPropertyId(draft.id)
        setCreatedAt(draft.createdAt)
        setRestoredDraft(true)
      }
      })
      .catch((error: unknown) => {
        if (active) {
          setStorageError(
            error instanceof Error
              ? error.message
              : 'Unable to read your saved property draft.',
          )
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!isDirty) {
      return
    }

    function warnBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', warnBeforeUnload)
    return () => window.removeEventListener('beforeunload', warnBeforeUnload)
  }, [isDirty])

  const updateSection = useCallback(
    <K extends keyof PropertyFormData>(section: K, value: PropertyFormData[K]) => {
      setForm((current) => ({ ...current, [section]: value }))
      setIsDirty(true)
      setNotice(null)
      setErrors((current) => Object.fromEntries(
        Object.entries(current).filter(([key]) => !key.startsWith(`${section}.`) && key !== section),
      ))
    },
    [],
  )

  const updateOperatingHours = useCallback(
    (value: PropertyFormData['operatingHours']) => updateSection('operatingHours', value),
    [updateSection],
  )

  const updateAmenities = useCallback(
    (value: PropertyAmenity[]) => updateSection('amenities', value),
    [updateSection],
  )

  const updateConfirmations = useCallback(
    (value: PropertySubmissionConfirmations) => updateSection('confirmations', value),
    [updateSection],
  )

  const nextStep = useCallback(() => {
    const currentErrors = validatePropertyStep(form, step)
    setErrors(currentErrors)

    if (Object.keys(currentErrors).length > 0) {
      return false
    }

    const next = Math.min(step + 1, PROPERTY_STEP_LABELS.length - 1)
    setStep(next)
    setMaxAccessibleStep((current) => Math.max(current, next))
    return true
  }, [form, step])

  const previousStep = useCallback(() => {
    setStep((current) => Math.max(0, current - 1))
    setNotice(null)
  }, [])

  const goToStep = useCallback((targetStep: number) => {
    if (targetStep >= 0 && targetStep <= maxAccessibleStep && targetStep < PROPERTY_STEP_LABELS.length) {
      setStep(targetStep)
      setNotice(null)
    }
  }, [maxAccessibleStep])

  const saveDraft = useCallback(async () => {
    if (operationInProgress.current) {
      return false
    }

    operationInProgress.current = true
    setIsSaving(true)
    setStorageError(null)
    setNotice(null)

    try {
      savePropertyDraft(createPropertyRecord(propertyId, createdAt, form, step, 'DRAFT'))
      setIsDirty(false)
      setRestoredDraft(true)
      setNotice({ type: 'success', message: 'Draft saved locally on this device.' })
      return true
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to save this draft.'
      setStorageError(message)
      setNotice({ type: 'error', message: 'Your draft could not be saved. Your form data is still on this page.' })
      return false
    } finally {
      operationInProgress.current = false
      setIsSaving(false)
    }
  }, [createdAt, form, propertyId, step])

  const submit = useCallback(async () => {
    if (operationInProgress.current || submission) {
      return false
    }

    const submissionErrors = validatePropertySubmission(form)
    setErrors(submissionErrors)
    const firstInvalidKey = Object.keys(submissionErrors)[0]

    if (firstInvalidKey) {
      setStep(getStepForValidationError(firstInvalidKey))
      setNotice({
        type: 'error',
        message: 'Please complete the highlighted fields before submitting for approval.',
      })
      return false
    }

    operationInProgress.current = true
    setIsSaving(true)
    setStorageError(null)
    setNotice(null)

    try {
      for (const photo of form.photos) {
        const storedImage = await getPropertyImage(photo.id)
        if (!storedImage) {
          setErrors({ photos: `The saved photo "${photo.name}" is unavailable. Add it again before submitting.` })
          setStep(3)
          setNotice({ type: 'error', message: 'A property photo could not be verified in browser storage.' })
          return false
        }
      }

      const submitted = submitPropertyForApproval(
        createPropertyRecord(propertyId, createdAt, form, PROPERTY_STEP_LABELS.length - 1, 'PENDING_APPROVAL'),
      )
      setSubmission(submitted)
      setIsDirty(false)
      return true
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to submit this property.'
      setStorageError(message)
      setNotice({
        type: 'error',
        message: 'The property was not submitted. Your information remains available on this page.',
      })
      return false
    } finally {
      operationInProgress.current = false
      setIsSaving(false)
    }
  }, [createdAt, form, propertyId, submission])

  const startNewProperty = useCallback(() => {
    setForm(createEmptyPropertyForm())
    setStep(0)
    setMaxAccessibleStep(0)
    setErrors({})
    setNotice(null)
    setStorageError(null)
    setSubmission(null)
    setRestoredDraft(false)
    setPropertyId(createLocalId('property'))
    setCreatedAt(new Date().toISOString())
    setIsDirty(false)
  }, [])

  const clearNotice = useCallback(() => setNotice(null), [])

  return {
    form,
    step,
    maxAccessibleStep,
    errors,
    isLoading,
    isSaving,
    isDirty,
    storageError,
    notice,
    submission,
    restoredDraft,
    updateSection,
    updateOperatingHours,
    updateAmenities,
    updateConfirmations,
    nextStep,
    previousStep,
    goToStep,
    saveDraft,
    submit,
    startNewProperty,
    clearNotice,
  }
}
