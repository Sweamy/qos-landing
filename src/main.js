import { createApp } from 'vue'
import { createWebHistory } from 'vue-router'
import './style.css'
import App from './App.vue'
import { createAppRouter } from './router'
import { captureFirstTouch } from './firstTouch'

captureFirstTouch()

const router = createAppRouter(createWebHistory())
const app = createApp(App).use(router)

// the html comes with the page already in it (vite.config.js): replace it only when the
// page is loaded, so the visitor never sees it go blank
router.isReady().finally(() => app.mount('#app'))
