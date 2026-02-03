import { createRouter, createWebHistory } from 'vue-router'
import Layout from '@/layout/index.vue'
import Login from '@/views/login.vue'

const routes = [
    {
        path: '/login',
        component: Login,
        meta: { hidden: true }
    },
    {
        path: '/',
        component: Layout,
        redirect: '/index', // ✅ 默认进入首页
        children: [
            {
                path: 'index',
                component: () => import('@/views/index.vue'),
                meta: { title: '数据中心' }
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

router.beforeEach((to, from, next) => {
    const token = localStorage.getItem('token')
    if(to.path!=='/login'&&!token){
        next('/login')
    }else if(to.path==='/login' &&token){
        next('/')
    }else{
        next()
    }
})

export default router
