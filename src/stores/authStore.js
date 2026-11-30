import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { 
    findUserByUsername, 
    createUser, 
    getUserById,
    updateUser,
    deleteUser,
} from '@/services/auth.service'
import { createFakeToken } from '@/utils/fakeToken'

const SESSION_DURATION = 30 * 60 * 1000 // 30 นาทีหมดอายุ

// ตัด Password ก่อนเก็บ
const withoutPassword = (user) => {
    const rest = {
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
        avatar: user.avatar,
        createdAt: user.createdAt,
    }
    return rest
}

export const useAuthStore = defineStore(
    'auth',
    () => {
        // State ข้อมูลที่เก็บ
        const user = ref(null)
        const accessToken = ref(null)
        const sessionExpiresAt = ref(null)
        const loading = ref(false)
        const errorMessage = ref('')

        // Getters คำนวณค่าจาก State
        const isAuthenticated = computed(() => !!accessToken.value && Date.now() < (sessionExpiresAt.value ?? 0),
        )
        const userId = computed(() => user.value?.id ?? null)
        const role = computed(() => user.value?.role ?? null)
        const isAdmin = computed(() => role.value === 'admin')
        const displayName = computed(() => user.value?.name || user.value?.username || '')

        // เริ่ม session หลัง login ได้
        const startSession = (foundUser) => {
            const expiresAt = Date.now() + SESSION_DURATION
            user.value = withoutPassword(foundUser)
            accessToken.value = createFakeToken(foundUser, expiresAt)
            sessionExpiresAt.value = expiresAt
        }

        const logout = () => {
            user.value = null
            accessToken.value = null
            sessionExpiresAt.value = null
            errorMessage.value = ''
        }

        // session หมดอายุหลังจาก logout อัตโนมัติ
        const validateSession = () => {
            if (isAuthenticated.value) return true
            if (accessToken.value) logout()
            return false    
        }

        const login = async (username, password) => {
            loading.value = true
            errorMessage.value = ''
            try {
                const found = await findUserByUsername(username.trim())
                if (!found || found.password !== password) {
                    throw new Error('Username หรือ Password ไม่ถูกต้อง')
                }
                startSession(found)
            } catch (error) {
                errorMessage.value = error.message
                throw error
            } finally {
                loading.value = false
            }
        }

        const register = async ({ name, username, password }) => {
            loading.value = true
            errorMessage.value = ''
            try {
                // เช็ค username ว่ามีแล้วไหม
                if (await findUserByUsername(username)) {
                    throw new Error('Username นี้ถูกใช้แล้ว')
                }
                // Post user ใหม่ลงใน users
                const { data } = await createUser({
                    name,
                    username,
                    password,
                    role: 'user', // ถ้าสมัคร Admin ต้องแก้ไขใน db.json 
                    // สร้างรูปโปรไฟล์ (avatar) อัตโนมัติแบบโอเพนซอร์ส เรียกผ่าน URL ได้เลย
                    avatar: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(username)}`,
                    createdAt: new Date().toISOString(),
                })
                startSession(data) // สมัครแล้ว Login ให้เลย
            } catch (error) {
                errorMessage.value = error.message
                throw error
            } finally {
                loading.value = false
            }
        }

        // เช็คว่าตอนเปิดแอปนั้น บัญชีที่ login ค้างไว้มีอยู่จริงไหม
        const checkAuth = async () => {
            if (!validateSession()) return false // ไม่มี session/หมดอายุ
            try {
                const { data } = await getUserById(userId.value)
                user.value = withoutPassword(data) // อัปเดตข้อมูลล่าสุดจาก API
                return true
            } catch {
                logout() // หา user ไม่เจอ/ user ถูกลบ -> ออกจากระบบ
                return false
            }
        }

        const updateProfile = async (changes) => {
            // ถ้าเปลี่ยน username ต้องขึ้นว่าไม่ซ้ำคนอื่น
            if (changes.username && changes.username !== user.value.username) {
                const taken = await findUserByUsername(changes.username)
                if (taken) throw new Error('Username นี้ถูกใช้แล้ว')
            }
        
            const { data: current } = await getUserById(userId.value) // ข้อมูลเต็มมีรหัสผ่าน
            const { data } = await updateUser(userId.value, { ...current, ...changes }) // ค่าเดิม + ค่าที่แก้
            user.value = withoutPassword(data) // อัปเดต store (ตัด Password ออก)
        }

        // เช็กรหัสผ่านกับ API 
        const verifyPassword = async (password) => {
            const { data } = await getUserById(userId.value)
            return data.password === password
        }

        // เปลี่ยนรหัสผ่าน (ต้องใส่รหัสเดิมให้ถูกก่อน)
        const changePassword = async (currentPassword, newPassword) => {
            if (!(await verifyPassword(currentPassword))) {
                throw new Error('รหัสผ่านปัจจุบันไม่ถูกต้อง')
            }
            await updateProfile ({ password: newPassword })
        }

        // ลบบัญชีแล้วออกจากระบบ
        const deleteAccount = async () => {
            await deleteUser(userId.value)
            logout()
        }

        return {
            user,
            accessToken,
            sessionExpiresAt,
            loading,
            errorMessage,
            isAuthenticated,
            userId,
            role,
            isAdmin,
            displayName,
            login,
            logout,
            validateSession,
            register,
            checkAuth,
            updateProfile,
            verifyPassword,
            changePassword,
            deleteAccount,
        }
    },

    // เก็บ 3 ค่านี้ลงใน LocalStorage -> Refresh แล้วยัง login อยู่
    {
        persist: { pick: ['user', 'accessToken', 'sessionExpiresAt']}
    },
)