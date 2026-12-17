import { CarFront } from 'lucide-react'
import { Link } from 'react-router-dom'

const placeholderLinks = [
  'About Us',
  'Contact Us',
  'Privacy Policy',
  'Terms and Conditions',
]

function CustomerFooter() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.4fr]">
          <div>
            <Link
              className="inline-flex items-center gap-2 rounded-lg text-lg font-bold tracking-tight text-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
              to="/customer"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                <CarFront aria-hidden="true" size={21} />
              </span>
              ParkEase
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-slate-500">
              Find. Reserve. Park.
            </p>
          </div>

          <nav aria-label="Customer footer navigation">
            <h2 className="text-sm font-semibold text-[#0F172A]">Explore</h2>
            <ul className="mt-3 space-y-2">
              <li>
                <Link
                  className="text-sm text-slate-500 transition hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  to="/customer/find-parking"
                >
                  Find Parking
                </Link>
              </li>
              <li>
                <Link
                  className="text-sm text-slate-500 transition hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  to="/customer/my-bookings"
                >
                  My Bookings
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">Information</h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
              {placeholderLinks.map((label) => (
                <li className="text-sm text-slate-500" key={label}>
                  <span>{label}</span>
                  <span className="sr-only"> — coming soon</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-5 text-xs text-slate-500">
          © {new Date().getFullYear()} ParkEase. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

export default CustomerFooter
