export type AdminDemoCurrency = 'INR' | 'USD'
export type AdminDemoTimeZone = 'Asia/Kolkata' | 'UTC'
export type AdminDemoDateFormat = 'DD MMM YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD'
export type AdminDemoLanguage = 'English' | 'Hindi'

export interface AdminDemoSettings {
  general: {
    platformName: string
    platformDescription: string
    contactEmail: string
    contactPhone: string
  }
  profile: {
    displayName: string
    email: string
    role: string
    information: string
  }
  notifications: {
    booking: boolean
    complaints: boolean
    payments: boolean
    email: boolean
    systemAlerts: boolean
  }
  preferences: {
    currency: AdminDemoCurrency
    timeZone: AdminDemoTimeZone
    dateFormat: AdminDemoDateFormat
    language: AdminDemoLanguage
  }
}

export const adminDemoSettingsDefaults: AdminDemoSettings = {
  general: {
    platformName: 'ParkEase Demo Platform',
    platformDescription: 'Fictional platform information for the Admin Settings preview.',
    contactEmail: 'demo-support@example.test',
    contactPhone: '+91 00000 00000',
  },
  profile: {
    displayName: 'Demo Admin',
    email: 'demo.admin@example.test',
    role: 'Fictional administrator',
    information: 'Preview identity only; not connected to an authenticated account.',
  },
  notifications: {
    booking: true,
    complaints: true,
    payments: false,
    email: true,
    systemAlerts: true,
  },
  preferences: {
    currency: 'INR',
    timeZone: 'Asia/Kolkata',
    dateFormat: 'DD MMM YYYY',
    language: 'English',
  },
}
