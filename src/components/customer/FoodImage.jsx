import { UtensilsIcon } from './Icons.jsx'

// Dish photo, or a utensils placeholder when the vendor hasn't added one.
// Sizing and shape (card rectangle vs plate circle) come from className;
// iconClassName scales the utensils glyph per usage.
export default function FoodImage({ src, className = '', iconClassName = 'h-8 w-8 lg:h-10 lg:w-10' }) {
  return (
    <span
      className={`flex items-center justify-center overflow-hidden bg-lto-peach text-lto-orange/50 ${className}`}
    >
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : <UtensilsIcon className={iconClassName} />}
    </span>
  )
}
