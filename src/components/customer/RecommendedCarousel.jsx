import { useRef, useState } from 'react'
import { ChevronIcon } from './Icons.jsx'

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
              className="relative flex aspect-[2/1] w-full shrink-0 snap-center items-center overflow-hidden rounded-xl bg-gradient-to-br from-neutral-800 to-neutral-950 text-left shadow-md lg:w-[calc(50%-0.5rem)] lg:snap-start"
            >
              {shop.bannerUrl ? (
                <>
                  <img src={shop.bannerUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  <span className="absolute inset-0 bg-black/40" />
                </>
              ) : (
                <span className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-lto-orange/40 to-transparent" />
              )}
              <span className="relative pl-[8%] font-display text-5xl leading-[0.85] tracking-wider text-white sm:text-6xl">
                {shop.name.split(' ').map((word, index) => (
                  <span key={index} className="block">
                    {word}
                  </span>
                ))}
              </span>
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
      className={`absolute top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-lto-orange shadow-md hover:bg-lto-peach lg:flex ${side}`}
    >
      <ChevronIcon direction={direction} className="h-5 w-5" />
    </button>
  )
}
