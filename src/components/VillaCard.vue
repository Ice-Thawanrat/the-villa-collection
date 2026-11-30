<template>
    <!-- เมื่อกดการ์ด ส่ง view กลับไปยังหน้าแม่ -->
     <q-card flat bordered class="villa-card rounded-lg full-height column" @click="emit('view', villa)">
        <!--รูปวิลล่า  -->
        <q-img :src="villa.image" :ratio="16 / 10">
            <!-- โหลดไม่ได้จะแสดงไอคอนแทน -->
             <template #error>
                <div class="absolute-full flex flex-center bg-grey-4 text-grey-8">
                    <q-icon name="image_not_supported" size="32px"></q-icon>
                </div>
             </template>

             <q-chip 
             dense 
             color="white" 
             text-color="dark" 
             icon="star" 
             class="absolute-top-right 
             q-ma-sm">
            {{ villa.rating }}</q-chip>
        </q-img>

        <!-- ข้อมูลวิลล่า -->
        <q-card-section class="col">
            <div class="text-subtitle1 text-weight-bold ellipsis">{{ villa.name }}</div>
            <div class="text-caption text-grey-7"><q-icon name="place"/>{{ villa.location }}</div>
            <div class="text-caption text-grey-8 q-mt-xs">
                <q-icon name="bed"/> {{ villa.bedrooms }} ห้องนอน · <q-icon name="groups"/> {{ villa.guests }} คน
                <span v-if="villa.pool"> · <q-icon name="pool"/> สระว่ายน้ำ</span>
            </div> 
        </q-card-section>

        <q-separator/>

        <!-- ราคา -->
         <q-card-actions class="q-px-md">
            <span class="text-h6 text-primary text-weight-bold">฿{{ villa.price.toLocaleString() }}</span>
            <span class="text-caption text-grey-7 q-ml-xs">/ คืน</span>

            <q-space/>

            <!-- ปุ่มแก้/ลบ (เฉพาะเจ้าของ/แอดมิน) -->
             <template v-if="canManage">
                <q-btn flat round dense icon="edit" color="primary" @click.stop="emit('edit', villa)"></q-btn>
                <q-btn flat round dense icon="delete" color="negative" @click.stop="emit('delete', villa)"></q-btn>
             </template>
               
        </q-card-actions>
     </q-card>
</template>

<script setup>
// props รับข้อมูลจากหน้าแม่
defineProps({
    villa: { type: Object, required: true },
    canManage: { type: Boolean, default: false } //มีสิทธิ์แก้ไขหรือลบไหม
})

// emit ส่งสัญญาณกลับไปหน้าแม่
const emit = defineEmits(['view', 'edit', 'delete'])

</script>

<style scoped>
.villa-card {
    cursor: pointer;
    overflow: hidden;
    transition: transform 0.2s;
}

/* เมาส์ไปชีแล้วลอยขึ้น */
.villa-card:hover {
    transform: translateY(-4px);
}

</style>