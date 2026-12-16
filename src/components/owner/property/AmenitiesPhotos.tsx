import {
  Accessibility,
  Bath,
  Camera,
  CarFront,
  Clock3,
  Droplets,
  Flame,
  Lightbulb,
  ParkingSquare,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { PropertyAmenity, PropertyPhotoReference } from '../../../types/property.types'
import ImageUploader from './ImageUploader'

interface AmenityOption {
  label: PropertyAmenity
  description: string
  icon: LucideIcon
}

interface AmenitiesPhotosProps {
  amenities: PropertyAmenity[]
  photos: PropertyPhotoReference[]
  photoError?: string
  onAmenitiesChange: (amenities: PropertyAmenity[]) => void
  onPhotosChange: (photos: PropertyPhotoReference[]) => void
}

const amenityOptions: AmenityOption[] = [
  { label: 'CCTV Surveillance', description: 'Camera monitoring on site', icon: Camera },
  { label: 'Security Guard', description: 'On-site security staff', icon: ShieldCheck },
  { label: 'Covered Parking', description: 'Sheltered parking spaces', icon: ParkingSquare },
  { label: 'EV Charging', description: 'Electric vehicle charging', icon: Zap },
  { label: 'Wheelchair Accessible', description: 'Accessible parking and entry', icon: Accessibility },
  { label: '24/7 Access', description: 'Drivers can access the property all day', icon: Clock3 },
  { label: 'Valet Parking', description: 'Valet assistance available', icon: CarFront },
  { label: 'Restroom', description: 'Restroom facilities on site', icon: Bath },
  { label: 'Lighting', description: 'Well-lit parking area', icon: Lightbulb },
  { label: 'Fire Safety', description: 'Fire safety equipment available', icon: Flame },
  { label: 'Car Wash', description: 'Vehicle wash service available', icon: Droplets },
]

function AmenitiesPhotos({
  amenities,
  photos,
  photoError,
  onAmenitiesChange,
  onPhotosChange,
}: AmenitiesPhotosProps) {
  function toggleAmenity(amenity: PropertyAmenity) {
    onAmenitiesChange(
      amenities.includes(amenity)
        ? amenities.filter((selected) => selected !== amenity)
        : [...amenities, amenity],
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Amenities &amp; Photos</h2>
        <p className="mt-1 text-sm text-slate-500">
          Highlight useful facilities and add clear photos of the parking property.
        </p>
      </div>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-slate-800">Property amenities</h3>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {amenityOptions.map(({ label, description, icon: Icon }) => {
            const selected = amenities.includes(label)

            return (
              <button
                aria-pressed={selected}
                className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition ${
                  selected
                    ? 'border-blue-300 bg-blue-50/70 ring-1 ring-blue-100'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
                key={label}
                onClick={() => toggleAmenity(label)}
                type="button"
              >
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  selected ? 'bg-white text-blue-600' : 'bg-slate-100 text-slate-600'
                }`}>
                  <Icon aria-hidden="true" size={17} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-slate-800">{label}</span>
                  <span className="mt-0.5 block truncate text-[11px] text-slate-500">{description}</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="border-t border-slate-100 pt-5">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-slate-800">Property photos</h3>
          <p className="mt-1 text-xs text-slate-500">
            The first image is the cover photo. Photos stay in this browser and are not uploaded.
          </p>
        </div>
        {photoError && (
          <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
            {photoError}
          </p>
        )}
        <ImageUploader images={photos} onChange={onPhotosChange} />
      </section>
    </div>
  )
}

export default AmenitiesPhotos
