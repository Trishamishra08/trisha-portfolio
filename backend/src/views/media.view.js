/** Public shape of an image: only what the browser needs to render it. */
export const toMediaRef = (m) => ({
  id: String(m._id),
  url: m.url,
  width: m.width ?? 0,
  height: m.height ?? 0,
  alt: m.alt ?? '',
  format: m.format,
  ...(m.lqip ? { lqip: m.lqip } : {}),
})
