import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  Bell,
  Building2,
  Globe,
  RotateCcw,
  ShieldAlert,
  UserRound,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  adminDemoSettingsDefaults,
} from '../../data/adminSettingsMockData'
import type {
  AdminDemoCurrency,
  AdminDemoDateFormat,
  AdminDemoLanguage,
  AdminDemoSettings,
  AdminDemoTimeZone,
} from '../../data/adminSettingsMockData'

const currencyOptions: readonly AdminDemoCurrency[] = ['INR', 'USD']
const timeZoneOptions: readonly AdminDemoTimeZone[] = ['Asia/Kolkata', 'UTC']
const dateFormatOptions: readonly AdminDemoDateFormat[] = [
  'DD MMM YYYY',
  'DD/MM/YYYY',
  'YYYY-MM-DD',
]
const languageOptions: readonly AdminDemoLanguage[] = ['English', 'Hindi']

const notificationItems: Array<{
  key: keyof AdminDemoSettings['notifications']
  label: string
  description: string
}> = [
  {
    key: 'booking',
    label: 'Booking notifications',
    description: 'Preview preference for booking-related notices.',
  },
  {
    key: 'complaints',
    label: 'Complaint notifications',
    description: 'Preview preference for complaint-related notices.',
  },
  {
    key: 'payments',
    label: 'Payment notifications',
    description: 'Preview preference for payment-related notices.',
  },
  {
    key: 'email',
    label: 'Email notifications',
    description: 'Preview preference only; no email is sent.',
  },
  {
    key: 'systemAlerts',
    label: 'System alerts',
    description: 'Preview preference for fictional system alerts.',
  },
]

function isOption<T extends string>(value: string, options: readonly T[]): value is T {
  return options.some((option) => option === value)
}

function createDemoSettings(): AdminDemoSettings {
  return {
    general: { ...adminDemoSettingsDefaults.general },
    profile: { ...adminDemoSettingsDefaults.profile },
    notifications: { ...adminDemoSettingsDefaults.notifications },
    preferences: { ...adminDemoSettingsDefaults.preferences },
  }
}

function SettingsSection({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string
  description: string
  icon: LucideIcon
  children: ReactNode
}) {
  return (
    <section className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Icon aria-hidden="true" size={19} />
        </span>
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-[#0F172A]">{title}</h3>
          <p className="mt-1 text-xs leading-5 text-[#64748B]">{description}</p>
        </div>
      </div>
      {children}
    </section>
  )
}

function SettingsInput({
  id,
  label,
  value,
  type = 'text',
  onChange,
}: {
  id: string
  label: string
  value: string
  type?: 'text' | 'email' | 'tel'
  onChange: (value: string) => void
}) {
  return (
    <label className="block min-w-0" htmlFor={id}>
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      <input
        className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        id={id}
        onChange={(event) => onChange(event.target.value)}
        type={type}
        value={value}
      />
    </label>
  )
}

function DemoPreferenceSelect({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}) {
  return (
    <label className="block min-w-0" htmlFor={id}>
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      <select
        className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        id={id}
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  )
}

function AdminSettings() {
  const [settings, setSettings] = useState<AdminDemoSettings>(createDemoSettings)

  function resetDemoSettings() {
    setSettings(createDemoSettings())
  }

  function updateNotification(
    key: keyof AdminDemoSettings['notifications'],
    enabled: boolean,
  ) {
    setSettings((current) => ({
      ...current,
      notifications: { ...current.notifications, [key]: enabled },
    }))
  }

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
              DEMONSTRATION SETTINGS
            </span>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-[28px]">
            Admin Settings
          </h2>
          <p className="mt-1.5 max-w-3xl text-sm leading-6 text-[#64748B]">
            Preview fictional settings and preferences. Changes are held only in this page&apos;s temporary state and are not saved or applied globally.
          </p>
        </div>
        <button
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
          onClick={resetDemoSettings}
          type="button"
        >
          <RotateCcw aria-hidden="true" size={15} />
          Reset demo values
        </button>
      </section>

      <aside
        aria-label="Settings demonstration notice"
        className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
      >
        <p className="font-semibold">Nothing on this page changes actual ParkEase configuration.</p>
        <p className="mt-1 text-xs leading-5">
          Values are fictional previews. Edits and toggles reset when you leave or refresh this page; no profile updates,
          notifications, or global preferences are saved or sent.
        </p>
      </aside>

      <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
        <SettingsSection
          description="Fictional example fields; these values are not official ParkEase contact information."
          icon={Building2}
          title="General Settings"
        >
          <div className="grid gap-4">
            <SettingsInput
              id="demo-platform-name"
              label="Platform name"
              onChange={(platformName) => setSettings((current) => ({
                ...current,
                general: { ...current.general, platformName },
              }))}
              value={settings.general.platformName}
            />
            <label className="block min-w-0" htmlFor="demo-platform-description">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Platform description</span>
              <textarea
                className="min-h-24 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                id="demo-platform-description"
                onChange={(event) => setSettings((current) => ({
                  ...current,
                  general: { ...current.general, platformDescription: event.target.value },
                }))}
                rows={3}
                value={settings.general.platformDescription}
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <SettingsInput
                id="demo-contact-email"
                label="Contact email · fictional"
                onChange={(contactEmail) => setSettings((current) => ({
                  ...current,
                  general: { ...current.general, contactEmail },
                }))}
                type="email"
                value={settings.general.contactEmail}
              />
              <SettingsInput
                id="demo-contact-phone"
                label="Contact phone · fictional"
                onChange={(contactPhone) => setSettings((current) => ({
                  ...current,
                  general: { ...current.general, contactPhone },
                }))}
                type="tel"
                value={settings.general.contactPhone}
              />
            </div>
            <p className="rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">
              Contact placeholders use the reserved <span className="font-medium">example.test</span> domain and are not reachable.
            </p>
          </div>
        </SettingsSection>

        <SettingsSection
          description="Fictional, read-only identity details; not linked to an authenticated Admin account."
          icon={UserRound}
          title="Admin Profile Settings"
        >
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <dt className="text-xs font-medium text-slate-500">Display name</dt>
              <dd className="mt-1 break-words text-sm font-semibold text-slate-800">{settings.profile.displayName}</dd>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <dt className="text-xs font-medium text-slate-500">Email display</dt>
              <dd className="mt-1 break-all text-sm font-semibold text-slate-800">{settings.profile.email}</dd>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <dt className="text-xs font-medium text-slate-500">Profile role</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-800">{settings.profile.role}</dd>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <dt className="text-xs font-medium text-slate-500">Profile information</dt>
              <dd className="mt-1 text-sm leading-5 text-slate-700">{settings.profile.information}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-5 text-slate-500">
            Profile details are read-only. This preview cannot update an Admin account.
          </p>
        </SettingsSection>

        <SettingsSection
          description="Switches update this preview only; they do not send or enable notifications."
          icon={Bell}
          title="Notification Settings"
        >
          <div className="divide-y divide-slate-100">
            {notificationItems.map((item) => (
              <label
                className="flex cursor-pointer items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                htmlFor={`demo-notification-${item.key}`}
                key={item.key}
              >
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-slate-800">{item.label}</span>
                  <span className="mt-0.5 block text-xs leading-5 text-slate-500">{item.description}</span>
                </span>
                <input
                  aria-label={item.label}
                  checked={settings.notifications[item.key]}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  id={`demo-notification-${item.key}`}
                  onChange={(event) => updateNotification(item.key, event.target.checked)}
                  role="switch"
                  type="checkbox"
                />
              </label>
            ))}
          </div>
          <p className="mt-4 rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-800">
            Notification preferences are temporary UI state. No email, booking, complaint, payment, or system alert is sent.
          </p>
        </SettingsSection>

        <SettingsSection
          description="Selectors are local previews only and do not change app-wide formatting or translations."
          icon={Globe}
          title="Platform Preferences"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <DemoPreferenceSelect
              id="demo-currency"
              label="Currency · demo"
              onChange={(value) => {
                if (isOption(value, currencyOptions)) {
                  setSettings((current) => ({
                    ...current,
                    preferences: { ...current.preferences, currency: value },
                  }))
                }
              }}
              options={currencyOptions}
              value={settings.preferences.currency}
            />
            <DemoPreferenceSelect
              id="demo-time-zone"
              label="Time zone · demo"
              onChange={(value) => {
                if (isOption(value, timeZoneOptions)) {
                  setSettings((current) => ({
                    ...current,
                    preferences: { ...current.preferences, timeZone: value },
                  }))
                }
              }}
              options={timeZoneOptions}
              value={settings.preferences.timeZone}
            />
            <DemoPreferenceSelect
              id="demo-date-format"
              label="Date format · demo"
              onChange={(value) => {
                if (isOption(value, dateFormatOptions)) {
                  setSettings((current) => ({
                    ...current,
                    preferences: { ...current.preferences, dateFormat: value },
                  }))
                }
              }}
              options={dateFormatOptions}
              value={settings.preferences.dateFormat}
            />
            <DemoPreferenceSelect
              id="demo-language"
              label="Language · demo"
              onChange={(value) => {
                if (isOption(value, languageOptions)) {
                  setSettings((current) => ({
                    ...current,
                    preferences: { ...current.preferences, language: value },
                  }))
                }
              }}
              options={languageOptions}
              value={settings.preferences.language}
            />
          </div>
          <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">
            Current display conventions are INR and Asia/Kolkata. Other selector values are demonstration choices only;
            changing a selector does not alter formatting, dates, currency, or language anywhere in ParkEase.
          </p>
        </SettingsSection>

        <SettingsSection
          description="Security controls are unavailable in this frontend demonstration."
          icon={ShieldAlert}
          title="Security Settings"
        >
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-800">Password and session controls unavailable</p>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              This project has no Admin authentication or session-management support. No password form, session details,
              or account security action is provided here.
            </p>
          </div>
        </SettingsSection>
      </div>
    </div>
  )
}

export default AdminSettings
