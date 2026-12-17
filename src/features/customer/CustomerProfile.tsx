import { useState, type FormEvent } from 'react'
import {
  CalendarDays,
  CheckCircle2,
  Mail,
  PencilLine,
  Phone,
  Save,
  UserRound,
  X,
} from 'lucide-react'
import { customerProfileDemo } from '../../data/customerProfileMockData'
import type { CustomerProfile } from '../../types/customer.types'
import { formatDate } from '../../utils/formatDate'

interface ProfileFormValues {
  fullName: string
  email: string
  phoneNumber: string
}

interface ProfileFormErrors {
  fullName?: string
  email?: string
  phoneNumber?: string
}

const fieldClassName =
  'mt-1.5 min-h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100'

function getProfileFormValues(profile: CustomerProfile): ProfileFormValues {
  return {
    fullName: profile.fullName,
    email: profile.email,
    phoneNumber: profile.phoneNumber ?? '',
  }
}

function validateProfile(values: ProfileFormValues): ProfileFormErrors {
  const errors: ProfileFormErrors = {}
  const email = values.email.trim()
  const compactPhone = values.phoneNumber.replace(/[\s()-]/g, '')

  if (!values.fullName.trim()) {
    errors.fullName = 'Enter your full name.'
  }

  if (!email) {
    errors.email = 'Enter your email address.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = 'Enter a valid email address, such as name@example.com.'
  }

  if (!compactPhone) {
    errors.phoneNumber = 'Enter your phone number.'
  } else if (!/^\+?[1-9]\d{7,14}$/.test(compactPhone)) {
    errors.phoneNumber = 'Enter a valid phone number with 8 to 15 digits.'
  }

  return errors
}

function getInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toLocaleUpperCase())
    .join('')

  return initials || 'P'
}

function CustomerProfile() {
  const [profile, setProfile] = useState<CustomerProfile>(customerProfileDemo)
  const [draft, setDraft] = useState<ProfileFormValues>(() => getProfileFormValues(customerProfileDemo))
  const [errors, setErrors] = useState<ProfileFormErrors>({})
  const [isEditing, setIsEditing] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const accountCreatedDate = formatDate(customerProfileDemo.createdAt, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })

  function startEditing() {
    setDraft(getProfileFormValues(profile))
    setErrors({})
    setSuccessMessage('')
    setIsEditing(true)
  }

  function cancelEditing() {
    setDraft(getProfileFormValues(profile))
    setErrors({})
    setSuccessMessage('')
    setIsEditing(false)
  }

  function updateDraft(field: keyof ProfileFormValues, value: string) {
    setDraft((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setSuccessMessage('')
  }

  function saveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateProfile(draft)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setSuccessMessage('')
      return
    }

    const updatedProfile: CustomerProfile = {
      ...profile,
      fullName: draft.fullName.trim(),
      email: draft.email.trim(),
      phoneNumber: draft.phoneNumber.trim(),
    }
    setProfile(updatedProfile)
    setDraft(getProfileFormValues(updatedProfile))
    setErrors({})
    setIsEditing(false)
    setSuccessMessage(
      'Profile changes saved for this demo session only. They are not sent to a server and may reset when you leave or reload this page.',
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-6 sm:space-y-8">
      <header className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-7">
        <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
          <UserRound aria-hidden="true" size={15} />
          Customer account
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          My profile
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#64748B]">
          View and update the profile details shown in this browser demo.
        </p>
        <p className="mt-4 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
          Demo profile · sample information only
        </p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(17rem,0.8fr)] lg:gap-6">
        <section
          aria-labelledby="profile-details-title"
          className="min-w-0 rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <div
                aria-label={`${profile.fullName} avatar`}
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-800 ring-4 ring-blue-50 sm:h-20 sm:w-20"
                role="img"
              >
                {getInitials(profile.fullName)}
              </div>
              <div className="min-w-0">
                <h2 className="break-words text-lg font-semibold text-[#0F172A]" id="profile-details-title">
                  {profile.fullName}
                </h2>
                <p className="mt-1 break-all text-sm text-slate-500">{profile.email}</p>
              </div>
            </div>

            {!isEditing && (
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl border border-[#E2E8F0] px-4 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:self-auto"
                onClick={startEditing}
                type="button"
              >
                <PencilLine aria-hidden="true" size={16} />
                Edit Profile
              </button>
            )}
          </div>

          {isEditing ? (
            <form className="mt-7 space-y-5 border-t border-slate-100 pt-6" noValidate onSubmit={saveChanges}>
              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="profile-full-name">
                  Full name
                </label>
                <input
                  aria-describedby={errors.fullName ? 'profile-full-name-error' : undefined}
                  aria-invalid={Boolean(errors.fullName)}
                  autoComplete="name"
                  className={`${fieldClassName} ${errors.fullName ? 'border-rose-400' : ''}`}
                  id="profile-full-name"
                  onChange={(event) => updateDraft('fullName', event.target.value)}
                  value={draft.fullName}
                />
                {errors.fullName && (
                  <p className="mt-1.5 text-sm text-rose-700" id="profile-full-name-error" role="alert">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="profile-email">
                  Email address
                </label>
                <input
                  aria-describedby={errors.email ? 'profile-email-error' : undefined}
                  aria-invalid={Boolean(errors.email)}
                  autoComplete="email"
                  className={`${fieldClassName} ${errors.email ? 'border-rose-400' : ''}`}
                  id="profile-email"
                  onChange={(event) => updateDraft('email', event.target.value)}
                  type="email"
                  value={draft.email}
                />
                {errors.email && (
                  <p className="mt-1.5 text-sm text-rose-700" id="profile-email-error" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="profile-phone">
                  Phone number
                </label>
                <input
                  aria-describedby={errors.phoneNumber ? 'profile-phone-error' : undefined}
                  aria-invalid={Boolean(errors.phoneNumber)}
                  autoComplete="tel"
                  className={`${fieldClassName} ${errors.phoneNumber ? 'border-rose-400' : ''}`}
                  id="profile-phone"
                  onChange={(event) => updateDraft('phoneNumber', event.target.value)}
                  placeholder="+91 90000 00000"
                  type="tel"
                  value={draft.phoneNumber}
                />
                {errors.phoneNumber && (
                  <p className="mt-1.5 text-sm text-rose-700" id="profile-phone-error" role="alert">
                    {errors.phoneNumber}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  type="submit"
                >
                  <Save aria-hidden="true" size={16} />
                  Save Changes
                </button>
                <button
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  onClick={cancelEditing}
                  type="button"
                >
                  <X aria-hidden="true" size={16} />
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <dl className="mt-7 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <UserRound aria-hidden="true" size={15} />
                  Full name
                </dt>
                <dd className="mt-1.5 break-words text-sm font-medium text-slate-800">
                  {profile.fullName}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Mail aria-hidden="true" size={15} />
                  Email address
                </dt>
                <dd className="mt-1.5 break-all text-sm font-medium text-slate-800">
                  {profile.email}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Phone aria-hidden="true" size={15} />
                  Phone number
                </dt>
                <dd className="mt-1.5 break-words text-sm font-medium text-slate-800">
                  {profile.phoneNumber || 'Not provided'}
                </dd>
              </div>
            </dl>
          )}

          {successMessage && (
            <p
              className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-5 text-emerald-800"
              role="status"
            >
              <CheckCircle2 aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
              {successMessage}
            </p>
          )}
        </section>

        <aside
          aria-labelledby="account-information-title"
          className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6"
        >
          <h2 className="text-base font-semibold text-[#0F172A]" id="account-information-title">
            Account information
          </h2>
          <p className="mt-1 text-sm leading-5 text-[#64748B]">
            Demo account details; no authentication settings are available here.
          </p>
          <dl className="mt-5 space-y-4 border-t border-slate-100 pt-5 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500">Demo account reference</dt>
              <dd className="mt-1 break-all font-medium text-slate-800">{profile.id}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <CalendarDays aria-hidden="true" size={15} />
                Account created
              </dt>
              <dd className="mt-1 font-medium text-slate-800">{accountCreatedDate}</dd>
            </div>
          </dl>
          <p className="mt-5 rounded-xl bg-slate-50 px-3 py-3 text-xs leading-5 text-slate-600">
            Profile edits are temporary frontend demo state. They are not saved to an account or database.
          </p>
        </aside>
      </div>
    </div>
  )
}

export default CustomerProfile
