/** Small presentational building blocks shared by every page. */

const tones = {
  primary: 'bg-terra-light text-forest-deep hover:bg-cream',
  dark: 'border border-cream/20 bg-forest-3 text-cream hover:bg-terra-light hover:text-forest-deep',
  ghost: 'border border-cream/15 bg-forest-2 text-cream hover:border-terra-light hover:text-terra-light',
  danger: 'border border-danger/30 bg-forest-2 text-danger hover:bg-danger hover:text-cream',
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
      className={`grid h-10 w-10 place-items-center rounded-full border border-cream/10 bg-forest-2 text-cream transition hover:border-terra-light hover:text-terra-light disabled:opacity-30 ${className}`}
      {...props}
    />
  )
}

export function Card({ title, description, children, actions, className = '' }) {
  return (
    <section className={`rounded-3xl border border-cream/10 bg-forest-2 p-6 md:p-8 ${className}`}>
      {(title || actions) && (
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            {title && <h2 className="font-display text-xl font-bold">{title}</h2>}
            {description && <p className="mt-1 max-w-prose text-sm text-sand">{description}</p>}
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
        {description && <p className="mt-2 max-w-2xl text-sand">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </header>
  )
}

export function Spinner({ label = 'Loading…' }) {
  return (
    <div role="status" className="flex items-center gap-3 py-10 text-sand">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-terra-light border-t-transparent" />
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
    <div className="rounded-3xl border border-dashed border-cream/20 bg-forest-2/60 px-6 py-14 text-center">
      <p className="font-display text-lg font-bold">{title}</p>
      {children && <div className="mt-2 text-sm text-sand">{children}</div>}
    </div>
  )
}

export function Badge({ tone = 'neutral', children }) {
  const cls = { neutral: 'bg-cream/5 text-cream/70', success: 'bg-success/10 text-success', brand: 'bg-terra/15 text-terra-light', danger: 'bg-danger/10 text-danger' }[tone]
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>
}

