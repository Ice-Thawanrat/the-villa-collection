<template>
    <q-dialog :model-value="modelValue" persistent @update:model-value="emit('update:modelValue', $event)">
        <q-card class="form-card rounded-lg">

            <!-- หัวข้อ + ปุ่มปิด -->
             <q-card-section class="row items-center q-pb-none">
                <div class="text-h6">{{ isEdit ? 'แก้ไขวิลล่า' : 'เพิ่มวิลล่าใหม่' }}</div>
                <q-space/>
                <q-btn v-close-popup flat round dense icon="close" :disable="loading"></q-btn>
             </q-card-section>

             <q-form ref="formRef" @submit.prevent="onSubmit">
                <q-card-section class="q-gutter-sm scroll" style="max-height: 70vh;">
                    <!-- ตัวอย่างรูป แสดงเมื่อมีลิงก์รูป -->
                     <q-img v-if="form.image" :src="form.image" :ratio="16 / 9" class="rounded-borders q-mb-sm"/>
                     
                     <q-input v-model="form.name" outlined dense label="ชื่อวิลล่า"
                     :rules="[(v) => !!v?.trim() || 'กรุณากรอกชื่อวิลล่า']"></q-input>
                     <q-input v-model="form.location" outlined dense label="ที่ตั้ง"
                     :rules="[(v) => !!v?.trim() || 'กรุณากรอกที่ตั้ง']"></q-input>
                     <q-input v-model="form.image" outlined dense label="รูปภาพ"
                     hint="เช่น /images/pasak1.jpg หรือลิงก์รูปจากเว็บ"></q-input>

                     <!-- ตัวเลข 4 ช่อง จัดเป็น 2 คอลัมน์ -->
                      <div class="row q-col-gutter-sm">
                        <div class="col-6">
                            <q-input v-model.number="form.price" outlined dense type="number" label="ราคา/คืน"
                            :rules="[(v) => v > 0 || 'ต้องมากกว่า 0']"></q-input>
                        </div>
                        <div class="col-6">
                            <q-input v-model.number="form.rating" outlined dense type="number" step="0.1" label="คะแนน (0-5)"
                            :rules="[(v) => (v >= 0 && v <= 5) || 'คะแนน 0-5']"></q-input>
                        </div>
                        <div class="col-6">
                            <q-input v-model.number="form.bedrooms" outlined dense type="number" label="ห้องนอน"
                            :rules="[(v) => v >= 1 || 'อย่างน้อย 1']"></q-input>
                        </div>
                        <div class="col-6">
                            <q-input v-model.number="form.guests" outlined dense type="number" label="รองรับ (คน)"
                            :rules="[(v) => v >= 1 || 'อย่างน้อย 1']"></q-input>
                        </div>
                      </div>

                      <q-input v-model="form.description" outlined type="textarea" autogrow label="รายละเอียด"></q-input>
                      <q-toggle v-model="form.pool" label="มีสระว่ายน้ำ" color="primary"></q-toggle>
                </q-card-section>

                <!-- ปุ่มล่าง -->
                <q-card-actions align="right" class="q-pa-md">
                    <q-btn v-close-popup flat no-caps label="ยกเลิก" :disable="loading"></q-btn>
                    <q-btn type="submit" unelevated no-caps color="primary"
                    :label="isEdit ? 'บันทึกการแก้ไข' : 'เพิ่มวิลล่า'" 
                    :loading="loading"></q-btn>
                </q-card-actions>
             </q-form> 
        </q-card>
    </q-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

// Props จากหน้าแม่
const props = defineProps({
    modelValue: { type: Boolean, default: false },
    villa: { type: Object, default: null },
    loading: { type: Boolean, default: false },
})

// emit กลับไปหน้าแม่
const emit = defineEmits(['update:modelValue', 'submit'])

// ค่าเริ่มต้นของฟอร์มเปล่า
const emptyForm = () => ({
    name: '',
    location: '',
    image: '',
    price: null,
    bedrooms: 1,
    guests: 2,
    rating: 4.5,
    description: '',
    pool: false,
})

const formRef = ref(null)
const form = ref(emptyForm())
const isEdit = computed(() => !!props.villa) 

// ทุกครั้งที่เปิดหน้าต่าง: แก้ไข -> ข้อมูลเดิม / เพิ่ม -> ล้างฟอร์ม
watch(
    () => props.modelValue,
    (open) => {
        if (open) {
            form.value = props.villa ? { ...emptyForm(), ...props.villa } : emptyForm()
        }
    },
)

// กดบันทึกแล้วตรวจฟอร์มผ่านแล้วจะส่งไปให้แม่
const onSubmit = async () => {
    const valid = await formRef.value.validate()
    if (!valid) return
    emit('submit', { ...form.value })
}

</script>

<style scoped>
.form-card {
    width: 560px;
    max-width: 95vw;
}

</style>
