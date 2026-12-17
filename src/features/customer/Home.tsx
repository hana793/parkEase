import { useRef, useState, type FormEvent } from 'react'
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  CarFront,
  ChevronDown,
  ClipboardList,
  IndianRupee,
  MapPin,
  Search,
} from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import ParkingCard from '../../components/customer/ParkingCard'
import {
  customerHomeParkingSamples,
  customerHomePopularDestinations,
} from '../../data/customerHomeMockData'
import { getCurrentTimeInIndia, getTodayInIndia } from '../../utils/customerBookingDateTime'
import { validateCustomerParkingSearch } from './parkingSearchUtils'

const fieldClassName =
  'mt-1.5 min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0F172A] shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100'

const popularQuestions = [
  {
    question: 'Are the parking locations and prices shown here live?',
    answer:
      'No. The locations, property details, photographs, and prices on this homepage are development samples. Live parking search has not been connected.',
  },
  {
    question: 'Does submitting a search reserve a parking space?',
    answer:
      'No. Search currently prepares your selected location and times for the planned results page. It does not create a booking or hold a space.',
  },
  {
    question: 'Can I pay for or cancel a booking here?',
    answer:
      'Payment and booking management are not connected in this frontend phase. No payment is taken and no reservation is created from this page.',
  },
  {
    question: 'How can I contact ParkEase?',
    answer:
      'Customer support details have not been configured yet. Contact options will be added when the relevant product information is available.',
  },
]

function Home() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const locationInputRef = useRef<HTMLInputElement>(null)
  const [location, setLocation] = useState(() => searchParams.get('location') ?? '')
  const [arrivalDate, setArrivalDate] = useState(() => searchParams.get('arrivalDate') ?? '')
  const [arrivalTime, setArrivalTime] = useState(() => searchParams.get('arrivalTime') ?? '')
  const [departureDate, setDepartureDate] = useState(() => searchParams.get('departureDate') ?? '')
  const [departureTime, setDepartureTime] = useState(() => searchParams.get('departureTime') ?? '')
  const [validationMessage, setValidationMessage] = useState('')

  const today = getTodayInIndia()
  const earliestArrivalTime = arrivalDate === today ? getCurrentTimeInIndia() : undefined
  const earliestDepartureTime = arrivalDate === departureDate ? arrivalTime : undefined

  function selectDestination(destination: string) {
    setLocation(destination)
    setValidationMessage('')
    locationInputRef.current?.focus()
    document.getElementById('parking-search')?.scrollIntoView({ behavior: 'smooth' })
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!location.trim() || !arrivalDate || !arrivalTime || !departureDate || !departureTime) {
      setValidationMessage('Enter a destination and complete all arrival and departure date and time fields.')
      return
    }

    const validation = validateCustomerParkingSearch({
      arrivalDate,
      arrivalTime,
      departureDate,
      departureTime,
      destination: location.trim(),
    })

    if (validation) {
      setValidationMessage(validation)
      return
    }

    const query = new URLSearchParams({
      location: location.trim(),
      arrivalDate,
      arrivalTime,
      departureDate,
      departureTime,
    })

    navigate(`/customer/find-parking?${query.toString()}`)
  }

  return (
    <div className="space-y-14 pb-4 sm:space-y-20 lg:space-y-24">
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-50 via-white to-sky-100 px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl"
        />
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-700">
              <MapPin aria-hidden="true" size={14} />
              A simpler way to plan parking
            </p>
            <h1 className="mt-5 max-w-xl text-4xl font-bold leading-tight tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl">
              Find. Reserve. <span className="text-[#2563EB]">Park.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#64748B] sm:text-lg sm:leading-8">
              Discover convenient parking locations, compare prices and reserve your parking space before you arrive.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                href="#parking-search"
              >
                <Search aria-hidden="true" size={18} />
                Find Parking
              </a>
              <a
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-[#0F172A] transition hover:border-blue-200 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                href="#popular-destinations"
              >
                Explore Locations
                <ArrowDown aria-hidden="true" size={17} />
              </a>
            </div>
          </div>

          <div
            aria-label="Illustration of a car finding a parking location"
            className="relative mx-auto min-h-64 w-full max-w-lg overflow-hidden rounded-[1.75rem] border border-blue-100 bg-white/75 p-5 shadow-xl shadow-blue-900/5 sm:min-h-80 sm:p-7"
            role="img"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(148,163,184,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:34px_34px]"
            />
            <svg
              aria-hidden="true"
              className="absolute inset-0 h-full w-full"
              fill="none"
              preserveAspectRatio="none"
              viewBox="0 0 480 320"
            >
              <path
                d="M47 246C107 246 90 101 178 101C255 101 222 224 304 224C362 224 353 77 433 77"
                stroke="#93C5FD"
                strokeDasharray="9 10"
                strokeLinecap="round"
                strokeWidth="5"
              />
            </svg>
            <div className="absolute left-[12%] top-[20%] flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-lg shadow-blue-900/10 sm:h-14 sm:w-14">
              <MapPin aria-hidden="true" size={25} />
            </div>
            <div className="absolute right-[12%] top-[15%] flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2563EB] text-white shadow-lg shadow-blue-900/20 sm:h-14 sm:w-14">
              <span aria-hidden="true" className="text-xl font-bold">P</span>
            </div>
            <div className="absolute bottom-[18%] left-[8%] flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-xl shadow-slate-900/10 sm:left-[28%]">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <CarFront aria-hidden="true" size={25} />
              </span>
              <span>
                <span className="block text-sm font-semibold text-[#0F172A]">Your next stop</span>
                <span className="mt-0.5 block text-xs text-[#64748B]">A spot, planned ahead</span>
              </span>
            </div>
            <div className="absolute bottom-[13%] right-[8%] h-3 w-3 rounded-full border-4 border-blue-100 bg-blue-500" />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="parking-search-title"
        className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-900/5 sm:p-7 lg:p-8"
        id="parking-search"
      >
        <div className="mb-5">
          <p className="text-sm font-semibold text-blue-700">Plan your visit</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A]" id="parking-search-title">
            Find parking for your trip
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#64748B]">
            Add your destination and parking times to prepare a search.
          </p>
        </div>
        <form className="space-y-4" noValidate onSubmit={handleSearchSubmit}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.35fr_repeat(4,minmax(0,1fr))]">
            <label className="block min-w-0 text-sm font-medium text-slate-700 sm:col-span-2 lg:col-span-1">
              Destination
              <span className="relative mt-1.5 block">
                <MapPin
                  aria-hidden="true"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
                <input
                  autoComplete="street-address"
                  className={`${fieldClassName} mt-0 pl-10`}
                  id="parking-location"
                  onChange={(event) => {
                    setLocation(event.target.value)
                    setValidationMessage('')
                  }}
                  placeholder="City, area or landmark"
                  ref={locationInputRef}
                  required
                  type="text"
                  value={location}
                />
              </span>
            </label>
            <label className="block min-w-0 text-sm font-medium text-slate-700" htmlFor="arrival-date">
              Arrival date
              <input
                className={fieldClassName}
                id="arrival-date"
                min={today}
                onChange={(event) => {
                  setArrivalDate(event.target.value)
                  if (departureDate && event.target.value > departureDate) {
                    setDepartureDate(event.target.value)
                  }
                  setValidationMessage('')
                }}
                required
                type="date"
                value={arrivalDate}
              />
            </label>
            <label className="block min-w-0 text-sm font-medium text-slate-700" htmlFor="arrival-time">
              Arrival time
              <input
                className={fieldClassName}
                id="arrival-time"
                min={earliestArrivalTime}
                onChange={(event) => {
                  setArrivalTime(event.target.value)
                  setValidationMessage('')
                }}
                required
                type="time"
                value={arrivalTime}
              />
            </label>
            <label className="block min-w-0 text-sm font-medium text-slate-700" htmlFor="departure-date">
              Departure date
              <input
                className={fieldClassName}
                id="departure-date"
                min={arrivalDate || today}
                onChange={(event) => {
                  setDepartureDate(event.target.value)
                  setValidationMessage('')
                }}
                required
                type="date"
                value={departureDate}
              />
            </label>
            <label className="block min-w-0 text-sm font-medium text-slate-700" htmlFor="departure-time">
              Departure time
              <input
                className={fieldClassName}
                id="departure-time"
                min={earliestDepartureTime}
                onChange={(event) => {
                  setDepartureTime(event.target.value)
                  setValidationMessage('')
                }}
                required
                type="time"
                value={departureTime}
              />
            </label>
          </div>
          {validationMessage && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
              {validationMessage}
            </p>
          )}
          <button
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:w-auto"
            type="submit"
          >
            <Search aria-hidden="true" size={18} />
            Find Parking
          </button>
        </form>
      </section>

      <section aria-labelledby="popular-destinations-title" id="popular-destinations">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-blue-700">Explore Hyderabad</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl" id="popular-destinations-title">
              Popular destinations
            </h2>
            <p className="mt-2 text-sm text-[#64748B]">Choose an area to start a sample search.</p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
            Development sample
          </span>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {customerHomePopularDestinations.map((destination, index) => (
            <button
              className="group flex min-h-32 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              key={destination.name}
              onClick={() => selectDestination(destination.name)}
              type="button"
            >
              <span
                aria-hidden="true"
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
                  index % 2 === 0 ? 'bg-blue-50 text-blue-700' : 'bg-sky-50 text-sky-700'
                }`}
              >
                <MapPin size={24} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-[#0F172A]">{destination.name}</span>
                <span className="mt-1 block text-sm text-[#64748B]">{destination.description}</span>
                <span className="mt-2 block text-xs font-medium text-blue-700 group-hover:text-blue-800">
                  Use this area
                </span>
              </span>
              <ArrowRight
                aria-hidden="true"
                className="shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
                size={17}
              />
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="nearby-parking-title">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-blue-700">A preview, not live inventory</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl" id="nearby-parking-title">
              Nearby parking
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-[#64748B]">
            Sample property names, photographs, parking types, and prices are for development demonstration only. No live availability or verified businesses are shown.
          </p>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {customerHomeParkingSamples.map((parking) => (
            <ParkingCard key={parking.id} parking={parking} sampleLabel="Development sample" />
          ))}
        </div>
      </section>

      <section aria-labelledby="how-it-works-title">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-blue-700">A straightforward journey</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl" id="how-it-works-title">
            How ParkEase works
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#64748B]">
            A simple way to think about planning a parking visit.
          </p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            {
              title: 'Search Parking',
              description: 'Enter where you are going and when you need to park.',
              icon: Search,
              step: '01',
            },
            {
              title: 'Reserve Your Space',
              description: 'Review parking details and make a reservation when booking is available.',
              icon: CalendarDays,
              step: '02',
            },
            {
              title: 'Park with Confidence',
              description: 'Use your booking details to plan your arrival.',
              icon: CarFront,
              step: '03',
            },
          ].map(({ title, description, icon: Icon, step }) => (
            <article
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              key={step}
            >
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <Icon aria-hidden="true" size={23} />
                </span>
                <span className="text-sm font-bold tracking-widest text-slate-300">{step}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-[#0F172A]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#64748B]">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="customer-benefits-title">
        <div className="rounded-3xl bg-[#0F172A] px-5 py-8 text-white sm:px-8 sm:py-10 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-300">Designed around your trip</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl" id="customer-benefits-title">
              Make parking part of the plan
            </h2>
          </div>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Convenient discovery',
                description: 'Explore parking options around your destination.',
                icon: MapPin,
              },
              {
                title: 'Plan ahead',
                description: 'Keep your intended arrival and departure times together.',
                icon: CalendarDays,
              },
              {
                title: 'Clear pricing',
                description: 'Review the displayed rates before making a decision.',
                icon: IndianRupee,
              },
              {
                title: 'Booking management',
                description: 'Keep booking details together when this feature is available.',
                icon: ClipboardList,
              },
            ].map(({ title, description, icon: Icon }) => (
              <article className="rounded-2xl border border-white/10 bg-white/5 p-4" key={title}>
                <Icon aria-hidden="true" className="text-blue-300" size={22} />
                <h3 className="mt-4 text-sm font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-5 text-slate-300">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="list-parking-title"
        className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-blue-100 bg-blue-50 px-5 py-8 sm:flex-row sm:items-center sm:px-8 sm:py-10"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-700">For parking property owners</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]" id="list-parking-title">
            Have parking to share?
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#64748B]">
            Visit the existing Owner Portal to manage your property listing.
          </p>
        </div>
        <Link
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          to="/owner/dashboard"
        >
          List your parking
          <ArrowRight aria-hidden="true" size={17} />
        </Link>
      </section>

      <section aria-labelledby="faq-title" className="mx-auto w-full max-w-3xl">
        <div className="text-center">
          <p className="text-sm font-semibold text-blue-700">Helpful information</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl" id="faq-title">
            Frequently asked questions
          </h2>
        </div>
        <div className="mt-7 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5 sm:px-6">
          {popularQuestions.map(({ question, answer }) => (
            <details className="group py-4" key={question}>
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-[#0F172A] marker:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown
                  aria-hidden="true"
                  className="shrink-0 text-slate-400 transition-transform group-open:rotate-180"
                  size={18}
                />
              </summary>
              <p className="max-w-2xl pb-1 pr-8 pt-2 text-sm leading-6 text-[#64748B]">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </section>

    </div>
  )
}

export default Home
