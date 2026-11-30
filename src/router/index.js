import { defineRouter } from '#q-app'
import routes from './routes.js'
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router'
import { Notify } from 'quasar'
import { useAuthStore } from '@/stores/authStore.js'


/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

export default defineRouter(() => {
  const createHistory = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory
    : import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,

    // Leave this as is and make changes in quasar.conf.js instead!
    // quasar.conf.js -> build -> vueRouterMode
    // quasar.conf.js -> build -> publicPath
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE),
  })

  Router.beforeEach((to) => {
    const authStore = useAuthStore()

    // 1. หน้าที่ต้อง login แต่ไม่สำเร็จ / session หมดอายุ
    if (to.meta.requiresAuth && !authStore.validateSession()) {
      Notify.create({ type: 'warning', message: 'กรุณาเข้าสู่ระบบก่อน' })
      // return กลับมาหลัง login
      return { name: 'sign-in', query: { redirect: to.fullPath }}
    }

    // 2. login แล้ว ไม่ต้องเข้าหน้า sign in / sign up อีก
    if (to.meta.guestOnly && authStore.isAuthenticated) {
      return { name: 'villas' }
    }

    // 3. ผ่าน
    return true
  })

  return Router
})
