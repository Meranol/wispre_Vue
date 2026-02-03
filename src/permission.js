import router from './router'
import store from './store'
import { getToken } from '@/utils/auth' // 获取 token 方法
import NProgress from 'nprogress' // 页面顶部进度条
import 'nprogress/nprogress.css'
import { ElMessage } from 'element-plus' // Element Plus 消息提示

NProgress.configure({ showSpinner: false }) // 不显示旋转圈

// 白名单，不需要登录即可访问
const whiteList = ['/login', '/404']

// 路由守卫
router.beforeEach(async (to, from, next) => {
  NProgress.start()

  const token = getToken() // 获取 token

  if (token) {
    if (to.path === '/login') {
      // 已登录，访问 login 重定向到首页
      next({ path: '/' })
      NProgress.done()
    } else {
      // 判断用户信息是否已拉取
      const hasRoles = store.getters.roles && store.getters.roles.length > 0

      if (!hasRoles) {
        try {
          // 拉取用户信息
          const { roles } = await store.dispatch('GetInfo')
          // 根据角色生成动态路由
          const accessRoutes = await store.dispatch('GenerateRoutes', { roles })
          // 动态添加可访问路由
          accessRoutes.forEach(r => router.addRoute(r))
          // 确保 addRoute 完成后再进入页面
          next({ ...to, replace: true })
        } catch (err) {
          // 拉取用户信息失败，退出登录
          await store.dispatch('LogOut')
          ElMessage.error(err || '登录过期，请重新登录')
          next({ path: '/login', query: { redirect: to.fullPath } })
          NProgress.done()
        }
      } else {
        next()
      }
    }
  } else {
    // 未登录
    if (whiteList.includes(to.path)) {
      next()
    } else {
      next({ path: '/login', query: { redirect: to.fullPath } })
      NProgress.done()
    }
  }
})

router.afterEach(() => {
  NProgress.done()
})
