<template>
    <q-layout view="hHh lpR fFf">
        <q-page-container>
            <q-page class="row">
                <!-- รูปด้านซ้าย -->
                 <div class="col-md-6 gt-sm auth-hero column justify-end q-pa-xl text-white">
                    <div class="text-h3 font-display q-mb-sm">The Villa Collection</div>
                    <div class="text-body1">รวมวิลล่าสำหรับวันพักผ่อนของคุณ</div>
                 </div>

                 <!-- ฝั่งขวา ใส่ข้อมูล -->
                 <div class="col-12 col-md-6 flex flex-center q-pa-md">
                    <router-view/>
                 </div>
            </q-page>
        </q-page-container>
    </q-layout>
</template>

<style scoped>
.auth-hero{
    min-height: 100vh;
    background: 
        linear-gradient(180deg, transparent 40%, rgba(0, 0, 0, 0.7)),
        url('/images/D03.jpg') center / cover no-repeat;
}
</style>