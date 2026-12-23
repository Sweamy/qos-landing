// used only by the build (vite.config.js): turns a page into html
import { createSSRApp } from 'vue'
import { createMemoryHistory } from 'vue-router'
import { renderToString } from 'vue/server-renderer'
import App from './App.vue'
import { createAppRouter } from './router'

export { PAGES, headHtml } from './seo'

export async function render(path) {
  const router = createAppRouter(createMemoryHistory())
  router.push(path)
  await router.isReady()
  return renderToString(createSSRApp(App).use(router))
}
