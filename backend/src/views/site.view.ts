import type {
  MediaRef, Project, Service, Settings, SkillGroup, Stat, Step, TimelineItem,
} from '@portfolio/shared'

/**
 * Public views: map stored documents to the exact shapes the frontend renders.
 * Internal fields (ids, order, published flags, timestamps) never leave the API.
 */
type Lookup = (id: unknown) => MediaRef | null
type Doc = Record<string, any>

export const settingsView = (s: Doc, media: Lookup): Settings => ({
  firstName: s.firstName,
  lastName: s.lastName,
  role: s.role ?? '',
  stack: s.stack ?? '',
  monogram: s.monogram ?? '',
  availability: { on: Boolean(s.availability?.on), text: s.availability?.text ?? '' },
  socials: {
    email: s.socials?.email ?? '',
    github: s.socials?.github ?? '',
    linkedin: s.socials?.linkedin ?? '',
  },
  seo: { title: s.seo?.title ?? '', description: s.seo?.description ?? '' },
  marquee: s.marquee ?? [],
  preloaderText: s.preloaderText ?? '',
  footerText: s.footerText ?? '',
  resume: media(s.resume),
  ogImage: media(s.ogImage),
})

export const projectView = (p: Doc, media: Lookup): Project => ({
  slug: p.slug, name: p.name, kind: p.kind, url: p.url, period: p.period, commits: p.commits,
  role: p.role, summary: p.summary, stack: p.stack, highlights: p.highlights,
  accent: p.accent, mockup: p.mockup, cover: media(p.cover),
})
export const serviceView = (s: Doc): Service => ({ title: s.title, body: s.body, tags: s.tags })
export const skillGroupView = (g: Doc): SkillGroup => ({ title: g.title, items: g.items })
export const stepView = (s: Doc): Step => ({ title: s.title, body: s.body })
export const timelineView = (t: Doc): TimelineItem => ({ when: t.when, title: t.title, sub: t.sub, body: t.body })
export const statView = (s: Doc): Stat => ({ value: s.value, suffix: s.suffix, label: s.label })
