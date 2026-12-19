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

/** Ids travel as strings: numeric (SQL backend) or 24-hex (the earlier Mongo backend). */
export const objectId = z.string().regex(/^(\d+|[a-f\d]{24})$/i, 'Invalid id')
const text = (max) => z.string().trim().max(max)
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

export const SettingsSchema = z.object({
  ...settingsBase,
  resume: mediaOutput,
  ogImage: mediaOutput,
})

/* ───────────── sections ───────────── */

export const SECTION_KEYS = ['intro', 'hero', 'about', 'services', 'work', 'projectIndex', 'skills', 'process', 'experience', 'contact']

export const SectionKeySchema = z.enum(SECTION_KEYS)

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
    greeting: text(40).optional(),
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
  work: z.object({ visitLabel: text(40).optional() }),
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
    navCta: text(30).optional(),
    copyLabel: text(30).optional(),
    copiedLabel: text(30).optional(),
    emailLabel: text(30).optional(),
    elsewhereLabel: text(30).optional(),
    formTitle: text(80).optional(),
    namePlaceholder: text(60).optional(),
    emailPlaceholder: text(60).optional(),
    messagePlaceholder: text(80).optional(),
    sendLabel: text(30).optional(),
    sendingLabel: text(30).optional(),
  }),
}

const sectionCommon = {
  enabled: z.boolean(),
  /** Shown in the nav when not empty. */
  navLabel: text(30),
  /** Small label beside the section number; empty means no number. */
  label: text(60),
  title: text(120),
}

export const SectionPatchSchema = z
  .object({
    ...sectionCommon,
    content: z.record(z.string(), z.unknown()),
    images: z.object({ portrait: mediaInput, banner: mediaInput }),
  })
  .partial()

/* ───────────── list collections ───────────── */

const listMeta = { published: z.boolean().default(true) }

export const ACCENTS = ['brand', 'cream', 'ink']
export const MOCKUPS = ['exnshop', 'jaipurio', 'sada', 'image']
export const SCREEN_STYLES = ['phone', 'wide']

const projectBase = {
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, 'Use lowercase letters, digits and hyphens')
    .max(60),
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
  /** How the extra screens are drawn: phone frames or small browser windows. */
  screenStyle: z.enum(SCREEN_STYLES).default('phone'),
}
export const ProjectInputSchema = z.object({
  ...projectBase,
  ...listMeta,
  cover: mediaInput,
  /** A short MP4/WebM of the live site, played in the showcase. */
  clip: mediaInput,
  screens: z.array(objectId).max(4).default([]),
})
export const ProjectSchema = z.object({ ...projectBase, cover: mediaOutput, clip: mediaOutput.optional(), screens: z.array(MediaRefSchema).max(4).default([]) })

const serviceBase = { title: text(80).min(1), body: text(400), tags: z.array(text(30)).max(6) }
export const ServiceInputSchema = z.object({ ...serviceBase, ...listMeta })
export const ServiceSchema = z.object(serviceBase)

const skillGroupBase = { title: text(60).min(1), items: z.array(text(40)).max(30) }
export const SkillGroupInputSchema = z.object({ ...skillGroupBase, ...listMeta })
export const SkillGroupSchema = z.object(skillGroupBase)

const stepBase = { title: text(80).min(1), body: text(400) }
export const StepInputSchema = z.object({ ...stepBase, ...listMeta })
export const StepSchema = z.object(stepBase)

const timelineBase = { when: text(40), title: text(80).min(1), sub: text(160), body: text(400) }
export const TimelineInputSchema = z.object({ ...timelineBase, ...listMeta })
export const TimelineItemSchema = z.object(timelineBase)

const statBase = { value: z.number().nonnegative(), suffix: text(4), label: text(60).min(1) }
export const StatInputSchema = z.object({ ...statBase, ...listMeta })
export const StatSchema = z.object(statBase)

/** Collections that share the same CRUD + reorder API. */
export const COLLECTIONS = ['projects', 'services', 'skills', 'steps', 'timeline', 'stats']

export const OrderSchema = z.object({ ids: z.array(z.string()).min(1).max(200) })
export const SectionOrderSchema = z.object({ keys: z.array(SectionKeySchema).min(1) })

/* ───────────── the published site ───────────── */

/* ───────────── auth & contact ───────────── */

export const LoginSchema = z.object({
  email: z.email().max(200),
  password: z.string().min(8).max(200),
})

export const MessageInputSchema = z.object({
  name: text(100).min(1),
  email: z.email().max(200),
  message: text(5000).min(1),
  /** Honeypot: real visitors never fill this hidden field. */
  website: z.string().max(200).optional().default(''),
})

export const MESSAGE_STATUSES = ['new', 'read', 'archived']
export const MessageStatusSchema = z.object({ status: z.enum(MESSAGE_STATUSES) })
