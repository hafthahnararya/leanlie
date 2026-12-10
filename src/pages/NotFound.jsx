import EmptyState from '../components/EmptyState'
import { Button, Card } from '../components/ui'

export default function NotFound() {
  return (
    <Card>
      <EmptyState
        title="This page isn’t on the menu"
        action={
          <Button size="sm" to="/">
            Back to dashboard
          </Button>
        }
      >
        The link might be old, or the recipe was removed.
      </EmptyState>
    </Card>
  )
}
