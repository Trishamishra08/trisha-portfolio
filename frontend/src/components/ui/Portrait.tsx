import type { MediaRef } from '../../types'
import { useSite } from '../../state/SiteProvider'
import Media from './Media'

type Props = { media: MediaRef | null; className?: string; rounded?: string; frame?: boolean; priority?: boolean; sizes?: string }

/** Portrait set from the admin panel. Until one is uploaded, a monogram placeholder shows. */
export default function Portrait({ media, className = '', rounded = 'rounded-[2rem]', frame = true, priority = false, sizes }: Props) {
  const { settings } = useSite()
  return (
    <div className={`relative ${className}`}>
      {frame && <div className={`absolute inset-0 translate-x-4 translate-y-4 bg-brand ${rounded}`} />}
      <div className={`absolute inset-0 overflow-hidden border border-ink/10 bg-cream ${rounded}`}>
        {media ? (
          <Media media={media} priority={priority} sizes={sizes} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <span className="grid h-28 w-28 place-items-center rounded-full bg-ink font-display text-4xl font-black text-cream">{settings.monogram}</span>
            <span className="px-6 text-xs font-semibold tracking-[0.2em] text-ink/50 uppercase">Upload a portrait in the admin panel</span>
          </div>
        )}
      </div>
    </div>
  )
}
