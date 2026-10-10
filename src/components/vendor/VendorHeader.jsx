import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router'

// Orange title band used across the vendor pages.
export default function VendorHeader({ title, backTo, backLabel }) {
  return (
    <header className="bg-lto-orange px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6 md:px-10">
      <div className="mx-auto max-w-5xl">
        <Link to={backTo} className="-ml-1 inline-flex items-center gap-1 text-sm text-white">
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          {backLabel}
        </Link>
        <h1 className="mt-4 font-display text-4xl leading-tight text-white">{title}</h1>
      </div>
    </header>
  )
}
