import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Fills the SEO tags in index.html from the content file, so the admin panel controls them too. */
function seoFromContent(): Plugin {
  return {
    name: 'seo-from-content',
    transformIndexHtml(html) {
      const site = JSON.parse(readFileSync(new URL('./src/content/site.json', import.meta.url), 'utf8'))
      const s = site.settings
      const name = `${s.firstName} ${s.lastName}`
      const vars: Record<string, string> = {
        __SEO_TITLE__: s.seo.title || `${name} — ${s.role}`,
        __SEO_DESCRIPTION__: s.seo.description,
        __SEO_AUTHOR__: name,
        __SEO_OG_TITLE__: `${name} — ${s.role}`,
      }
      let out = html
      for (const [k, v] of Object.entries(vars)) out = out.replaceAll(k, esc(v))
      const og = s.ogImage?.url ? `<meta property="og:image" content="${esc(s.ogImage.url)}" />` : ''
      return out.replace('<!--__SEO_OG_IMAGE__-->', og)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seoFromContent()],
})
