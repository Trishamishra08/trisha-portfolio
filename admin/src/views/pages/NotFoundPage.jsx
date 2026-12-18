import { Link } from 'react-router'
import { EmptyState } from '../components/ui.jsx'

export default function NotFoundPage() {
  return (
    <EmptyState title="Page not found">
      <Link to="/" className="font-semibold text-brand">Back to the dashboard</Link>
    </EmptyState>
  )
}
