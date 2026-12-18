import { Schema, model, Types } from 'mongoose'
import { ACCENTS, MOCKUPS } from '@portfolio/shared'

/** Every list item can be reordered and hidden without being deleted. */
const listSchema = (fields) =>
  new Schema(
    {
      ...fields,
      order: { type: Number, default: 0, index: true },
      published: { type: Boolean, default: true },
    },
    { timestamps: true },
  )

export const Project = model(
  'Project',
  listSchema({
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    kind: { type: String, default: '' },
    url: { type: String, default: '' },
    period: { type: String, default: '' },
    commits: { type: String, default: '' },
    role: { type: String, default: '' },
    summary: { type: String, default: '' },
    stack: { type: [String], default: [] },
    highlights: { type: [String], default: [] },
    accent: { type: String, enum: ACCENTS, default: 'brand' },
    mockup: { type: String, enum: MOCKUPS, default: 'image' },
    cover: { type: Types.ObjectId, ref: 'Media', default: null },
  }),
)

export const Service = model(
  'Service',
  listSchema({
    title: { type: String, required: true },
    body: { type: String, default: '' },
    tags: { type: [String], default: [] },
  }),
)

export const SkillGroup = model(
  'SkillGroup',
  listSchema({
    title: { type: String, required: true },
    items: { type: [String], default: [] },
  }),
)

export const Step = model(
  'Step',
  listSchema({
    title: { type: String, required: true },
    body: { type: String, default: '' },
  }),
)

export const TimelineItem = model(
  'TimelineItem',
  listSchema({
    when: { type: String, default: '' },
    title: { type: String, required: true },
    sub: { type: String, default: '' },
    body: { type: String, default: '' },
  }),
)

export const Stat = model(
  'Stat',
  listSchema({
    value: { type: Number, required: true },
    suffix: { type: String, default: '' },
    label: { type: String, required: true },
  }),
)

/** URL segment → model, used by the generic collection routes. */
export const collectionModels = {
  projects: Project,
  services: Service,
  skills: SkillGroup,
  steps: Step,
  timeline: TimelineItem,
  stats: Stat,
}
