/**
 * Clips and extra screens for the Work showcase, keyed by project slug. The files live in
 * frontend/public (clips/ and images/projects/). A project without an entry falls back to its
 * cover or built-in mock-up.
 *
 * kind: 'phone' draws the screen in a phone frame, 'wide' in a small browser card.
 */
export const projectMedia = {
  'hg-enterprises': {
    clip: '/clips/hg-enterprises.mp4',
    poster: '/clips/hg-enterprises.jpg',
    screens: [{ src: '/images/projects/hg-hero.jpg', alt: 'HG Enterprises home page hero', kind: 'wide' }],
  },
  exnshop: {
    clip: '/clips/exnshop.mp4',
    poster: '/clips/exnshop.jpg',
    screens: [
      { src: '/images/projects/exnshop-home.jpg', alt: 'Exnshop mobile home screen', kind: 'phone' },
      { src: '/images/projects/exnshop-login.jpg', alt: 'Exnshop mobile login screen', kind: 'phone' },
    ],
  },
  jaipurio: {
    clip: '/clips/jaipurio.mp4',
    poster: '/clips/jaipurio.jpg',
    screens: [
      { src: '/images/projects/jaipurio-home.jpg', alt: 'Jaipurio mobile home screen', kind: 'phone' },
      { src: '/images/projects/jaipurio-login.jpg', alt: 'Jaipurio mobile login screen', kind: 'phone' },
    ],
  },
}
