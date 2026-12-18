import type { Site } from '@portfolio/shared'
import { Settings } from '../models/settings.model'
import { Section } from '../models/section.model'
import { Project, Service, SkillGroup, Stat, Step, TimelineItem } from '../models/collections.model'
import { Snapshot } from '../models/snapshot.model'
import { publish } from './publish.service'

/**
 * Loads the frontend's bundled content (same shape as the published site) into MongoDB.
 * By default it only fills an empty database, so it never overwrites admin edits; pass force to reset.
 */
export async function seedDatabase(site: Site, { force = false } = {}) {
  const hasData = await Settings.exists({ key: 'site' })
  if (hasData && !force) return { seeded: false, published: false }

  if (force) {
    await Promise.all([
      Settings.deleteMany({}), Section.deleteMany({}), Project.deleteMany({}), Service.deleteMany({}),
      SkillGroup.deleteMany({}), Step.deleteMany({}), TimelineItem.deleteMany({}), Stat.deleteMany({}),
    ])
  }

  // images are not carried over: they are uploaded through the admin panel
  await Settings.create({ ...site.settings, key: 'site', resume: null, ogImage: null })
  await Section.insertMany(site.sections.map((s, order) => ({ ...s, order, images: { portrait: null, banner: null } })))
  const list = <T extends object>(items: T[]) => items.map((it, order) => ({ ...it, order, published: true }))
  await Promise.all([
    Project.insertMany(list(site.projects.map((p) => ({ ...p, cover: null })))),
    Service.insertMany(list(site.services)),
    SkillGroup.insertMany(list(site.skillGroups)),
    Step.insertMany(list(site.steps)),
    TimelineItem.insertMany(list(site.timeline)),
    Stat.insertMany(list(site.stats)),
  ])

  const needsSnapshot = force || !(await Snapshot.exists({}))
  if (needsSnapshot) await publish(null, 'Initial content from seed')
  return { seeded: true, published: needsSnapshot }
}
