// Inline SVG icons for the customer pages. All take a `className` for sizing.

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export function PinIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M12 2a7.5 7.5 0 0 0-7.5 7.5c0 5.4 6.4 11.7 6.9 12.2a.85.85 0 0 0 1.2 0c.5-.5 6.9-6.8 6.9-12.2A7.5 7.5 0 0 0 12 2Zm0 10.5a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z"
      />
    </svg>
  )
}

export function BellIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="currentColor" d="M12 2a1.5 1.5 0 0 0-1.5 1.5v.7A6.5 6.5 0 0 0 5.5 10.5v4.2L3.6 17a.9.9 0 0 0 .7 1.5h15.4a.9.9 0 0 0 .7-1.5l-1.9-2.3v-4.2a6.5 6.5 0 0 0-5-6.3v-.7A1.5 1.5 0 0 0 12 2Zm-2.5 17.5a2.5 2.5 0 0 0 5 0h-5Z" />
    </svg>
  )
}

export function MenuIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke} strokeWidth={1.8}>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  )
}

export function StarIcon({ className, filled = false }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke} strokeWidth={1.6} fill={filled ? 'currentColor' : 'none'}>
      <path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9L12 2.8Z" />
    </svg>
  )
}

export function SearchIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke} strokeWidth={3}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21" />
    </svg>
  )
}

export function HomeIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="currentColor" d="M12 2.5 1.5 11.6a.8.8 0 0 0 1 1.2l1.5-1.3V21a1 1 0 0 0 1 1h4.5v-6.5h5V22H19a1 1 0 0 0 1-1v-9.5l1.5 1.3a.8.8 0 0 0 1-1.2L12 2.5Z" />
    </svg>
  )
}

export function CartIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="currentColor" d="M1.5 3.2c0-.5.4-.9.9-.9h2.2c.4 0 .8.3.9.7l.5 2h15.6c.6 0 1 .6.9 1.1l-1.7 7.2c-.1.4-.5.7-.9.7H8l.4 1.6h11a.9.9 0 0 1 0 1.8H7.7c-.4 0-.8-.3-.9-.7L3.9 4.1H2.4a.9.9 0 0 1-.9-.9ZM9 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm9 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
    </svg>
  )
}

export function UserIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="7" r="5" fill="currentColor" />
      <path fill="currentColor" d="M2.5 21.5c0-4.7 4.3-8 9.5-8s9.5 3.3 9.5 8a.5.5 0 0 1-.5.5H3a.5.5 0 0 1-.5-.5Z" />
    </svg>
  )
}

export function ChevronIcon({ className, direction = 'right' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke} strokeWidth={2.6}>
      <path d={direction === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </svg>
  )
}

export function UtensilsIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke} strokeWidth={1.6}>
      <path d="M6 2v8a2 2 0 0 0 2 2v10M10 2v8a2 2 0 0 1-2 2M8 2v6M17 22V2c-2.2 1.2-3 3.6-3 6.5V14h3" />
    </svg>
  )
}

export function InfoIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path fill="#fff" d="M11 10.5h2v7h-2v-7Zm0-3.5h2v2h-2V7Z" />
    </svg>
  )
}

export function WarningIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" d="M12 3.5 2.5 20h19L12 3.5Z" />
      <path fill="#fff" d="M11 9.5h2v5h-2v-5Zm0 6.5h2v2h-2v-2Z" />
    </svg>
  )
}
