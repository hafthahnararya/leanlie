import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, cx } from '../../components/ui'
import { KEYS, SEED } from '../../data/seed'
import { load, save } from '../../lib/storage'
import { signIn } from '../../lib/session'
import { createAccount, findAccount, socialAccount } from '../../lib/accounts'
import AuthShell, { AuthField, PasswordField, SocialSignIn, PROVIDER_NAMES, isEmail } from './AuthShell'

// Rough strength meter: length plus a mix of character types.
function strength(password) {
  if (!password) return 0
  let score = password.length >= 8 ? 1 : 0
  if (password.length >= 12) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score++
  return Math.max(1, score)
}

const STRENGTH = [
  null,
  { label: 'Weak', bar: 'bg-blush-700', text: 'text-blush-700' },
  { label: 'Okay', bar: 'bg-amber', text: 'text-amber' },
  { label: 'Good', bar: 'bg-pine-500', text: 'text-pine-500' },
  { label: 'Strong', bar: 'bg-pine-700', text: 'text-pine-700' },
]

// Puts the account's name into the profile shown around the app.
function putNameInProfile(name) {
  const settings = load(KEYS.settings, SEED.settings)
  save(KEYS.settings, { ...settings, profile: { ...settings.profile, name } })
}

// Creates a local account (see lib/accounts.js), signs it in and opens the dashboard.
export default function SignUp() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', agree: false })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (key) => (e) => {
    setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
    if (errors[key]) setErrors({ ...errors, [key]: undefined })
  }

  const level = strength(form.password)

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (!form.name.trim()) next.name = 'Tell us what to call you'
    if (!isEmail(form.email)) next.email = 'Enter a valid email address'
    else if (findAccount(form.email)) next.email = 'This email already has an account. Sign in instead?'
    if (form.password.length < 8) next.password = 'Use at least 8 characters'
    if (!form.agree) next.agree = 'Please accept the terms to continue'
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    try {
      const account = await createAccount(form)
      putNameInProfile(account.name)
      signIn(account)
      navigate('/', { replace: true, state: { toast: `Welcome to Leanlie, ${account.name}` } })
    } catch (err) {
      setBusy(false)
      setErrors({ email: err.message === 'EMAIL_TAKEN' ? 'This email already has an account. Sign in instead?' : 'Couldn’t create the account. Try again.' })
    }
  }

  const socialSignUp = (provider) => {
    const account = socialAccount(provider)
    signIn(account)
    navigate('/', { replace: true, state: { toast: `Signed up with ${PROVIDER_NAMES[provider]}` } })
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Track what you cook in a couple of minutes a day."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/signin" className="font-extrabold text-pine-700 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form className="grid gap-4" onSubmit={submit} noValidate>
        <AuthField id="signup-name" label="Name" autoComplete="given-name" value={form.name} onChange={set('name')} error={errors.name} />
        <AuthField
          id="signup-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={set('email')}
          error={errors.email}
        />
        <div className="grid gap-2">
          <PasswordField
            id="signup-password"
            autoComplete="new-password"
            value={form.password}
            onChange={set('password')}
            error={errors.password}
            hint={form.password ? undefined : 'At least 8 characters'}
          />
          {form.password && (
            <div className="flex items-center gap-3" aria-live="polite">
              <div className="grid flex-1 grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((n) => (
                  <i key={n} className={cx('h-1.5 rounded-full', n <= level ? STRENGTH[level].bar : 'bg-track')} />
                ))}
              </div>
              <span className={cx('w-12 text-right text-[13px] font-extrabold', STRENGTH[level].text)}>{STRENGTH[level].label}</span>
            </div>
          )}
        </div>

        <div className="grid gap-1">
          <label className="flex items-start gap-2.5 text-sm font-semibold text-muted">
            <input
              type="checkbox"
              checked={form.agree}
              onChange={set('agree')}
              aria-invalid={Boolean(errors.agree)}
              className="mt-0.5 h-[18px] w-[18px] flex-none accent-pine-700"
            />
            I agree to the Terms of Service and Privacy Policy
          </label>
          {errors.agree && <span className="text-[13px] font-semibold text-danger">{errors.agree}</span>}
        </div>

        <Button type="submit" className="mt-1 w-full py-3" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <SocialSignIn onPick={socialSignUp} />
    </AuthShell>
  )
}
