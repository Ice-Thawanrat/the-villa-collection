import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getVillas, getVillaById, createVilla, updateVilla, deleteVilla } from '@/services/villa.service'
import { useAuthStore } from './authStore'

export const useVillaStore = defineStore('villa', () => {
    // State
    const villas = ref ([]) // วิลล่าทั้งหมดจาก api
    const currentVilla = ref(null) // หลังที่กำลังดู (หน้ารายละเอียด)
    const loading = ref(false)
    const saving = ref(false)
    const errorMessage = ref('')
    const search = ref('') 

    //  Getters
    const totalVillas = computed(() => villas.value.length)

    // กรองด้วยคำค้นหา
    const filteredVillas = computed(() => {
        const keyword = search.value.trim().toLowerCase()
        if(!keyword) return villas.value
        return villas.value.filter(
            (villa) => 
                villa.name.toLowerCase().includes(keyword) || villa.location.toLowerCase().includes(keyword),
        )
    })

    // Action
    // Get /villas
    const fetchVillas = async () => {
        loading.value = true
        errorMessage.value = ''
        try {
            const { data } =await getVillas()
            villas.value = data
        } catch (error) {
            errorMessage.value = 'โหลดข้อมูลวิลล่าไม่ได้: ' + error.message
        } finally {
            loading.value = false
        }
    }

    // Get /villas/:id
    const fetchVillaById = async (id) => {
        loading.value = true
        errorMessage.value = ''
        currentVilla.value = null

        try{
            const { data } = await getVillaById(id)
            currentVilla.value = data
        } catch {
            errorMessage.value = 'ไม่พบวิลล่านี้'
        } finally {
            loading.value = false
        }
    }

    // เช็กสิทธิ์ แก้ไข/ลบได้เฉพาะเจ้าของหรือแอดมิน
    const canManage = (villa) => {
        const authStore = useAuthStore()
        return authStore.isAdmin || String(villa.ownerId) === String(authStore.userId)
    }

    // แปลงค่าจากฟอร์มให้ถูกชนิด (เช่น ส่งมาเป็นข้อความ แปลงเป็นตัวเลข)
    const toVillaData = (form) => ({
        name: form.name.trim(),
        location: form.location.trim(),
        description: form.description?.trim() || '',
        image: form.image?.trim() || '',
        price: Number(form.price),
        bedrooms: Number(form.bedrooms),
        guests: Number(form.guests),
        rating: Number(form.rating) || 0,
        pool: Boolean(form.pool),
    })

    // Post /villas เพิ่มได้เฉพาะแอดมิน
    const addVilla = async (form) => {
        const authStore = useAuthStore()
        if (!authStore.isAdmin) {
            throw new Error('เฉพาะ Admin เท่านั้นที่เพิ่มวิลล่าได้')
        }

        saving.value = true
        try {
            const villaData = toVillaData(form) // แปลงค่าจากฟอร์มก่อน

            const { data } = await createVilla({
                name: villaData.name,
                location: villaData.location,
                description: villaData.description,
                image: villaData.image,
                price: villaData.price,
                bedrooms: villaData.bedrooms,
                guests: villaData.guests,
                rating: villaData.rating,
                pool: villaData.pool,

                // ข้อมูลเจ้าของ (ไม่ได้มาจากฟอร์ม)
                ownerId: String(authStore.userId),
                ownerName: authStore.displayName,
                createdAt: new Date().toISOString(),
            })
            villas.value.push(data) // เพิ่มลงรายการ -> การ์ดใหม่เพิ่มทันที
        } finally {
            saving.value = false
        }
    }

    // Put /villas แก้ไข
    const editVilla = async (villa, form) => {
        saving.value = true
        try {

            // {...villa, ...ข้อมูลใหม่ } = เก็บค่าเดิม (ownerId, createAt) แล้วทับค่าด้วยค่าที่แก้
            const { data } = await updateVilla(villa.id, {...villa, ...toVillaData(form)})
            const index = villas.value.findIndex((v) => v.id === villa.id)
            if (index !== -1) villas.value[index] = data // อัปเดตค่าในรายการ
            if (currentVilla.value?.id === villa.id) currentVilla.value = data // อัปเดตหน้ารายละเอียด
        } finally {
            saving.value = false
        }
    }

    // Delete /villas
    const removeVilla = async (id) => {
        await deleteVilla(id)
        villas.value = villas.value.filter((v) => v.id !== id)
    }

    // ลบวิลล่าทั้งหมดของ user (ใช้ตอนลบบัญชี)
    const removeVillaByOwner = async (ownerId) => {
        const { data } = await getVillas() // โหลดจาก api ล่าสุด
        const mine = data.filter((v) => String(v.ownerId) === String(ownerId))
        for (const v of mine) {
            await deleteVilla(v.id) // ลบทีละหลัง
        }
        villas.value = villas.value.filter((v) => String(v.ownerId) !== String(ownerId))
    }

    // ล้างข้อมูล (ตอน Logout)
    const reset = () => {
        villas.value = []
        currentVilla.value = null
        search.value = ''
        errorMessage.value = ''
    }

    return {
        villas,
        currentVilla,
        loading,
        saving,
        errorMessage,
        search,
        totalVillas,
        filteredVillas,
        fetchVillas,
        fetchVillaById,
        canManage,
        addVilla,
        editVilla,
        removeVilla,
        removeVillaByOwner,
        reset,
    }
})