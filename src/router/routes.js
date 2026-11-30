// src/router/routes.js
const routes = [
    {
        path: '/',
        component: () => import('@/layouts/MainLayout.vue'),
        children: [
            { path: '',
                name: 'villas',
                component: () => import ('@/pages/VillaPage.vue'),
                meta: { requiresAuth: true },
            }, 
            { path: 'villas/:id',
                name: 'villa-detail',
                component: () => import ('@/pages/VillaDetailPage.vue'),
                props: true,
                meta: { requiresAuth: true },
                beforeEnter: (to) => /^\d+$/.test(to.params.id) || { name: 'villas'},
            }, 
            { path: 'settings',
                name: 'settings',
                component: () => import ('@/pages/SettingPage.vue'),
                meta: { requiresAuth: true }, 
            }, 
        ],        
    },
    {
        path: '/',
        component: () => import('@/layouts/AuthLayout.vue'),
        children: [
            { path: 'sign-in',
                name: 'sign-in',
                component: () => import ('@/pages/SigninPage.vue'),
                meta: { guestOnly: true },
            }, 
            { path: 'sign-up',
                name: 'sign-up',
                component: () => import ('@/pages/SignupPage.vue'),
                meta: { guestOnly: true },
            }, 
        ],
    },

    // 404
    {
        path: '/:catchAll(.*)*',
         component: () => import('@/pages/ErrorNotFound.vue')
    },
]

export default routes
