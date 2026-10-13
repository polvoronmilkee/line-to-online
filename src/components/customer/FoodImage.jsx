import { UtensilsIcon } from './Icons.jsx'

// Dish photo slot until real photos come from Supabase storage.
// Sizing and shape (card rectangle vs plate circle) come from className;
// iconClassName scales the utensils glyph per usage.
export default function FoodImage({ className = '', iconClassName = 'h-8 w-8 lg:h-10 lg:w-10' }) {
  return (
    <span
      className={`flex items-center justify-center bg-lto-peach text-lto-orange/50 ${className}`}
    >
      <UtensilsIcon className={iconClassName} />
    </span>
  )
}
