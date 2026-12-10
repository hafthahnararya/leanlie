// Small building blocks so the Tailwind classes for buttons, cards and inputs live in one place.

import { Link } from 'react-router-dom'
import { twMerge } from 'tailwind-merge'
import Icon from './Icon'

// Joins class names and lets later Tailwind classes win (so `className` can override a default).
export const cx = (...classes) => twMerge(classes.filter(Boolean).join(' '))

const BUTTON_VARIANTS = {
  primary: 'bg-pine-700 text-white hover:bg-pine-900',
  ghost: 'border-[1.5px] border-pine-700 text-pine-700 hover:bg-mint',
  pink: 'bg-blush-500 text-pine-900 hover:bg-blush-300',
  white: 'bg-white text-pine-700 hover:bg-mint',
  danger: 'bg-blush-700 text-white hover:bg-berry',
  dangerOutline: 'border-[1.5px] border-berry text-berry hover:bg-blush-100',
}

const BUTTON_SIZES = {
  md: 'rounded-xl px-4 py-2.5',
  sm: 'rounded-[10px] px-3 py-1.5 text-[13px]',
}

export function Button({ variant = 'primary', size = 'md', to, className, ...props }) {
  const classes = cx(
    'inline-flex items-center justify-center gap-2 font-extrabold transition-colors',
    'disabled:cursor-not-allowed disabled:border-transparent disabled:bg-pine-200 disabled:text-[#7c9884]',
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
    className,
  )
  if (to) return <Link to={to} className={classes} {...props} />
  return <button type="button" className={classes} {...props} />
}

export function IconButton({ icon, size = 16, danger, className, ...props }) {
  return (
    <button
      type="button"
      className={cx(
        'inline-grid min-h-9 min-w-9 place-items-center rounded-[10px] p-1.5 text-muted transition-colors',
        danger ? 'hover:bg-[#fbe0e6] hover:text-berry' : 'hover:bg-mint hover:text-pine-700',
        className,
      )}
      {...props}
    >
      <Icon name={icon} size={size} />
    </button>
  )
}

export function Card({ as: Tag = 'section', className, ...props }) {
  return <Tag className={cx('min-w-0 rounded-2xl border border-line bg-white px-5 py-[18px]', className)} {...props} />
}

export function CardTitle({ title, subtitle, className }) {
  return (
    <h2 className={cx('mb-3 text-[17px] font-extrabold', className)}>
      {title}
      {subtitle && <small className="mt-0.5 block text-sm font-semibold text-muted">{subtitle}</small>}
    </h2>
  )
}

export function Chip({ pressed, small, className, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full border-[1.5px] font-bold transition-colors',
        small ? 'px-2.5 py-0.5 text-[13px] font-semibold' : 'px-3 py-1.5 text-[13px]',
        pressed
          ? 'border-pine-700 bg-pine-700 text-white'
          : 'border-line bg-white text-pine-700 hover:border-pine-500 hover:bg-mint',
        className,
      )}
      {...props}
    />
  )
}

export function Tag({ tone = 'pink', className, children }) {
  return (
    <span
      className={cx(
        'inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-extrabold tabular-nums',
        tone === 'green' ? 'bg-mint text-pine-700' : 'bg-blush-100 text-blush-700',
        className,
      )}
    >
      {children}
    </span>
  )
}

export const inputClass =
  'w-full min-w-0 rounded-xl border-[1.5px] border-line bg-white px-3 py-2 font-semibold text-ink outline-none transition focus:border-pine-500 focus:ring-[3px] focus:ring-pine-200 disabled:bg-paper disabled:text-muted'

export const selectClass = cx(inputClass, 'pr-9')

export function Field({ label, htmlFor, className, children }) {
  return (
    <div className={cx('grid gap-1', className)}>
      <label htmlFor={htmlFor} className="text-[13px] font-extrabold text-muted">
        {label}
      </label>
      {children}
    </div>
  )
}

const BAR_TONES = {
  green: 'bg-pine-500',
  teal: 'bg-teal',
  amber: 'bg-amber',
  pink: 'bg-blush-500',
}

export function ProgressBar({ value, tone = 'green', className }) {
  return (
    <div className={cx('h-2 overflow-hidden rounded-full bg-track', className)}>
      <i className={cx('block h-full rounded-full transition-[width]', BAR_TONES[tone])} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export function SearchBox({ dashed, large, className, ...props }) {
  return (
    <label
      className={cx(
        'flex min-w-0 items-center gap-2.5 rounded-xl border-[1.5px] px-3.5 text-muted transition focus-within:border-pine-500 focus-within:ring-[3px] focus-within:ring-pine-200',
        dashed
          ? 'min-h-12 border-dashed border-pine-300 bg-paper focus-within:border-solid focus-within:bg-white'
          : 'border-line bg-white',
        large ? 'min-h-12' : 'min-h-11',
        className,
      )}
    >
      <Icon name="search" size={18} />
      <input className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-muted/80" {...props} />
    </label>
  )
}

export function StepNumber({ children }) {
  return (
    <i className="inline-grid h-[22px] w-[22px] flex-none place-items-center rounded-full bg-pine-700 text-xs font-extrabold not-italic text-white">
      {children}
    </i>
  )
}
