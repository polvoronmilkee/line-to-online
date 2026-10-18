import { UtensilsIcon } from './Icons.jsx'

export const DEFAULT_STALL_COLOR = '#FF8F4A'

// Dark or white text, whichever reads better on the given hex color.
function textOn(hex) {
  const n = Number.parseInt(hex.slice(1, 7), 16)
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return lum > 0.62 ? '#2B1405' : '#FFFFFF'
}

export function StallLogo({ stall, className = '' }) {
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white/90 text-neutral-400 shadow-sm ${className}`}>
      {stall.logoUrl ? <img src={stall.logoUrl} alt="" className="h-full w-full object-cover" /> : <UtensilsIcon className="h-1/2 w-1/2" />}
    </span>
  )
}

// The stall's banner photo over its theme color, with its logo and name. Used
// on the stall page and home carousel, and as the vendor's live preview.
export default function StallCover({ stall, className = '' }) {
  const color = stall.color || DEFAULT_STALL_COLOR
  return (
    <div className={`relative flex items-center gap-3 overflow-hidden px-[6%] shadow-md sm:gap-4 ${className}`} style={{ backgroundColor: color }}>
      {stall.bannerUrl && (
        <>
          <img src={stall.bannerUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
          {/* The theme color fades over the photo, so it still shows and the name stays readable. */}
          <span
            className="absolute inset-0"
            style={{ background: `linear-gradient(90deg, ${color} 0%, color-mix(in srgb, ${color} 75%, transparent) 40%, transparent 100%)` }}
          />
        </>
      )}
      <StallLogo stall={stall} className="relative h-16 w-16 sm:h-20 sm:w-20 lg:h-24 lg:w-24" />
      <span
        className="relative min-w-0 font-display text-3xl leading-[0.9] tracking-wider break-words uppercase sm:text-5xl lg:text-6xl"
        style={{ color: textOn(color) }}
      >
        {stall.name || 'Stall Name'}
      </span>
    </div>
  )
}
