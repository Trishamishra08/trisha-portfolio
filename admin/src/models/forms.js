/**
 * Form definitions: which fields each piece of content has, how to edit them, and
 * which shared zod schema validates them. Views render these; nothing here touches React.
 *
 * Field types: text · textarea · list (array of strings) · toggle · select · number · media
 * `name` may be a dot path into nested objects, e.g. "socials.email".
 */
import {
  MOCKUPS, ProjectInputSchema, ServiceInputSchema, SkillGroupInputSchema,
  StatInputSchema, StepInputSchema, TimelineInputSchema, sectionContent,
} from '@portfolio/shared'
import { createCollectionModel } from './collection.model.js'

/* ───────────── site settings ───────────── */

export const settingsForm = [
  {
    title: 'Identity',
    fields: [
      { name: 'firstName', label: 'First name', type: 'text' },
      { name: 'lastName', label: 'Last name', type: 'text' },
      { name: 'role', label: 'Role', type: 'text', help: 'Shown in the hero and page title.' },
      { name: 'stack', label: 'Stack', type: 'text', help: 'e.g. MERN / TypeScript' },
      { name: 'monogram', label: 'Monogram', type: 'text', help: 'Up to 4 letters, used in the nav logo and portrait placeholder.' },
    ],
  },
  {
    title: 'Availability',
    fields: [
      { name: 'availability.on', label: 'Show the "available for work" badge', type: 'toggle' },
      { name: 'availability.text', label: 'Badge text', type: 'text' },
    ],
  },
  {
    title: 'Contact links',
    fields: [
      { name: 'socials.email', label: 'Email', type: 'text', inputType: 'email' },
      { name: 'socials.github', label: 'GitHub URL', type: 'text', inputType: 'url' },
      { name: 'socials.linkedin', label: 'LinkedIn URL', type: 'text', inputType: 'url' },
      { name: 'resume', label: 'Résumé (PDF)', type: 'media', accept: 'pdf' },
    ],
  },
  {
    title: 'Search and sharing',
    fields: [
      { name: 'seo.title', label: 'Page title', type: 'text' },
      { name: 'seo.description', label: 'Description', type: 'textarea', rows: 3, help: 'Shown in Google results and link previews. Aim for 150–160 characters.' },
      { name: 'ogImage', label: 'Share image', type: 'media', accept: 'image', help: 'Shown when the link is shared. 1200 × 630 works best.' },
    ],
  },
  {
    title: 'Small print',
    fields: [
      { name: 'marquee', label: 'Scrolling marquee words', type: 'list' },
      { name: 'preloaderText', label: 'Preloader text', type: 'text' },
      { name: 'footerText', label: 'Footer text', type: 'text' },
    ],
  },
]

/* ───────────── sections ───────────── */

export const SECTION_LABELS = {
  intro: 'Intro (pinned portfolio title)',
  hero: 'Hero',
  about: 'About',
  services: 'Expertise',
  work: 'Selected work',
  projectIndex: 'Project index',
  skills: 'Skills',
  process: 'Process',
  experience: 'Timeline',
  contact: 'Contact',
}

/** Fields every section has. */
export const sectionCommonFields = [
  { name: 'enabled', label: 'Show this section on the site', type: 'toggle' },
  { name: 'navLabel', label: 'Menu label', type: 'text', help: 'Leave empty to keep it out of the menu.' },
  { name: 'label', label: 'Small label', type: 'text', help: 'Shown beside the section number. Leave empty for no number.' },
  { name: 'title', label: 'Title', type: 'text', help: 'Start a word with _ to set it in the terracotta accent, e.g. "What I _build".' },
]

/** Per-section copy (stored under `content`) and images (stored under `images`). */
export const sectionForms = {
  intro: {
    content: [
      { name: 'word', label: 'Giant word', type: 'text' },
      { name: 'leftCaption', label: 'Top-left caption', type: 'textarea', rows: 2, help: 'Line breaks are kept.' },
      { name: 'rightCaption', label: 'Top-right caption', type: 'textarea', rows: 2 },
      { name: 'presentedBy', label: '"Presented by" text', type: 'text' },
      { name: 'skipLabel', label: 'Skip button text', type: 'text' },
    ],
    images: [{ name: 'portrait', label: 'Portrait behind the title', type: 'media', accept: 'image', help: 'A tall photo works best (about 3:4).' }],
  },
  hero: {
    content: [
      { name: 'greeting', label: 'Greeting above your name', type: 'text', help: 'e.g. "Hello, I’m"' },
      { name: 'tagline', label: 'Tagline', type: 'textarea', rows: 3, help: 'Follows your role and stack in bold.' },
      { name: 'ctaPrimary', label: 'Primary button', type: 'text' },
      { name: 'ctaSecondary', label: 'Secondary button', type: 'text' },
    ],
    images: [{ name: 'banner', label: 'Hero banner', type: 'media', accept: 'image', help: 'Replaces the 3D shape when set. Square images fit best.' }],
  },
  about: {
    content: [
      { name: 'statement', label: 'Big statement', type: 'textarea', rows: 3 },
      { name: 'greeting', label: 'Greeting', type: 'textarea', rows: 2 },
      { name: 'paragraphs', label: 'Paragraphs', type: 'list', multiline: true },
    ],
    images: [{ name: 'portrait', label: 'About photo', type: 'media', accept: 'image', help: 'Shown at 4:5.' }],
  },
  work: {
    content: [{ name: 'visitLabel', label: 'Live-site button', type: 'text', help: 'Shown under each project that has a live URL.' }],
    images: [],
  },
  contact: {
    content: [
      { name: 'headingTop', label: 'Heading, first line', type: 'text' },
      { name: 'headingBottom', label: 'Heading, second line', type: 'text', help: 'Start a word with _ for the accent.' },
      { name: 'blurb', label: 'Intro text', type: 'textarea', rows: 3 },
      { name: 'successText', label: 'Message sent', type: 'text' },
      { name: 'errorText', label: 'Message failed', type: 'text' },
      { name: 'navCta', label: 'Menu button (top right)', type: 'text' },
      { name: 'copyLabel', label: 'Copy-email button', type: 'text' },
      { name: 'copiedLabel', label: 'Copy-email button after copying', type: 'text' },
      { name: 'emailLabel', label: 'Email heading', type: 'text' },
      { name: 'elsewhereLabel', label: 'Links heading', type: 'text' },
      { name: 'formTitle', label: 'Form title', type: 'text' },
      { name: 'namePlaceholder', label: 'Name field placeholder', type: 'text' },
      { name: 'emailPlaceholder', label: 'Email field placeholder', type: 'text' },
      { name: 'messagePlaceholder', label: 'Message field placeholder', type: 'text' },
      { name: 'sendLabel', label: 'Send button', type: 'text' },
      { name: 'sendingLabel', label: 'Send button while sending', type: 'text' },
    ],
    images: [],
  },
}
export const sectionContentSchema = (key) => sectionContent[key]

/* ───────────── list collections ───────────── */

const published = { name: 'published', label: 'Published', type: 'toggle', help: 'Hidden items stay saved but never appear on the site.' }
const opts = (values, labels = {}) => values.map((v) => ({ value: v, label: labels[v] ?? v }))

export const collections = {
  projects: {
    label: 'Projects',
    singular: 'project',
    schema: ProjectInputSchema,
    model: createCollectionModel('projects'),
    title: (p) => p.name,
    subtitle: (p) => p.kind,
    blank: { slug: '', name: '', kind: '', url: '', period: '', commits: '', role: '', summary: '', stack: [], highlights: [], accent: 'brand', mockup: 'image', cover: null, clip: null, screens: [], screenStyle: 'phone', published: false },
    fields: [
      { name: 'name', label: 'Name', type: 'text' },
      { name: 'slug', label: 'Slug', type: 'text', help: 'Lowercase letters, digits and hyphens. Must be unique.' },
      { name: 'kind', label: 'Kind', type: 'text', help: 'e.g. "Quick commerce marketplace"' },
      { name: 'summary', label: 'Summary', type: 'textarea', rows: 4 },
      { name: 'highlights', label: 'Highlights', type: 'list', help: 'The first three show on the work slide.' },
      { name: 'stack', label: 'Stack', type: 'list', help: 'Items 1, 3 and 5 float as chips beside the visual.' },
      { name: 'period', label: 'Period', type: 'text' },
      { name: 'role', label: 'Your role', type: 'text' },
      { name: 'url', label: 'Live URL', type: 'text', inputType: 'url' },
      { name: 'mockup', label: 'Visual', type: 'select', options: opts(MOCKUPS, { exnshop: 'Built-in: delivery tracking', jaipurio: 'Built-in: product grid + SEO', sada: 'Built-in: phone store', image: 'Uploaded cover image' }) },
      { name: 'cover', label: 'Cover image', type: 'media', accept: 'image', help: 'Used when Visual is "Uploaded cover image". A tall full-page screenshot scrolls slowly in the showcase.' },
      { name: 'clip', label: 'Clip (video)', type: 'media', accept: 'video', help: 'A short MP4 or WebM of the live site (up to 25 MB). Plays in the browser frame instead of the cover; the cover becomes its poster.' },
      { name: 'screens', label: 'Screens', type: 'mediaList', accept: 'image', max: 4, help: 'Up to four screenshots that float beside the clip. The first two are shown.' },
      { name: 'screenStyle', label: 'Screen frame', type: 'select', options: [{ value: 'phone', label: 'Phone (tall mobile screenshots)' }, { value: 'wide', label: 'Browser card (desktop screenshots)' }] },
      published,
    ],
  },
  services: {
    label: 'Expertise',
    singular: 'service',
    schema: ServiceInputSchema,
    model: createCollectionModel('services'),
    title: (s) => s.title,
    subtitle: (s) => s.tags?.join(' · '),
    blank: { title: '', body: '', tags: [], published: true },
    fields: [
      { name: 'title', label: 'Title', type: 'text' },
      { name: 'body', label: 'Description', type: 'textarea', rows: 3 },
      { name: 'tags', label: 'Tags', type: 'list' },
      published,
    ],
  },
  skills: {
    label: 'Skill groups',
    singular: 'skill group',
    schema: SkillGroupInputSchema,
    model: createCollectionModel('skills'),
    title: (g) => g.title,
    subtitle: (g) => `${g.items?.length ?? 0} skills`,
    blank: { title: '', items: [], published: true },
    fields: [
      { name: 'title', label: 'Group name', type: 'text' },
      { name: 'items', label: 'Skills', type: 'list' },
      published,
    ],
  },
  steps: {
    label: 'Process steps',
    singular: 'step',
    schema: StepInputSchema,
    model: createCollectionModel('steps'),
    title: (s) => s.title,
    subtitle: (s) => s.body,
    blank: { title: '', body: '', published: true },
    fields: [
      { name: 'title', label: 'Title', type: 'text' },
      { name: 'body', label: 'Description', type: 'textarea', rows: 3 },
      published,
    ],
  },
  timeline: {
    label: 'Timeline',
    singular: 'timeline entry',
    schema: TimelineInputSchema,
    model: createCollectionModel('timeline'),
    title: (t) => t.title,
    subtitle: (t) => t.when,
    blank: { when: '', title: '', sub: '', body: '', published: true },
    fields: [
      { name: 'when', label: 'When', type: 'text', help: 'e.g. "May – Oct 2026"' },
      { name: 'title', label: 'Title', type: 'text' },
      { name: 'sub', label: 'Subtitle', type: 'text' },
      { name: 'body', label: 'Description', type: 'textarea', rows: 3 },
      published,
    ],
  },
  stats: {
    label: 'Stats',
    singular: 'stat',
    schema: StatInputSchema,
    model: createCollectionModel('stats'),
    title: (s) => `${s.value}${s.suffix ?? ''}`,
    subtitle: (s) => s.label,
    blank: { value: 0, suffix: '', label: '', published: true },
    fields: [
      { name: 'value', label: 'Number', type: 'number' },
      { name: 'suffix', label: 'Suffix', type: 'text', help: 'e.g. "+"' },
      { name: 'label', label: 'Label', type: 'text' },
      published,
    ],
  },
}

/* ───────────── form helpers ───────────── */

export const getIn = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj)

/** Immutable set by dot path. */
export function setIn(obj, path, value) {
  const [head, ...rest] = path.split('.')
  return { ...obj, [head]: rest.length ? setIn(obj?.[head] ?? {}, rest.join('.'), value) : value }
}

/** Runs a zod schema and returns { data } or { errors: { "dot.path": "message" } }. */
export function validate(schema, values) {
  const result = schema.safeParse(values)
  if (result.success) return { data: result.data, errors: {} }
  const errors = {}
  for (const issue of result.error.issues) {
    const key = issue.path.join('.')
    errors[key] ??= issue.message
  }
  return { data: null, errors }
}
