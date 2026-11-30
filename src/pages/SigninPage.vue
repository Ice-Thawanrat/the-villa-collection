<template>
    <q-card flat bordered class="auth-card q-pa-md rounded-lg">
        <q-card-section class="text-center">
            <div class="text-h5 text-weight-bold">Sign in</div>
            <div class="text-grey-7">เข้าสู่ระบบเพื่อดูวิลล่าทั้งหมด</div>
        </q-card-section>

        <q-card-section>
            <q-form class="q-gutter-md" @submit.prevent="onLogin">
                <q-input
                v-model="username"
                outlined
                label="Username"
                :rules="[(val) => !!val || 'กรุณากรอก Username']">
            <template #prepend>
                <q-icon name="person"></q-icon>
            </template>
            </q-input>

            <q-input
            v-model="password"
            outlined
            label="Password"
            :type="showPassword ? 'text' : 'password'"
            :rules="[(val) => !!val || 'กรุณากรอก Password']">
            
            <template #prepend><q-icon name="lock"/></template>
            <template #append>
                <q-icon
                :name="showPassword ? 'visibility_off' : 'visibility'"
                class="cursor-pointer"
                @click="showPassword = !showPassword"></q-icon>
            </template>
            </q-input>

            <q-banner 
            v-if="authStore.errorMessage" 
            dense
            rounded
            class="bg-red-1 text-negative">{{ authStore.errorMessage }}</q-banner>

            <q-btn 
            type="submit"
            label="Sign in"
            color="primary"
            unelevated
            no-caps
            size="lg"
            class="full-width"
            :loading="authStore.loading"></q-btn>
            </q-form>
        </q-card-section>
        
        <q-card-section class="text-center q-pt-none">
            ยังไม่มีบัญชี?
            <router-link :to="{ name: 'sign-up' }" class="text-primary">สมัครสมาชิก</router-link>
        </q-card-section>
    </q-card>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from "vue-router"
import { useQuasar } from "quasar"
import { useAuthStore } from "@/stores/authStore";

const router = useRouter()
const route = useRoute()
const $q = useQuasar()
const authStore = useAuthStore()

const username = ref('')
const password = ref('')
const showPassword = ref(false)

authStore.errorMessage = '' // ล้าง error เก่าตอนเปิดหน้า
const onLogin = async () => {
    try {
        await authStore.login(username.value, password.value)
        $q.notify({ type: 'positive', message: `สวัสดี ${authStore.displayName}` })

        // ถ้าถูก Route Guard พามาหน้านี้ ให้กลับไปหน้าเดิม
        router.replace(route.query.redirect || { name: 'villas' })
    } catch {
        // แสดง error ใน q-banner แล้ว
    }
}

</script>

<style scoped>
.auth-card {
    width: 100%;
    max-width: 400px;
}
</style>