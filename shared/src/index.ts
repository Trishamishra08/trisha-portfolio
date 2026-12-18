/**
 * One source of truth for the portfolio's content shape.
 *
 * - The backend validates every admin request body with the *Input schemas.
 * - The published site JSON (GET /api/v1/site) matches SiteSchema.
 * - The frontend imports only the inferred types (`import type`), so zod never
 *   ends up in the public bundle.
 *
 * Images are stored as Media ids in admin input and resolved to MediaRef
 * objects (url, size, alt) when the site is built for publishing.
 */
import { z } from 'zod'

/* ───────────── primitives ───────────── */

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id')
const text = (max: number) => z.string().trim().max(max)
const optionalUrl = z.union([z.url(), z.literal('')]).default('')
const optionalEmail = z.union([z.email(), z.literal('')]).default('')

export const MediaRefSchema = z.object({
  id: z.string(),
  url: z.string(),
  width: z.number().int().nonnegative(),
  height: z.number().int().nonnegative(),
  alt: z.string(),
  format: z.string(),
  lqip: z.string().optional(),
})
export type MediaRef = z.infer<typeof MediaRefSchema>

const mediaInput = objectId.nullable().optional()
const mediaOutput = MediaRefSchema.nullable()

/* ───────────── site settings (one document) ───────────── */

const settingsBase = {
  firstName: text(40).min(1),
  lastName: text(40).min(1),
  role: text(80),
  stack: text(80),
  monogram: text(4),
  availability: z.object({ on: z.boolean(), text: text(80) }),
  socials: z.object({
    email: optionalEmail,
    github: optionalUrl,
    linkedin: optionalUrl,
  }),
  seo: z.object({ title: text(120), description: text(300) }),
  marquee: z.array(text(30)).max(30),
  preloaderText: text(120),
  footerText: text(120),
}

export const SettingsInputSchema = z.object({
  ...settingsBase,
  resume: mediaInput,
  ogImage: mediaInput,
})
export type SettingsInput = z.infer<typeof SettingsInputSchema>

export const SettingsSchema = z.object({
  ...settingsBase,
  resume: mediaOutput,
  ogImage: mediaOutput,
})
export type Settings = z.infer<typeof SettingsSchema>

/* ───────────── sections ───────────── */

export const SECTION_KEYS = [
  'intro', 'hero', 'about', 'services', 'work',
  'projectIndex', 'skills', 'process', 'experience', 'contact',
] as const
export const SectionKeySchema = z.enum(SECTION_KEYS)
export type SectionKey = z.infer<typeof SectionKeySchema>

/** Per-section copy. Words prefixed with "_" in titles render as the italic accent. */
export const sectionContent = {
  intro: z.object({
    word: text(14),
    leftCaption: text(60),
    rightCaption: text(80),
    presentedBy: text(40),
    skipLabel: text(40),
  }),
  hero: z.object({
    tagline: text(400),
    ctaPrimary: text(40),
    ctaSecondary: text(40),
  }),
  about: z.object({
    statement: text(300),
    greeting: text(200),
    paragraphs: z.array(text(800)).max(6),
  }),
  services: z.object({}),
  work: z.object({}),
  projectIndex: z.object({}),
  skills: z.object({}),
  process: z.object({}),
  experience: z.object({}),
  contact: z.object({
    headingTop: text(40),
    headingBottom: text(40),
    blurb: text(300),
    successText: text(160),
    errorText: text(200),
  }),
} satisfies Record<SectionKey, z.ZodObject>

export type SectionContent = { [K in SectionKey]: z.infer<(typeof sectionContent)[K]> }

const sectionCommon = {
  enabled: z.boolean(),
  /** Shown in the nav when not empty. */
  navLabel: text(30),
  /** Small label beside the section number; empty means no number. */
  label: text(60),
  title: text(120),
}

export const SectionPatchSchema = z.object({
  ...sectionCommon,
  content: z.record(z.string(), z.unknown()),
  images: z.object({ portrait: mediaInput, banner: mediaInput }),
}).partial()
export type SectionPatch = z.infer<typeof SectionPatchSchema>

export type SiteSection<K extends SectionKey = SectionKey> = {
  [P in K]: {
    key: P
    enabled: boolean
    navLabel: string
    label: string
    title: string
    content: SectionContent[P]
    images: { portrait: MediaRef | null; banner: MediaRef | null }
  }
}[K]

/* ───────────── list collections ───────────── */

const listMeta = { published: z.boolean().default(true) }

export const ACCENTS = ['brand', 'cream', 'ink'] as const
export const MOCKUPS = ['exnshop', 'jaipurio', 'sada', 'image'] as const

const projectBase = {
  slug: z.string().regex(/^[a-z0-9-]+$/, 'Use lowercase letters, digits and hyphens').max(60),
  name: text(60).min(1),
  kind: text(120),
  url: optionalUrl,
  period: text(40),
  commits: text(40),
  role: text(80),
  summary: text(700),
  stack: z.array(text(30)).max(20),
  highlights: z.array(text(220)).max(6),
  accent: z.enum(ACCENTS),
  /** A built-in CSS mock-up, or "image" to show the uploaded cover. */
  mockup: z.enum(MOCKUPS),
}
export const ProjectInputSchema = z.object({ ...projectBase, ...listMeta, cover: mediaInput })
export const ProjectSchema = z.object({ ...projectBase, cover: mediaOutput })
export type ProjectInput = z.infer<typeof ProjectInputSchema>
export type Project = z.infer<typeof ProjectSchema>

const serviceBase = { title: text(80).min(1), body: text(400), tags: z.array(text(30)).max(6) }
export const ServiceInputSchema = z.object({ ...serviceBase, ...listMeta })
export const ServiceSchema = z.object(serviceBase)
export type Service = z.infer<typeof ServiceSchema>

const skillGroupBase = { title: text(60).min(1), items: z.array(text(40)).max(30) }
export const SkillGroupInputSchema = z.object({ ...skillGroupBase, ...listMeta })
export const SkillGroupSchema = z.object(skillGroupBase)
export type SkillGroup = z.infer<typeof SkillGroupSchema>

const stepBase = { title: text(80).min(1), body: text(400) }
export const StepInputSchema = z.object({ ...stepBase, ...listMeta })
export const StepSchema = z.object(stepBase)
export type Step = z.infer<typeof StepSchema>

const timelineBase = { when: text(40), title: text(80).min(1), sub: text(160), body: text(400) }
export const TimelineInputSchema = z.object({ ...timelineBase, ...listMeta })
export const TimelineItemSchema = z.object(timelineBase)
export type TimelineItem = z.infer<typeof TimelineItemSchema>

const statBase = { value: z.number().nonnegative(), suffix: text(4), label: text(60).min(1) }
export const StatInputSchema = z.object({ ...statBase, ...listMeta })
export const StatSchema = z.object(statBase)
export type Stat = z.infer<typeof StatSchema>

/** Collections that share the same CRUD + reorder API. */
export const COLLECTIONS = ['projects', 'services', 'skills', 'steps', 'timeline', 'stats'] as const
export type CollectionName = (typeof COLLECTIONS)[number]

export const OrderSchema = z.object({ ids: z.array(z.string()).min(1).max(200) })
export const SectionOrderSchema = z.object({ keys: z.array(SectionKeySchema).min(1) })

/* ───────────── the published site ───────────── */

export type Site = {
  /** Snapshot id; "seed" for the copy bundled with the frontend. */
  version: string
  settings: Settings
  /** Enabled sections only, in display order. */
  sections: SiteSection[]
  projects: Project[]
  services: Service[]
  skillGroups: SkillGroup[]
  steps: Step[]
  timeline: TimelineItem[]
  stats: Stat[]
}

/* ───────────── auth & contact ───────────── */

export const LoginSchema = z.object({
  email: z.email().max(200),
  password: z.string().min(8).max(200),
})
export type LoginInput = z.infer<typeof LoginSchema>

export const MessageInputSchema = z.object({
  name: text(100).min(1),
  email: z.email().max(200),
  message: text(5000).min(1),
  /** Honeypot: real visitors never fill this hidden field. */
  website: z.string().max(200).optional().default(''),
})
export type MessageInput = z.infer<typeof MessageInputSchema>

export const MESSAGE_STATUSES = ['new', 'read', 'archived'] as const
export const MessageStatusSchema = z.object({ status: z.enum(MESSAGE_STATUSES) })
