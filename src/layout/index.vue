<template>
  <div class="logout-container">
    <!-- 退出登录按钮 -->
    <el-button type="danger" @click="handleLogout">
      退出登录
    </el-button>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()

const handleLogout = () => {
  // 弹出确认框
  ElMessageBox.confirm(
    '确定要退出登录吗？',
    '退出登录',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    // 清除本地存储 token、用户名等
    localStorage.removeItem('token')
    localStorage.removeItem('username')

    // 弹出提示
    ElMessage.success('已退出登录')

    // 跳转到登录页
    router.push('/login')
  }).catch(() => {
    // 取消退出
    ElMessage.info('已取消退出')
  })
}
</script>

<style scoped>
.logout-container {
  display: flex;
  justify-content: flex-end; /* 按钮靠右 */
  padding: 16px;
}
</style>
