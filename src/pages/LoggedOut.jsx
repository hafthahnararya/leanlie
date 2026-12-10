import Mascot from '../components/Mascot'
import { Button } from '../components/ui'

// There is no real account in this prototype, so "logging in" just goes back to the dashboard.
export default function LoggedOut() {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-2.5 p-4 text-center">
      <Mascot size={72} />
      <h1 className="mt-2 text-[28px] font-extrabold">You’re logged out</h1>
      <p className="mb-2 text-muted">Log back in to pick up where you left off.</p>
      <Button to="/">Log in</Button>
    </main>
  )
}
