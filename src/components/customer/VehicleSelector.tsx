import { CarFront } from 'lucide-react'
import type { CustomerVehicle } from '../../types/customerVehicle.types'

interface VehicleSelectorProps {
  vehicles: CustomerVehicle[]
  selectedVehicleId: string
  onSelect: (vehicleId: string) => void
}

function VehicleSelector({ vehicles, selectedVehicleId, onSelect }: VehicleSelectorProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-[#0F172A]">Choose a vehicle</legend>
      {vehicles.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
          No vehicles have been added.
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {vehicles.map((vehicle) => (
            <label
              className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                selectedVehicleId === vehicle.id
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
              key={vehicle.id}
            >
              <input
                checked={selectedVehicleId === vehicle.id}
                className="h-4 w-4 text-blue-600 focus:ring-blue-600"
                name="customer-vehicle"
                onChange={() => onSelect(vehicle.id)}
                type="radio"
                value={vehicle.id}
              />
              <CarFront aria-hidden="true" className="shrink-0 text-slate-500" size={20} />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-slate-800">
                  {vehicle.label}
                </span>
                <span className="block truncate text-xs text-slate-500">
                  {vehicle.registrationNumber}
                </span>
              </span>
            </label>
          ))}
        </div>
      )}
    </fieldset>
  )
}

export default VehicleSelector
