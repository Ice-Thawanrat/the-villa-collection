<template>
    <q-layout view="hHh lpR fFf">
        <q-header bordered :class="themeStore.isDark ? 'bg-dark' : 'bg-white text-dark'">
            <q-toolbar>
                <!-- Logo คลิกแล้วกลับไปหน้าแรก-->
                 <router-link :to="{ name: 'villas' }" class="row items-center no-wrap brand">
                    <q-icon name="cottage" color="primary" size="28px" class="q-mr-sm"></q-icon>
                    <span class="text-h6 font-display">The Villa Collection</span>
                 </router-link>

                 <q-space></q-space>

                 <!-- นำทางไป หน้า villas (ไอคอนบานในแถบ Nav) -->
                  <q-tabs shrink stretch no-caps active-color="primary" indicator-color="primary">
                    <q-route-tab :to="{ name: 'villas' }" exact icon="holiday_village"></q-route-tab>
                    <q-route-tab :to="{ name: 'settings' }" icon="settings"></q-route-tab>
                  </q-tabs>

                  <!-- ปุ่มสลับธีม -->
                  <q-btn
                  flat
                  round
                  class="q-ml-sm"
                  :icon="themeStore.isDark ? 'light_mode' : 'dark_mode'"
                  @click="themeStore.toggleTheme()"></q-btn>

                <!-- Profile + Menu user -->
                 <q-btn flat round class="q-ml-sm">
                    <q-avatar size="34px">
                        <img :src="authStore.user?.avatar" alt="avatar"/>
                    </q-avatar>

                    <q-menu anchor="bottom right" self="top right">
                        <q-list style="min-width: 200px">
                            <q-item>
                                <q-item-section>
                                    <q-item-label class="text-weight-medium">{{ authStore.displayName }}</q-item-label>
                                    <q-item-label caption>@{{ authStore.user?.username }}</q-item-label>
                                </q-item-section>
                                <q-item-section side>
                                    <q-badge 
                                    :color="authStore.isAdmin ? 'secondary' : 'primary'"
                                    :label="authStore.role"></q-badge>
                                </q-item-section>
                            </q-item>

                            <q-separator/>

                            <q-item v-close-popup clickable class="text-negative" @click="onLogout">
                                <q-item-section avatar><q-icon name="logout"/></q-item-section>
                                <q-item-section>ออกจากระบบ</q-item-section>
                            </q-item>
                        </q-list>
                    </q-menu>
                 </q-btn>
            </q-toolbar>
        </q-header>

        <q-page-container>
            <router-view/>
        </q-page-container>
    </q-layout>
</template>

<script setup>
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

// Logout พร้อมหน้าต่างยืนยัน
const onLogout = () => {
    $q.dialog({
        title: 'ออกจากระบบ',
        message: 'ต้องการออกจากระบบหรือไม่?',
        cancel: true,
        persistent: true,
    }).onOk(() => {
        authStore.logout()
        villaStore.reset()
        $q.notify({ type: 'positive', message: 'ออกจากระบบสำเร็จ' })
        router.replace({ name: 'sign-in' })
    })
}

</script>

<style scoped>
.brand {
    text-decoration: none;
    color: inherit;
}
</style>