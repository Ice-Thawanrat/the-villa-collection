<template>
  <q-card flat bordered class="auth-card q-pa-md rounded-lg">
    <q-card-section class="text-center">
      <div class="text-h5 text-weight-bold">Sign up</div>
      <div class="text-grey-7">สร้างบัญชีใหม่</div>
    </q-card-section>

    <q-card-section>
      <q-form class="q-gutter-sm" @submit.prevent="onRegister">
        <q-input
          v-model="form.name"
          outlined
          label="ชื่อที่แสดง"
          :rules="[(val) => !!val.trim() || 'กรุณากรอกชื่อ']"
        ></q-input>

        <q-input
          v-model="form.username"
          outlined
          label="Username"
          hint="a-z, 0-9, _ ความยาว 4-20 ตัว"
          :rules="[(val) => /^[a-z0-9_]{4,20}$/.test(val) || 'รูปแบบ Username ไม่ถูกต้อง']"
        ></q-input>

        <q-input
          v-model="form.password"
          outlined
          type="password"
          label="Password"
          :rules="[(val) => val.length >= 6 || 'อย่างน้อย 6 ตัวอักษร']"
        ></q-input>

        <q-input
          v-model="form.confirmPassword"
          outlined
          type="password"
          label="ยืนยัน Password"
          :rules="[(val) => val === form.password || 'Password ไม่ตรงกัน']"
        ></q-input>

        <q-banner v-if="authStore.errorMessage" dense rounded class="bg-red-1 text-negative">{{
          authStore.errorMessage
        }}</q-banner>

        <q-btn
          type="submit"
          label="Sign up"
          color="secondary"
          unelevated
          no-caps
          size="lg"
          class="full-width q-mt-md"
          :loading="authStore.loading"
        ></q-btn>
      </q-form>
    </q-card-section>

    <q-card-section class="text-center q-pt-none"
      >มีบัญชีอยู่แล้ว?
      <router-link :to="{ name: 'sign-in' }" class="text-primary">เข้าสู่ระบบ</router-link>
    </q-card-section>
  </q-card>
</template>

<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/authStore'

const router = useRouter()
const $q = useQuasar()
const authStore = useAuthStore()

// เก็บค่าฟอร์มทั้งหมดไว้ใน object เดียว
const form = reactive({
  name: '',
  username: '',
  password: '',
  confirmPassword: '',
})

authStore.errorMessage = ''

const onRegister = async () => {
  try {
    await authStore.register({
      name: form.name.trim(),
      username: form.username,
      password: form.password,
    })
    $q.notify({ type: 'positive', message: 'สมัครสมาชิกสำเร็จ' })
    router.replace({ name: 'villas' })
  } catch {
    // ข้อความ error แสดงใน q-banner แล้ว
  }
}
</script>

<style scoped>
.auth-card {
  width: 100%;
  max-width: 420px;
}
</style>
