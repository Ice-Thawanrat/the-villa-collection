import { defineBoot } from "#q-app";
import axios from 'axios'
import { useAuthStore } from "@/stores/authStore";

// อ่าน api จาก .env
const api = axios.create({
    baseURL: import.meta.env.QCLI_API_URL || 'http://localhost:3000',
    timeout: 10000,
})

// request interceptor ทำงานก่อนส่ง request
api.interceptors.request.use((config) => {
    const authStore = useAuthStore()

    config.headers['Content-Type'] = 'application/json; charset=UTF-8'
    
    // มี Token แต่ Session หมดอายุแล้ว -> ไม่ส่ง request
    if (authStore.accessToken && !authStore.validateSession()) {
        return Promise.reject(new Error('Session หมดอายุ กรุณาเข้าสู่ระบบใหม่'))
    }

    // แนบ Token ไปใน header
    if (authStore.accessToken) {
        config.headers['Authorization'] = `Bearer ${authStore.accessToken}` 
    }

    return config
})

// Response Interceptor ทำงานหลังได้คำตอบจาก Server
api.interceptors.response.use(
    (response) => response, // สำเร็จ -> ส่งต่อตามปกติ
    (error) => {
        // 401 = Token ไม่ถูกต้อง -> logout แล้วกลับไปหน้า sign-in
        if (error.response?.status === 401) {
            useAuthStore().logout()
            window.location.assign('/sign-in')
        }
        return Promise.reject(error)
    },
        
)

export default defineBoot(({ app }) => {
    app.config.globalProperties.$axios = axios
    app.config.globalProperties.$api = api
})

export { axios, api }