import { useRef, useState } from 'react'
import { ChevronIcon } from './Icons.jsx'
import StallCover from './StallCover.jsx'

// Swipeable banners for recommended stalls. Phones show one slide with the
// next one peeking in; tablets and up show two. Arrows and dots work at every
// size, and the arrow at either end hides when there's nowhere to go.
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

  // Arrows move from the leftmost visible slide, not the active dot: with two
  // slides showing, the last dot lights up while the view starts one earlier.
  function step(by) {
    goTo(Math.round(trackRef.current.scrollLeft / slideStep()) + by)
  }

  const several = shops.length > 1

  return (
    <div>
      <div className="relative">
        {/* The track bleeds to the screen edges on phones and tablets, with
            matching padding so the first slide still lines up with the page. */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="scrollbar-none -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:gap-4 lg:px-0"
        >
          {shops.map((shop) => (
            <button
              key={shop.id}
              type="button"
              onClick={() => onSelect(shop)}
              className={`shrink-0 snap-start text-left ${
                several ? 'w-[88%] sm:w-[calc(50%-0.375rem)] lg:w-[calc(50%-0.5rem)]' : 'w-full sm:w-[calc(50%-0.375rem)] lg:w-[calc(50%-0.5rem)]'
              }`}
            >
              <StallCover stall={shop} className="aspect-[2/1] rounded-xl" />
            </button>
          ))}
        </div>

        {several && (
          <>
            <ArrowButton direction="left" hidden={active === 0} onClick={() => step(-1)} />
            <ArrowButton direction="right" hidden={active === shops.length - 1} onClick={() => step(1)} />
          </>
        )}
      </div>

      {several && (
        <div className="mt-3 flex justify-center gap-1.5">
          {shops.map((shop, index) => (
            <button
              key={shop.id}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Show slide ${index + 1}`}
              aria-current={index === active}
              className={`h-1.5 rounded-full transition-all lg:h-2 ${index === active ? 'w-4 bg-lto-navy lg:w-5' : 'w-1.5 bg-white/80 lg:w-2'}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Sits over the slide edge on phones and just outside the track on desktop.
function ArrowButton({ direction, hidden, onClick }) {
  const side = direction === 'left' ? 'left-1 lg:-left-5' : 'right-1 lg:-right-5'
  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={hidden ? -1 : 0}
      aria-hidden={hidden}
      aria-label={direction === 'left' ? 'Previous slide' : 'Next slide'}
      className={`absolute top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-lto-surface/90 text-lto-primary-ink shadow-md transition-opacity hover:bg-lto-primary-soft lg:h-10 lg:w-10 lg:bg-lto-surface ${side} ${
        hidden ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <ChevronIcon direction={direction} className="h-5 w-5" />
    </button>
  )
}
