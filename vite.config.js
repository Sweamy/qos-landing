import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build, defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// After the usual build, writes every page as ready html (dist/index.html,
// dist/landing.html, ...) with its text and its own title, description and
// structured data. nginx serves them by name (landing.Dockerfile in lms-deploy). Search engines and link previews read it without running scripts.
// It is part of `vite build`, so the deploy's own build command needs no change.
function prerender() {
  let config
  return {
    name: 'prerender',
    apply: 'build',
    configResolved(resolved) {
      config = resolved
    },
    async closeBundle() {
      const dist = path.resolve(config.root, config.build.outDir)
      const temp = path.resolve(config.root, 'node_modules/.prerender')
      await build({
        configFile: false,
        root: config.root,
        base: config.base,
        logLevel: 'warn',
        plugins: [vue()],
        build: { ssr: 'src/entry-server.js', outDir: temp, emptyOutDir: true, copyPublicDir: false },
      })
      const { render, headHtml, PAGES } = await import(
        pathToFileURL(path.join(temp, 'entry-server.js')).href
      )

      const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8')
      const seo = /<!--seo-->[\s\S]*<!--\/seo-->/
      const root = '<div id="app"></div>'
      if (!seo.test(template) || !template.includes(root)) {
        throw new Error('prerender: index.html lost its <!--seo--> block or its #app')
      }
      for (const page of Object.keys(PAGES)) {
        const body = await render(page)
        const html = template
          .replace(seo, () => headHtml(page))
          .replace(root, () => `<div id="app">${body}</div>`)
        await fs.writeFile(path.join(dist, page === '/' ? 'index.html' : `${page}.html`), html)
      }
      await fs.rm(temp, { recursive: true, force: true })
      config.logger.info(`prerendered ${Object.keys(PAGES).join(', ')}`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), prerender()],
  // one stylesheet: the pre-rendered pages need theirs before any script runs
  build: { cssCodeSplit: false },
})
