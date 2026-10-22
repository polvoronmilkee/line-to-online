import { useRef } from 'react'
import { ChevronIcon } from './Icons.jsx'

const tileColors = [
  { bg: 'bg-lto-navy', text: 'text-white' },
  { bg: 'bg-lto-primary', text: 'text-lto-on-primary' },
]

// Horizontal row of category tiles with arrow tabs on both edges.
export default function CategoryScroller({ categories, onSelect }) {
  const trackRef = useRef(null)

  function scroll(direction) {
    const track = trackRef.current
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <div className="flex items-center gap-2">
      <ArrowTab direction="left" onClick={() => scroll(-1)} />

      <div ref={trackRef} className="scrollbar-none flex flex-1 snap-x gap-3 overflow-x-auto py-2 lg:gap-4">
        {categories.map((category, index) => (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(category)}
            className={`flex h-20 w-28 shrink-0 snap-start items-center justify-center rounded-2xl px-2 text-center font-display text-lg lg:h-24 lg:w-40 lg:text-2xl leading-[0.9] tracking-wider uppercase shadow-md ${tileColors[index % tileColors.length].text} ${tileColors[index % tileColors.length].bg}`}
          >
            {category.label}
          </button>
        ))}
      </div>

      <ArrowTab direction="right" onClick={() => scroll(1)} />
    </div>
  )
}

function ArrowTab({ direction, onClick }) {
  const edge = direction === 'left' ? 'rounded-r-xl -ml-4 sm:-ml-6 lg:ml-0' : 'rounded-l-xl -mr-4 sm:-mr-6 lg:mr-0'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === 'left' ? 'Previous categories' : 'Next categories'}
      className={`flex h-20 w-7 shrink-0 items-center justify-center bg-lto-primary text-lto-on-primary shadow-md hover:brightness-95 lg:h-24 lg:w-10 lg:rounded-xl ${edge}`}
    >
      <ChevronIcon direction={direction} className="h-5 w-5" />
    </button>
  )
}
