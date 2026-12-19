/** Preview of a library item: the image itself, a muted looping video, or a file tile for PDFs. */
export default function MediaThumb({ media, className = '' }) {
  if (!media) return <div className={`grid place-items-center bg-cream text-xs font-semibold text-mute ${className}`}>None</div>
  if (media.mime?.startsWith('video/')) {
    return <video src={media.url} muted loop playsInline autoPlay preload="metadata" aria-label={media.alt} className={`bg-ink object-cover ${className}`} />
  }
  if (media.mime === 'application/pdf') {
    return (
      <div className={`grid place-items-center bg-cream ${className}`}>
        <span className="rounded-lg bg-danger px-2 py-1 text-xs font-bold text-white">PDF</span>
      </div>
    )
  }
  return (
    <img
      src={media.url}
      alt={media.alt}
      loading="lazy"
      className={`object-cover ${className}`}
      style={media.lqip ? { backgroundImage: `url(${media.lqip})`, backgroundSize: 'cover' } : undefined}
    />
  )
}
