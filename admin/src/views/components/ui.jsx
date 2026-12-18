/** Small presentational building blocks shared by every page. */

const tones = {
  primary: 'bg-brand text-white hover:bg-ink',
  dark: 'bg-ink text-cream hover:bg-brand',
  ghost: 'border border-ink/15 bg-white text-ink hover:border-brand hover:text-brand',
  danger: 'border border-danger/30 bg-white text-danger hover:bg-danger hover:text-white',
}

export function Button({ tone = 'primary', className = '', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${tones[tone]} ${className}`}
      {...props}
    />
  )
}

export function IconButton({ label, className = '', ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white text-ink transition hover:border-brand hover:text-brand disabled:opacity-30 ${className}`}
      {...props}
    />
  )
}

export function Card({ title, description, children, actions, className = '' }) {
  return (
    <section className={`rounded-3xl border border-ink/10 bg-white p-6 md:p-8 ${className}`}>
      {(title || actions) && (
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            {title && <h2 className="font-display text-xl font-bold">{title}</h2>}
            {description && <p className="mt-1 max-w-prose text-sm text-mute">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}

export function PageHeader({ title, description, actions }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-mute">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </header>
  )
}

export function Spinner({ label = 'Loading…' }) {
  return (
    <div role="status" className="flex items-center gap-3 py-10 text-mute">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      {label}
    </div>
  )
}

export function ErrorNote({ error }) {
  if (!error) return null
  return <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">{error.message ?? String(error)}</p>
}

export function EmptyState({ title, children }) {
  return (
    <div className="rounded-3xl border border-dashed border-ink/20 bg-white/60 px-6 py-14 text-center">
      <p className="font-display text-lg font-bold">{title}</p>
      {children && <div className="mt-2 text-sm text-mute">{children}</div>}
    </div>
  )
}

export function Badge({ tone = 'neutral', children }) {
  const cls = { neutral: 'bg-ink/5 text-ink/70', success: 'bg-success/10 text-success', brand: 'bg-sky text-brand', danger: 'bg-danger/10 text-danger' }[tone]
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>
}

