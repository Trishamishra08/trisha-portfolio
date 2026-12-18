import { sectionContent, type MediaRef, type SectionKey, type Site, type SiteSection } from '@portfolio/shared'
import { Media } from '../models/media.model'
import { Settings } from '../models/settings.model'
import { Section } from '../models/section.model'
import { Project, Service, SkillGroup, Stat, Step, TimelineItem } from '../models/collections.model'
import { ApiError } from '../utils/ApiError'
import { toMediaRef } from '../views/media.view'
import {
  projectView, serviceView, settingsView, skillGroupView, statView, stepView, timelineView,
} from '../views/site.view'

type Doc = Record<string, any>
const byOrder = { order: 1 as const, createdAt: 1 as const }

/**
 * Assembles the whole public site from the database, with every image id resolved to
 * its URL and size. Used for publishing (published items only) and for the admin preview.
 */
export async function buildSite({ publishedOnly }: { publishedOnly: boolean }): Promise<Omit<Site, 'version'>> {
  const only = publishedOnly ? { published: true } : {}
  const [settings, sections, projects, services, skillGroups, steps, timeline, stats] = await Promise.all([
    Settings.findOne({ key: 'site' }).lean<Doc>(),
    Section.find({ enabled: true }).sort({ order: 1 }).lean<Doc[]>(),
    Project.find(only).sort(byOrder).lean<Doc[]>(),
    Service.find(only).sort(byOrder).lean<Doc[]>(),
    SkillGroup.find(only).sort(byOrder).lean<Doc[]>(),
    Step.find(only).sort(byOrder).lean<Doc[]>(),
    TimelineItem.find(only).sort(byOrder).lean<Doc[]>(),
    Stat.find(only).sort(byOrder).lean<Doc[]>(),
  ])
  if (!settings) throw ApiError.conflict('Site settings missing: run `npm run seed`')

  // one query for every referenced image
  const ids = [
    settings.resume, settings.ogImage,
    ...sections.flatMap((s) => [s.images?.portrait, s.images?.banner]),
    ...projects.map((p) => p.cover),
  ].filter(Boolean)
  const found = await Media.find({ _id: { $in: ids } }).lean()
  const refs = new Map(found.map((m) => [String(m._id), toMediaRef(m)]))
  const media = (id: unknown): MediaRef | null => (id ? refs.get(String(id)) ?? null : null)

  return {
    settings: settingsView(settings, media),
    sections: sections.map((s) => {
      const key = s.key as SectionKey
      const parsed = sectionContent[key].safeParse(s.content ?? {})
      if (!parsed.success) throw ApiError.conflict(`Section "${key}" has incomplete content`, parsed.error.issues)
      return {
        key,
        enabled: true,
        navLabel: s.navLabel ?? '',
        label: s.label ?? '',
        title: s.title ?? '',
        content: parsed.data,
        images: { portrait: media(s.images?.portrait), banner: media(s.images?.banner) },
      } as SiteSection
    }),
    projects: projects.map((p) => projectView(p, media)),
    services: services.map(serviceView),
    skillGroups: skillGroups.map(skillGroupView),
    steps: steps.map(stepView),
    timeline: timeline.map(timelineView),
    stats: stats.map(statView),
  }
}
