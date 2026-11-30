<template>
    <q-page class="q-pa-md q-pa-md-lg">
        <div class="page-container">

            <!-- ปุ่มกลับ -->
             <q-btn
             flat
             no-caps
             icon="arrow_back"
             label="กลับ"
             class="q-mb-md"
             :to="{ name: 'villas' }"></q-btn>

             <!-- Loading -->
              <div v-if="villaStore.loading" class="flex flex-center q-py-xl">
                <q-spinner-dots color="primary" size="48px"></q-spinner-dots>
              </div>

              <!-- ไม่พบ -->
               <div v-else-if="!villa" class="text-center text-grey-7 q-py-xl">
                <div class="text-h6">{{ villaStore.errorMessage }}</div>
               </div>

               <!-- แสดงรายละเอียด (ซ้าย=รูป, ขวา=ข้อมูล) -->
                <div v-else class="row q-col-gutter-lg">
                    <div class="col-12 col-md-7">
                        <q-img :src="villa.image" :ratio="4 / 3" class="rounded-lg"></q-img>
                    </div>

                    <div class="col-12 col-md-5">
                        <div class="text-h4 font-display">{{ villa.name }}</div>
                        <div class="text-grey-7 q-mb-md"><q-icon name="place"/>{{ villa.location }}</div>

                        <div class="text-h4 text-primary text-weight-bold q-mb-md">
                            ฿{{ villa.price.toLocaleString() }} <span class="text-body1 text-grey-7">/ คืน</span>
                        </div>

                        <!-- ตารางข้อมูล -->
                         <q-list bordered separator class="rounded-borders q-mb-md">
                            <q-item>
                                <q-item-section>ห้องนอน</q-item-section>
                                <q-item-section side>{{ villa.bedrooms }} ห้อง</q-item-section>
                            </q-item>
                            <q-item>
                                <q-item-section>รองรับ</q-item-section>
                                <q-item-section side>{{ villa.guests }} คน</q-item-section>
                            </q-item>
                            <q-item>
                                <q-item-section>สระว่ายน้ำ</q-item-section>
                                <q-item-section side>{{ villa.pool ? 'มี' : 'ไม่มี' }}</q-item-section>
                            </q-item>
                            <q-item>
                                <q-item-section>คะแนน</q-item-section>
                                <q-item-section side>⭐ {{ villa.rating }}</q-item-section>
                            </q-item>
                            <q-item>
                                <q-item-section>เจ้าของ</q-item-section>
                                <q-item-section side>{{ villa.ownerName }}</q-item-section>
                            </q-item>
                         </q-list>

                         <p style="white-space: pre-line">{{ villa.description }}</p>

                         <q-btn
                         v-if="villaStore.canManage(villa)"
                         unelevated
                         no-caps
                         color="primary"
                         icon="edit"
                         label="แก้ไข"
                         @click="dialogOpen = true"></q-btn>
                    </div>
                </div>
        </div>

        <VillaFormDialog v-model="dialogOpen" :villa="villa" :loading="villaStore.saving" @submit="onSubmit"/>

    </q-page>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useVillaStore } from '@/stores/villaStore'
import VillaFormDialog from '@/components/VillaFormDialog.vue';

// id มาจาก url /villas (เพราะ routes.js ตั้ง props: true)
const props = defineProps ({
    id: { type: String, required: true }
})

const $q = useQuasar()
const villaStore = useVillaStore()
const dialogOpen = ref(false)
const villa = computed(() => villaStore.currentVilla)

// โหลดวิลล่าตาม id (immediate = โหลดตอนเปิดหน้าทันที และโหลดใหม่ถ้า id เปลี่ยน)
watch (
    () => props.id,
    (id) => villaStore.fetchVillaById(id),
    { immediate: true }
)

// บันทึกการแก้ไข
const onSubmit = async (form) => {
    try {
        await villaStore.editVilla(villa.value, form)
        $q.notify({ type: 'positive', message: 'แก้ไขวิลล่าสำเร็จ' })
        dialogOpen.value = false
    } catch (error) {
        $q.notify({ type: 'negative', message: 'บันทึกไม่สำเร็จ ' + error.message })
    }
}

</script>