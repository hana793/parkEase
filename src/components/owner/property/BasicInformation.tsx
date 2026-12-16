import type {
  ParkingStructureType,
  PropertyBasicInformation,
  PropertyCategory,
} from '../../../types/property.types'
import PropertyField, { PROPERTY_INPUT_CLASS } from './PropertyField'
import type { PropertyValidationErrors } from '../../../utils/propertyValidation'

interface BasicInformationProps {
  value: PropertyBasicInformation
  errors: PropertyValidationErrors
  onChange: (value: PropertyBasicInformation) => void
}

const categories: PropertyCategory[] = [
  'Commercial Building',
  'Shopping Mall',
  'Hotel',
  'Hospital',
  'Office Building',
  'Residential Property',
  'Private Parking Lot',
  'Independent Land',
  'Other',
]

const structureTypes: ParkingStructureType[] = [
  'Open Parking',
  'Covered Parking',
  'Basement Parking',
  'Multi-Level Parking',
  'Mixed Parking',
]

function BasicInformation({ value, errors, onChange }: BasicInformationProps) {
  function update<K extends keyof PropertyBasicInformation>(
    key: K,
    nextValue: PropertyBasicInformation[K],
  ) {
    onChange({ ...value, [key]: nextValue })
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Basic Information</h2>
        <p className="mt-1 text-sm text-slate-500">
          Tell drivers and reviewers the essentials about your parking property.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <PropertyField
            error={errors['basic.name']}
            id="property-name"
            label="Parking property name"
            required
          >
            <input
              aria-describedby={errors['basic.name'] ? 'property-name-error' : undefined}
              aria-invalid={Boolean(errors['basic.name'])}
              autoComplete="organization"
              className={PROPERTY_INPUT_CLASS}
              id="property-name"
              maxLength={100}
              onChange={(event) => update('name', event.currentTarget.value)}
              placeholder="e.g. Madhapur Central Parking"
              value={value.name}
            />
          </PropertyField>
        </div>

        <div className="md:col-span-2">
          <PropertyField
            error={errors['basic.description']}
            hint="Describe access, nearby destinations, or anything drivers should know."
            id="property-description"
            label="Property description"
          >
            <textarea
              aria-describedby={errors['basic.description'] ? 'property-description-error' : undefined}
              aria-invalid={Boolean(errors['basic.description'])}
              className={`${PROPERTY_INPUT_CLASS} min-h-28 resize-y`}
              maxLength={1000}
              onChange={(event) => update('description', event.currentTarget.value)}
              placeholder="Add a short, helpful description of your parking location."
              value={value.description}
            />
            <p className="mt-1 text-right text-xs text-slate-400">
              {value.description.length}/1000 characters
            </p>
          </PropertyField>
        </div>

        <PropertyField error={errors['basic.category']} id="property-category" label="Property category" required>
          <select
            aria-describedby={errors['basic.category'] ? 'property-category-error' : undefined}
            aria-invalid={Boolean(errors['basic.category'])}
            className={PROPERTY_INPUT_CLASS}
            id="property-category"
            onChange={(event) => {
              const selected = event.currentTarget.value
              if (selected === '' || categories.includes(selected as PropertyCategory)) {
                update('category', selected as PropertyCategory | '')
              }
            }}
            value={value.category}
          >
            <option value="">Select a category</option>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </PropertyField>

        <PropertyField
          error={errors['basic.structureType']}
          id="property-structure"
          label="Parking structure type"
          required
        >
          <select
            aria-describedby={errors['basic.structureType'] ? 'property-structure-error' : undefined}
            aria-invalid={Boolean(errors['basic.structureType'])}
            className={PROPERTY_INPUT_CLASS}
            id="property-structure"
            onChange={(event) => {
              const selected = event.currentTarget.value
              if (selected === '' || structureTypes.includes(selected as ParkingStructureType)) {
                update('structureType', selected as ParkingStructureType | '')
              }
            }}
            value={value.structureType}
          >
            <option value="">Select a structure</option>
            {structureTypes.map((structure) => <option key={structure} value={structure}>{structure}</option>)}
          </select>
        </PropertyField>

        <PropertyField hint="ParkEase currently supports cars only." id="property-vehicle-type" label="Vehicle type">
          <input
            className={PROPERTY_INPUT_CLASS}
            disabled
            id="property-vehicle-type"
            value={value.vehicleType}
          />
        </PropertyField>

        <PropertyField id="property-contact-name" label="Contact person name">
          <input
            autoComplete="name"
            className={PROPERTY_INPUT_CLASS}
            id="property-contact-name"
            onChange={(event) => update('contactName', event.currentTarget.value)}
            placeholder="Name for property enquiries"
            value={value.contactName}
          />
        </PropertyField>

        <PropertyField
          error={errors['basic.contactMobile']}
          id="property-contact-mobile"
          label="Contact mobile number"
        >
          <input
            aria-describedby={errors['basic.contactMobile'] ? 'property-contact-mobile-error' : undefined}
            aria-invalid={Boolean(errors['basic.contactMobile'])}
            autoComplete="tel"
            className={PROPERTY_INPUT_CLASS}
            id="property-contact-mobile"
            inputMode="tel"
            onChange={(event) => update('contactMobile', event.currentTarget.value)}
            placeholder="+91 98765 43210"
            type="tel"
            value={value.contactMobile}
          />
        </PropertyField>

        <PropertyField
          error={errors['basic.contactEmail']}
          id="property-contact-email"
          label="Contact email"
        >
          <input
            aria-describedby={errors['basic.contactEmail'] ? 'property-contact-email-error' : undefined}
            aria-invalid={Boolean(errors['basic.contactEmail'])}
            autoComplete="email"
            className={PROPERTY_INPUT_CLASS}
            id="property-contact-email"
            onChange={(event) => update('contactEmail', event.currentTarget.value)}
            placeholder="owner@example.com"
            type="email"
            value={value.contactEmail}
          />
        </PropertyField>
      </div>
    </div>
  )
}

export default BasicInformation
