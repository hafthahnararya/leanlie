import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui'
import { toast } from '../../components/Toaster'
import { checkPassword, socialAccount } from '../../lib/accounts'
import { lastEmail, signIn } from '../../lib/session'
import AuthShell, { AuthField, PasswordField, SocialSignIn, PROVIDER_NAMES, isEmail } from './AuthShell'

// Checks the email and password against the local accounts (see lib/accounts.js).
// Google / Apple sign in to a demo account for that provider.
export default function SignIn() {
  const navigate = useNavigate()
  const [email, setEmail] = useState(lastEmail)
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  // Accounts that never finished onboarding go back to it first.
  const enter = (account, message) => {
    signIn(account)
    navigate(account.onboardedAt ? '/' : '/onboarding', { replace: true, state: { toast: message } })
  }

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (!isEmail(email)) next.email = 'Enter a valid email address'
    if (!password) next.password = 'Enter your password'
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    const account = await checkPassword(email, password)
    if (!account) {
      setBusy(false)
      // Same message either way, so the form doesn't reveal which emails have accounts.
      setErrors({ form: 'Wrong email or password' })
      return
    }
    enter(account, `Welcome back, ${account.name}`)
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle="Welcome back. Today’s meals and batches are waiting."
      footer={
        <>
          Don’t have an account?{' '}
          <Link to="/signup" className="font-extrabold text-pine-700 hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form className="grid gap-4" onSubmit={submit} noValidate>
        {errors.form && (
          <p role="alert" className="rounded-xl bg-blush-100 px-3 py-2.5 text-sm font-bold text-berry">
            {errors.form}
          </p>
        )}
        <AuthField
          id="signin-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            setErrors({ ...errors, email: undefined, form: undefined })
          }}
          error={errors.email}
        />
        <PasswordField
          id="signin-password"
          autoComplete="current-password"
          placeholder="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            setErrors({ ...errors, password: undefined, form: undefined })
          }}
          error={errors.password}
        />
        <Button type="submit" className="mt-1 w-full py-3" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
        <button
          type="button"
          onClick={() => toast('Password reset isn’t part of this prototype yet')}
          className="justify-self-start text-[13px] font-extrabold text-pine-700 hover:underline"
        >
          Forgot password?
        </button>
      </form>

      <SocialSignIn onPick={(provider) => enter(socialAccount(provider), `Signed in with ${PROVIDER_NAMES[provider]}`)} />
    </AuthShell>
  )
}
