import { defineBoot } from "#q-app"
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

const pinia = createPinia()

// เก็บ state ลง local storage = refrest แล้วข้อมูลไม่หาย
pinia.use(piniaPluginPersistedstate)

export default defineBoot(({ app }) => {
    app.use(pinia)
})

export { pinia }