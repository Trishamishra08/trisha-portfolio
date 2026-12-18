// Content types come from the shared package; `import type` keeps zod out of the bundle.
import type { SectionKey, Site, SiteSection } from '@portfolio/shared'

export type {
  MediaRef, Project, Service, Settings, SkillGroup, Site, SiteSection, Stat, Step, TimelineItem, SectionKey,
} from '@portfolio/shared'

/** Props every section component receives from App. */
export type SectionProps<K extends SectionKey = SectionKey> = {
  section: SiteSection<K>
  /** "01", "02"… computed from position; undefined for unnumbered sections. */
  num?: string
  site: Site
  /** True once the preloader has finished. */
  ready: boolean
}
