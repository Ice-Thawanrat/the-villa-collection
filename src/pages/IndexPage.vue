<template>
    <q-page class="q-pa-lg">
        <div class="text-overline text-primary">สวัสดี, {{ authStore.displayName }}</div>
        <div class="text-h4 font-display">วิลล่าทั้งหมด</div>
        <div class="text-grey-7 q-mb-md">ทั้งหมด {{ villaStore.totalVillas }} แห่ง</div>

        <q-input v-model="villaStore.search" dense outlined clearable placeholder="ค้นหาชื่อหรือที่ตั้ง" class="q-mb-md">
            <template #prepend><q-icon name="search"/></template>
        </q-input>
        
        <q-spinner-dots v-if="villaStore.loading" color="primary" size="40px"></q-spinner-dots>
        <q-banner v-else-if="villaStore.errorMessage" class="bg-red-1 text-negative">{{ villaStore.errorMessage }}</q-banner>
        <div v-else class="row q-col-gutter-lg">
            <div v-for="villa in villaStore.filteredVillas" :key="villa.id" class="col-12 col-sm-6 col-md-4">
                <VillaCard :villa="villa" @view="goToDetail"/>
            </div>
        </div>
    </q-page>
</template>

<script setup>
import { onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/authStore'
import { useVillaStore } from '@/stores/villaStore'
import VillaCard from '@/components/VillaCard.vue'

const $q = useQuasar()
const authStore = useAuthStore() // ใช้แสดงชื่อเมื่อทักทาย
const villaStore = useVillaStore()

onMounted(() => villaStore.fetchVillas())

const goToDetail = (villa) => {
    $q.notify({ message: `กดการ์ด: ${villa.name}` })
}

</script>