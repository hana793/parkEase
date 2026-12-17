import type { ParkingListing } from '../types/customer.types'

export const customerHomePopularDestinations = [
  { name: 'Madhapur', description: 'Hyderabad destination sample' },
  { name: 'HITEC City', description: 'Hyderabad destination sample' },
  { name: 'Gachibowli', description: 'Hyderabad destination sample' },
  { name: 'Kondapur', description: 'Hyderabad destination sample' },
]

export interface CustomerHomeParkingSample extends ParkingListing {
  dailyRate: number
  parkingType: 'Covered parking' | 'Open parking'
  area: string
  city: string
  amenities: string[]
}

export const customerHomeParkingSamples: CustomerHomeParkingSample[] = [
  {
    id: 'customer-sample-madhapur',
    name: 'Madhapur Central Parking',
    address: 'Madhapur, Hyderabad',
    hourlyRate: 40,
    dailyRate: 280,
    parkingType: 'Covered parking',
    area: 'Madhapur',
    city: 'Hyderabad',
    amenities: ['Covered bays', 'Lighting', 'Marked spaces'],
    imageUrl:
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Illustrative photograph of a multi-level parking facility',
  },
  {
    id: 'customer-sample-hitec-city',
    name: 'HITEC City Parking',
    address: 'HITEC City, Hyderabad',
    hourlyRate: 50,
    dailyRate: 320,
    parkingType: 'Covered parking',
    area: 'HITEC City',
    city: 'Hyderabad',
    amenities: ['Covered bays', 'Lighting', 'Marked spaces'],
    imageUrl:
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Illustrative photograph of cars parked in a garage',
  },
  {
    id: 'customer-sample-gachibowli',
    name: 'Gachibowli Parking Hub',
    address: 'Gachibowli, Hyderabad',
    hourlyRate: 35,
    dailyRate: 250,
    parkingType: 'Open parking',
    area: 'Gachibowli',
    city: 'Hyderabad',
    amenities: ['Open-air bays', 'Lighting', 'Marked spaces'],
    imageUrl:
      'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Illustrative photograph of an outdoor parking area',
  },
  {
    id: 'customer-sample-kondapur',
    name: 'Kondapur Parking',
    address: 'Kondapur, Hyderabad',
    hourlyRate: 30,
    dailyRate: 220,
    parkingType: 'Open parking',
    area: 'Kondapur',
    city: 'Hyderabad',
    amenities: ['Open-air bays', 'Lighting', 'Marked spaces'],
    imageUrl:
      'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Illustrative photograph of a vehicle in a parking area',
  },
]
