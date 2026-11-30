<template>
    <q-page class="q-pa-md q-pa-md-lg">
        <div class="page-container">

        <div class="row items-end q-mb-md">
            <div class="col">
                <!-- หัวข้อ -->
                <div class="text-overline text-primary">สวัสดี, {{ authStore.displayName }}</div>
                <div class="text-h4 font-display">วิลล่าทั้งหมด</div>
                <div class="text-grey-7">ทั้งหมด {{ villaStore.totalVillas }} แห่ง</div>
            </div>

            <!-- ปุ่มเฉพาะแอดมิน -->
            <q-btn
            v-if="authStore.isAdmin"
            unelevated
            no-caps
            color="primary"
            icon="add"
            label="เพิ่มวิลล่า"
            @click="openCreate">
            </q-btn>
        </div>

             <!-- ค้นหา -->
             <q-input v-model="villaStore.search" dense outlined clearable placeholder="ค้นหาชื่อหรือที่ตั้ง" class="q-mb-lg">
                <template #prepend><q-icon name="search"/></template>
             </q-input>

             <!-- 1. Loading -->
             <div v-if="villaStore.loading" class="flex flex-center q-py-xl">
                <q-spinner-dots color="primary" size="48px"></q-spinner-dots>
             </div>

             <!-- 2. Error -->
             <q-banner v-else-if="villaStore.errorMessage" rounded class="bg-red-1 text-negative">
                {{ villaStore.errorMessage }}
             </q-banner>
 
             <!-- 3. Empty -->
             <div v-else-if="villaStore.filteredVillas.length  === 0" class="text-center text-grey-7 q-py-xl">
                <q-icon name="travel_explore" size="64px"></q-icon>
                <div class="text-h6 q-mt-sm">ไม่พบวิลล่า</div>
             </div>

             <!-- 4. Success -->
              <div v-else class="row q-col-gutter-lg">
                <div 
                v-for="villa in villaStore.filteredVillas" 
                :key="villa.id" 
                class="col-12 
                col-sm-6 col-md-4">
                    
                <VillaCard 
                :villa="villa" 
                :can-manage="villaStore.canManage(villa)"
                @view="goToDetail"
                @edit="openEdit"
                @delete="confirmDelete"
                />
                </div>
              </div>
        </div>

        <VillaFormDialog
            v-model="dialogOpen"
            :villa="editingVilla"
            :loading="villaStore.saving"
            @submit="onSubmit"/>

    </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/authStore'
import { useVillaStore } from '@/stores/villaStore'
import VillaCard from '@/components/VillaCard.vue';
import VillaFormDialog from '@/components/VillaFormDialog.vue';


const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()
const villaStore = useVillaStore()

const dialogOpen = ref(false)
const editingVilla = ref(null)

onMounted(() => villaStore.fetchVillas())

// เปิด -> เปิดหน้ารายละเอียด
const goToDetail = (villa) => {
    router.push({ name: 'villa-detail', params: { id: villa.id } })
}

// เปิดฟอร์มเพิ่ม (ฟอร์มว่าง)
const openCreate = () => {
    editingVilla.value = null
    dialogOpen.value = true
}

// เปิดฟอร์มแก้ไข
const openEdit = (villa) => {
    editingVilla.value = villa
    dialogOpen.value = true
}

// ฟอร์มกดบันทึก เพิ่ม/แก้ไขตามโหมด
const onSubmit = async (form) => {
    try {
        if (editingVilla.value) {
            await villaStore.editVilla(editingVilla.value, form)
            $q.notify({ type: 'positive', message: 'แก้ไขวิลล่าสำเร็จ' })
        } else {
            await villaStore.addVilla(form)
            $q.notify({ type: 'positive', message: 'เพิ่มวิลล่าสำเร็จ' })
        }
        dialogOpen.value = false
    } catch (error) {
        $q.notify({ type: 'negative', message: 'บันทึกไม่สำเร็จ ' + error.message })
    }
}

// ถามยืนยันก่อนลบ
const confirmDelete = (villa) => {
    $q.dialog({
        title: 'ลบวิลล่า',
        message: `ต้องการลบ "${villa.name}" ใช่หรือไม่`,
        cancel: true,
        persistent: true,
    }) .onOk(async () => {
        try {
            await villaStore.removeVilla(villa.id)
            $q.notify({ type: 'positive', message: 'ลบวิลล่าสำเร็จ' })
        } catch (error) {
            $q.notify({ type: 'negative', message: 'ลบวิลล่าไม่สำเร็จ ' + error.message })
        }
    })
}

</script>