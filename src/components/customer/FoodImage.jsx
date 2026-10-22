import { UtensilsIcon } from './Icons.jsx'

// Dish photo, or a utensils placeholder when the vendor hasn't added one.
// Sizing and shape (card rectangle vs plate circle) come from className;
// iconClassName scales the utensils glyph per usage. The photo fills the box
// absolutely, so a tall or wide photo never changes the box size.
export default function FoodImage({ src, className = '', iconClassName = 'h-8 w-8 lg:h-10 lg:w-10' }) {
  return (
    <span
      className={`relative flex items-center justify-center overflow-hidden bg-lto-primary-soft text-lto-primary-ink/50 ${className}`}
    >
      {src ? <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <UtensilsIcon className={iconClassName} />}
    </span>
  )
}
