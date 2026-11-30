<template>
  <router-view />
</template>

<script setup>
import { useThemeStore } from '@/stores/themeStore'

// เปิดแอปมา ใช้ธีมที่ตั้งค่าไว้ล่าสุด
const themeStore = useThemeStore()
themeStore.applyTheme()


</script>