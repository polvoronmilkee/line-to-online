import { useRef, useState } from 'react'
import { ChevronIcon } from './Icons.jsx'
import StallCover from './StallCover.jsx'

// Swipeable banners for recommended stalls. On phones neighbouring slides
// peek in from the sides; on desktop two show at once, with arrow buttons.
// The dots follow the current slide.
export default function RecommendedCarousel({ shops, onSelect }) {
  const trackRef = useRef(null)
  const [active, setActive] = useState(0)

  // Distance between the starts of two neighbouring slides.
  function slideStep() {
    const [first, second] = trackRef.current.children
    return second ? second.offsetLeft - first.offsetLeft : 1
  }

  function handleScroll() {
    const track = trackRef.current
    const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 1
    setActive(atEnd ? shops.length - 1 : Math.round(track.scrollLeft / slideStep()))
  }

  function goTo(index) {
    const clamped = Math.min(Math.max(index, 0), shops.length - 1)
    trackRef.current.scrollTo({ left: clamped * slideStep(), behavior: 'smooth' })
  }

  return (
    <div>
      <div className="relative">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-8 sm:-mx-6 lg:mx-0 lg:gap-4 lg:px-0"
        >
          {shops.map((shop) => (
            <button
              key={shop.id}
              type="button"
              onClick={() => onSelect(shop)}
              className="w-full shrink-0 snap-center text-left lg:w-[calc(50%-0.5rem)] lg:snap-start"
            >
              <StallCover stall={shop} className="aspect-[2/1] rounded-xl" />
            </button>
          ))}
        </div>

        <ArrowButton direction="left" onClick={() => goTo(active - 1)} />
        <ArrowButton direction="right" onClick={() => goTo(active + 1)} />
      </div>

      <div className="mt-3 flex justify-center gap-1.5">
        {shops.map((shop, index) => (
          <button
            key={shop.id}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Show slide ${index + 1}`}
            className={`h-1.5 w-1.5 rounded-full lg:h-2 lg:w-2 ${index === active ? 'bg-lto-navy' : 'bg-white/80'}`}
          />
        ))}
      </div>
    </div>
  )
}

// Desktop-only, since phones swipe.
function ArrowButton({ direction, onClick }) {
  const side = direction === 'left' ? '-left-5' : '-right-5'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === 'left' ? 'Previous slide' : 'Next slide'}
      className={`absolute top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-lto-surface text-lto-primary-ink shadow-md hover:bg-lto-primary-soft lg:flex ${side}`}
    >
      <ChevronIcon direction={direction} className="h-5 w-5" />
    </button>
  )
}
