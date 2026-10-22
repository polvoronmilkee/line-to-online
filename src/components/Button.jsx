import { Link } from 'react-router'

const base =
  'flex w-full items-center justify-center rounded-xl px-6 py-3.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lto-primary-line disabled:opacity-60 sm:text-base'

const variants = {
  primary: 'bg-lto-primary text-lto-on-primary shadow-sm hover:brightness-95 active:brightness-90',
  outline:
    'border-[1.5px] border-lto-primary-line bg-transparent text-lto-primary-ink hover:bg-lto-primary-soft active:bg-lto-primary-soft',
}

// Renders a <Link> when `to` is given, otherwise a <button>.
export default function Button({ to, variant = 'primary', className = '', ...props }) {
  const classes = `${base} ${variants[variant]} ${className}`
  if (to) return <Link to={to} className={classes} {...props} />
  return <button type="button" className={classes} {...props} />
}
