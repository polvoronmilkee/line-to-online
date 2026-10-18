import { stockStatus } from '../../services/customerService.js'

// "Stock: 12", "Only 3 left!", "Sold out" or "Not available right now".
export default function StockLabel({ item, className = '' }) {
  const status = stockStatus(item)
  const text = {
    'in-stock': `Stock: ${item.stock}`,
    low: `Only ${item.stock} left!`,
    'sold-out': 'Sold out',
    unavailable: 'Not available right now',
  }[status]
  const color = status === 'in-stock' ? 'text-neutral-500' : status === 'low' ? 'font-semibold text-lto-red-warning' : 'font-semibold text-red-700'

  return <span className={`${color} ${className}`}>{text}</span>
}
