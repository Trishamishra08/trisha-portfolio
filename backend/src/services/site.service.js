import { sectionContent } from '@portfolio/shared'
import { Media } from '../models/media.model.js'
import { Settings } from '../models/settings.model.js'
import { Section } from '../models/section.model.js'
import { Project, Service, SkillGroup, Stat, Step, TimelineItem } from '../models/collections.model.js'
import { ApiError } from '../utils/ApiError.js'
import { toMediaRef } from '../views/media.view.js'
import { projectView, serviceView, settingsView, skillGroupView, statView, stepView, timelineView } from '../views/site.view.js'

const byOrder = { order: 1, createdAt: 1 }

/**
 * Assembles the whole public site from the database, with every image id resolved to
 * its URL and size. Used for publishing (published items only) and for the admin preview.
 */
export async function buildSite({ publishedOnly }) {
  const only = publishedOnly ? { published: true } : {}
  const [settings, sections, projects, services, skillGroups, steps, timeline, stats] = await Promise.all([
    Settings.findOne({ key: 'site' }).lean(),
    Section.find({ enabled: true }).sort({ order: 1 }).lean(),
    Project.find(only).sort(byOrder).lean(),
    Service.find(only).sort(byOrder).lean(),
    SkillGroup.find(only).sort(byOrder).lean(),
    Step.find(only).sort(byOrder).lean(),
    TimelineItem.find(only).sort(byOrder).lean(),
    Stat.find(only).sort(byOrder).lean(),
  ])
  if (!settings) throw ApiError.conflict('Site settings missing: run `npm run seed`')

  // one query for every referenced image
  const ids = [settings.resume, settings.ogImage, ...sections.flatMap((s) => [s.images?.portrait, s.images?.banner]), ...projects.map((p) => p.cover)].filter(
    Boolean,
  )
  const found = await Media.find({ _id: { $in: ids } }).lean()
  const refs = new Map(found.map((m) => [String(m._id), toMediaRef(m)]))
  const media = (id) => (id ? (refs.get(String(id)) ?? null) : null)

  return {
    settings: settingsView(settings, media),
    sections: sections.map((s) => {
      const key = s.key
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
      }
    }),
    projects: projects.map((p) => projectView(p, media)),
    services: services.map(serviceView),
    skillGroups: skillGroups.map(skillGroupView),
    steps: steps.map(stepView),
    timeline: timeline.map(timelineView),
    stats: stats.map(statView),
  }
}
