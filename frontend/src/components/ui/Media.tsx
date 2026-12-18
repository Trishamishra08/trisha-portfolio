import type { CSSProperties } from 'react'
import type { MediaRef } from '../../types'

const WIDTHS = [480, 768, 1024, 1600]
const isCloudinary = (url: string) => url.includes('res.cloudinary.com') && url.includes('/upload/')
const sized = (url: string, w: number) => url.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${w}/`)

type Props = {
  media: MediaRef
  sizes?: string
  /** Above-the-fold images load eagerly with high priority. */
  priority?: boolean
  className?: string
  style?: CSSProperties
}

/** Responsive image for admin-uploaded media: real dimensions (no layout shift), blur placeholder, srcset on Cloudinary. */
export default function Media({ media, sizes = '100vw', priority = false, className = '', style }: Props) {
  const cdn = isCloudinary(media.url)
  const widths = WIDTHS.filter((w) => w < media.width).concat(media.width)
  return (
    <img
      src={cdn ? sized(media.url, Math.min(1024, media.width)) : media.url}
      srcSet={cdn ? widths.map((w) => `${sized(media.url, w)} ${w}w`).join(', ') : undefined}
      sizes={cdn ? sizes : undefined}
      width={media.width || undefined}
      height={media.height || undefined}
      alt={media.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      className={className}
      style={{
        ...(media.lqip ? { backgroundImage: `url(${media.lqip})`, backgroundSize: 'cover', backgroundPosition: 'center' } : null),
        ...style,
      }}
    />
  )
}
