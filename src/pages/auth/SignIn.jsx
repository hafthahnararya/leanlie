import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui'
import { toast } from '../../components/Toaster'
import { KEYS } from '../../data/seed'
import { load } from '../../lib/storage'
import { signIn } from '../../lib/session'
import AuthShell, { AuthField, PasswordField, SocialSignIn, PROVIDER_NAMES, isEmail } from './AuthShell'

// Prototype only: there is no server, so any valid email and password signs you in,
// and Google / Apple sign you in straight away. Passwords are never stored.
export default function SignIn() {
  const navigate = useNavigate()
  const account = load(KEYS.account, null)
  const [email, setEmail] = useState(account?.email ?? '')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})

  const enter = (provider, message) => {
    signIn(provider)
    navigate('/', { replace: true, state: { toast: message } })
  }

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    if (!isEmail(email)) next.email = 'Enter a valid email address'
    if (!password) next.password = 'Enter your password'
    setErrors(next)
    if (Object.keys(next).length) return
    enter('email', account?.name ? `Welcome back, ${account.name}` : 'Welcome back')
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
        <AuthField
          id="signin-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            setErrors({ ...errors, email: undefined })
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
            setErrors({ ...errors, password: undefined })
          }}
          error={errors.password}
        />
        <Button type="submit" className="mt-1 w-full py-3">
          Sign in
        </Button>
        <button
          type="button"
          onClick={() => toast('Password reset isn’t part of this prototype yet')}
          className="justify-self-start text-[13px] font-extrabold text-pine-700 hover:underline"
        >
          Forgot password?
        </button>
      </form>

      <SocialSignIn onPick={(provider) => enter(provider, `Signed in with ${PROVIDER_NAMES[provider]}`)} />
    </AuthShell>
  )
}
