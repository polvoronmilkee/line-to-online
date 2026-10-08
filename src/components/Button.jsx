import { Link } from 'react-router'

const base =
  'flex w-full items-center justify-center rounded-xl px-6 py-3.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lto-orange disabled:opacity-60 sm:text-base'

const variants = {
  primary: 'bg-lto-orange text-white shadow-sm hover:brightness-95 active:brightness-90',
  outline:
    'border-[1.5px] border-lto-orange bg-transparent text-lto-orange hover:bg-lto-peach active:bg-lto-peach',
}

// Renders a <Link> when `to` is given, otherwise a <button>.
export default function Button({ to, variant = 'primary', className = '', ...props }) {
  const classes = `${base} ${variants[variant]} ${className}`
  if (to) return <Link to={to} className={classes} {...props} />
  return <button type="button" className={classes} {...props} />
}
