<template>
    <q-page class="q-pa-lg">
        <div class="settings-wrap">
            <div class="text-h4 font-display q-mb-lg">ตั้งค่า</div>

            <!-- ข้อมูลผู้ใช้ -->
             <q-card flat bordered class="q-mb-md">
                <q-card-section class="row items-center">
                    <q-avatar size="56px" class="q-mr-md"><img :src="authStore.user?.avatar"></q-avatar>
                    <div class="col">
                        <div class="text-h6">{{ authStore.displayName }}</div>
                        <div class="text-grey-7">@{{ authStore.user?.username }} · {{ authStore.role }}</div>
                    </div>
                </q-card-section>
             </q-card>

             <!-- แก้ไขชื่อ -->
              <q-card flat bordered class="q-mb-md">
                <q-card-section class="q-gutter-sm">
                    <div class="text-subtitle1 text-weight-bold">แก้ไขชื่อ</div>
                    <q-input v-model="name" outlined dense label="ชื่อที่แสดง"></q-input>
                    <q-btn unelevated no-caps color="primary" label="บันทึกชื่อ" @click="saveName"/>
                </q-card-section>
              </q-card>

              <q-card flat bordered class="q-mb-md">
                <q-card-section class="q-gutter-sm">
                    <div class="text-subtitle1 text-weight-bold">เปลี่ยนรหัสผ่าน</div>
                    <q-input v-model="currentPassword" outlined dense type="password" label="รหัสผ่านปัจจุบัน"></q-input>
                    <q-input v-model="newPassword" outlined dense type="password" label="รหัสผ่านใหม่"></q-input>
                    <q-btn unelevated no-caps color="primary" label="บันทึกรหัสผ่าน" @click="savePassword" />
                </q-card-section>
              </q-card>

              <!-- ธีม -->
               <q-card flat bordered>
                <q-card-section class="row items-center">
                    <div class="col">ธีมมืด</div>
                    <q-toggle :model-value="themeStore.isDark" @update:model-value="themeStore.setDark"></q-toggle>
                </q-card-section>

                <q-separator />

                <q-card-section class="q-gutter-sm">
                    <q-btn unelevated no-caps color="primary" icon="logout" label="Logout" @click="logout"></q-btn>
                    <q-btn outline no-caps color="negative" icon="delete" label="ลบบัญชี" @click="deleteAccount"/>
                </q-card-section>
               </q-card>
        </div>
    </q-page>
</template>


<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/authStore'
import { useThemeStore } from '@/stores/themeStore'
import { useVillaStore } from '@/stores/villaStore'

const router = useRouter()
const $q = useQuasar()
const authStore = useAuthStore()
const themeStore = useThemeStore()
const villaStore = useVillaStore()

const name = ref(authStore.user?.name || '')
const currentPassword = ref('')
const newPassword = ref('')

// แก้ชื่อ
const saveName = async () => {
    try {
        await authStore.updateProfile({ name: name.value.trim() })
        $q.notify({ type: 'positive', message: 'เปลี่ยนชื่อสำเร็จ' })
    } catch (error) {
        $q.notify({ type: 'negative', message: error.message })
    }
}

// เปลี่ยนรหัสผ่าน
const savePassword = async () => {
    if (newPassword.value.length < 6) {
        return $q.notify({ type: 'negative', message: 'รหัสผ่านอย่างน้อย 6 ตัว' })
    }
    try {
        await authStore.changePassword(currentPassword.value, newPassword.value)
        currentPassword.value = ''
        newPassword.value = ''
        $q.notify({ type: 'positive', message: 'เปลี่ยนรหัสผ่านสำเร็จ' })
    } catch (error) {
        $q.notify({ type: 'negative', message: error.message })
    }
}

// Logout
const logout = () => {
    authStore.logout()
    villaStore.reset()
    router.replace({ name: 'sign-in' })
}

// ลบบัญชี (ถามยืนยันก่อน)
const deleteAccount = () => {
    $q.dialog({
        title: 'ลบบัญชี',
        message: 'ต้องการลบบัญชีและวิลล่าทั้งหมดของคุณหรือไม่',
        cancel: true
    }).onOk(async () => {
        try {
            await villaStore.removeVillaByOwner(authStore.userId)
            await authStore.deleteAccount()
            villaStore.reset()
            router.replace({ name: 'sign-in' })
        } catch (error) {
            $q.notify({ type: 'negative', message: error.message })
        }
    })
}


</script>


<style scoped>
.settings-wrap {
    max-width: 600px;
    margin: 0 auto;
}

</style>