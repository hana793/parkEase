import { MapPin, Search } from 'lucide-react'
import type { FormEvent } from 'react'

interface SearchBarProps {
  query: string
  onQueryChange: (query: string) => void
  onSearch: () => void
}

function SearchBar({ query, onQueryChange, onSearch }: SearchBarProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch()
  }

  return (
    <form
      className="flex w-full flex-col gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-sm sm:flex-row"
      onSubmit={handleSubmit}
      role="search"
    >
      <label className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-xl px-3 focus-within:ring-2 focus-within:ring-blue-600">
        <MapPin aria-hidden="true" className="shrink-0 text-slate-400" size={19} />
        <span className="sr-only">Location or parking area</span>
        <input
          autoComplete="street-address"
          className="min-w-0 flex-1 border-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Enter a location or parking area"
          type="search"
          value={query}
        />
      </label>
      <button
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        type="submit"
      >
        <Search aria-hidden="true" size={17} />
        Search parking
      </button>
    </form>
  )
}

export default SearchBar
