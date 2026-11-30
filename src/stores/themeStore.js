import { defineStore } from 'pinia'
import { ref } from 'vue'
import { Dark } from 'quasar'

export const useThemeStore = defineStore(
    'theme', () => {
        const isDark = ref(false) // false = Bright, true = Dark

        // สั่ง Quasar เปลียนธีมทั้งแอป
        const applyTheme = () => Dark.set(isDark.value)

        // ตั้งค่าธีม 
        const setDark = (value) =>{
            isDark.value = value
            applyTheme()
        }

        // Switch Theme (NavBar)
        const toggleTheme = () => setDark(!isDark.value)

        return { isDark, applyTheme, setDark, toggleTheme }
    },

    { persist: true } // รีเฟรชแล้วไม่หาย
)