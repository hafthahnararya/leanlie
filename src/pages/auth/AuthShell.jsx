import { useState } from 'react'
import Icon from '../../components/Icon'
import Mascot from '../../components/Mascot'
import Toaster from '../../components/Toaster'
import { Field, cx, inputClass } from '../../components/ui'
import useRouteToast from '../../hooks/useRouteToast'
// Full-screen food photo behind the card, with a green tint so the white card and logo stand out.
function FoodBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <img src="/food/auth-bg.webp" alt="" className="h-full w-full object-cover" />
      <div className="absolute inset-0 bg-pine-900/40" />
      {/* Darker toward the edges. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(21,67,44,0.55)_100%)]" />
    </div>
  )
}

// Shared frame for Sign in and Sign up: logo and a centered card over the food photo.
export default function AuthShell({ title, subtitle, children, footer }) {
  useRouteToast()

  return (
    <div className="relative min-h-dvh overflow-hidden bg-pine-900">
      <FoodBackdrop />

      <main className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-[420px] rounded-3xl bg-white px-6 py-7 shadow-2xl sm:px-8">
          <div className="mb-5 flex items-center justify-center gap-2.5 text-[26px] font-extrabold tracking-tight text-pine-700">
            <span className="grid h-12 w-12 flex-none place-items-center rounded-full bg-mint">
              <Mascot size={34} />
            </span>
            Leanlie
          </div>
          <h1 className="text-[24px] font-extrabold">{title}</h1>
          {subtitle && <p className="mt-1 mb-5 text-muted">{subtitle}</p>}
          {children}
          {footer && <p className="mt-6 text-center text-sm text-muted">{footer}</p>}
        </div>

        <p className="mt-6 rounded-full bg-pine-900/60 px-3 py-1 text-sm font-semibold text-white backdrop-blur-sm">
          A calorie tracker for home cooks.
        </p>
      </main>

      <Toaster />
    </div>
  )
}

// Text input with its label and an error line under it.
export function AuthField({ id, label, error, hint, className, ...props }) {
  return (
    <Field label={label} htmlFor={id} className={className}>
      <input
        id={id}
        className={cx(inputClass, 'py-2.5', error && 'border-danger focus:border-danger focus:ring-blush-100')}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        {...props}
      />
      {(error || hint) && (
        <span id={`${id}-note`} className={cx('text-[13px] font-semibold', error ? 'text-danger' : 'text-muted')}>
          {error || hint}
        </span>
      )}
    </Field>
  )
}

// Password input with a show/hide toggle.
export function PasswordField({ id, label = 'Password', error, hint, ...props }) {
  const [shown, setShown] = useState(false)
  return (
    <Field label={label} htmlFor={id}>
      <div className="relative">
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          className={cx(inputClass, 'py-2.5 pr-11', error && 'border-danger focus:border-danger focus:ring-blush-100')}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${id}-note` : undefined}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? 'Hide password' : 'Show password'}
          className="absolute top-1/2 right-1.5 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-mint hover:text-pine-700"
        >
          <Icon name={shown ? 'eyeOff' : 'eye'} size={18} />
        </button>
      </div>
      {(error || hint) && (
        <span id={`${id}-note`} className={cx('text-[13px] font-semibold', error ? 'text-danger' : 'text-muted')}>
          {error || hint}
        </span>
      )}
    </Field>
  )
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  )
}

function AppleLogo() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.37 1.43c0 1.14-.49 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.21-2.98.8-.94 2.14-1.64 3.25-1.68.03.13.05.28.05.43zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8C4 18.38 2.96 15.57 2.96 12.92c0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.61 0 2.89.06 4.37 2.19-.13.09-2.38 1.37-2.38 4.19 0 3.26 2.85 4.42 2.96 4.45z" />
    </svg>
  )
}

// "or" divider plus Google / Apple buttons. Prototype: onPick(provider) signs in without a real provider.
export function SocialSignIn({ onPick }) {
  return (
    <>
      <div className="my-5 flex items-center gap-3 text-xs font-extrabold tracking-wider text-muted uppercase">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onPick('google')}
          className="inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-line bg-white px-3 py-2.5 font-extrabold text-ink transition-colors hover:border-pine-300 hover:bg-paper"
        >
          <GoogleLogo />
          Google
        </button>
        <button
          type="button"
          onClick={() => onPick('apple')}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-3 py-2.5 font-extrabold text-white transition-colors hover:bg-black"
        >
          <AppleLogo />
          Apple
        </button>
      </div>
    </>
  )
}

export const PROVIDER_NAMES = { google: 'Google', apple: 'Apple' }

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
