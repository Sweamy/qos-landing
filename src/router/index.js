import { createRouter } from 'vue-router'
import { applySeo } from '../seo'
import Landing from '../components/Landing.vue'

async function isLoggedIn() {
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 3000)
    const res = await fetch('/api/method/frappe.auth.get_logged_user', {
      signal: controller.signal,
    })
    clearTimeout(timeout)
    const data = await res.json()
    return data.message && data.message !== 'Guest'
  } catch {
    return false
  }
}

const routes = [
  { path: '/', component: () => import('../components/Quiz.vue') },
  { path: '/quiz', redirect: '/' },
  { path: '/landing', component: Landing },
  { path: '/privacy', component: () => import('../components/PrivacyPolicy.vue') },
  { path: '/terms', component: () => import('../components/TermsOfUse.vue') },
]

export function createAppRouter(history) {
  const router = createRouter({
    history,
    routes,
    scrollBehavior() {
      return { top: 0 }
    },
  })

  if (import.meta.env.SSR) return router

  router.beforeEach(async (to) => {
    if (to.path !== '/') return true
    if (await isLoggedIn()) {
      window.location.href = '/lms/practice/sat'
      return false
    }
    return true
  })

  // the first page already has its own tags in the html
  router.afterEach((to, from) => {
    if (from.matched.length) applySeo(to.path)
  })

  return router
}
