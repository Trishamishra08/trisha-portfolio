import Intro from './Intro'
import Hero from './Hero'
import About from './About'
import Services from './Services'
import Work from './Work'
import ProjectIndex from './ProjectIndex'
import Skills from './Skills'
import Process from './Process'
import Experience from './Experience'
import Contact from './Contact'

/** Maps a section key from the API to the component that renders it. */
export const registry = {
  intro: { component: Intro, numbered: false },
  hero: { component: Hero, numbered: false },
  about: { component: About, numbered: true },
  services: { component: Services, numbered: true },
  work: { component: Work, numbered: true },
  projectIndex: { component: ProjectIndex, numbered: false },
  skills: { component: Skills, numbered: true },
  process: { component: Process, numbered: true },
  experience: { component: Experience, numbered: true },
  contact: { component: Contact, numbered: true },
}
