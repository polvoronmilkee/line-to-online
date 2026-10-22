import { UtensilsIcon } from './Icons.jsx'

// Menu item photo, or a placeholder tile until items have photos.
export default function ItemThumb({ item, className = '' }) {
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-lto-primary-soft text-lto-primary-ink/50 ${className}`}>
      {item.imageUrl ? (
        <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <UtensilsIcon className="h-1/2 w-1/2" />
      )}
    </span>
  )
}
