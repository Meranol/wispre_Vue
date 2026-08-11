<template>
  <!-- 背景特效 -->
  <UnderFireEffect ref="effectRef" />

  <!-- 登录区域 -->
  <div class="login-container">
    <div class="login-box">
      <h2 class="title">
        {{ isLogin ? "系统登录" : "用户注册" }}
      </h2>

      <!-- 登录表单 -->
      <el-form v-if="isLogin" ref="formRef" :model="form" :rules="rules">
        <el-form-item prop="username">
          <el-input
            v-model="form.username"
            placeholder="账号"
            @focus="triggerEffect"
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="密码"
            @focus="triggerEffect"
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-button
          type="primary"
          :loading="loading"
          class="login-btn"
          @click="handleLogin"
        >
          登录
        </el-button>

        <div class="register-wrapper">
          <el-link type="primary" :underline="false" @click="switchToRegister">
            没有账号？去注册
          </el-link>
        </div>
      </el-form>

      <!-- 注册表单 -->
      <el-form
        v-else
        ref="registerRef"
        :model="registerForm"
        :rules="registerRules"
      >
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            placeholder="账号"
            @focus="triggerEffect"
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="密码"
            @focus="triggerEffect"
          />
        </el-form-item>

        <el-form-item prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="确认密码"
            @focus="triggerEffect"
          />
        </el-form-item>

        <el-button
          type="primary"
          :loading="loading"
          class="login-btn"
          @click="handleRegister"
        >
          注册
        </el-button>

        <div class="register-wrapper">
          <el-link type="primary" :underline="false" @click="switchToLogin">
            已有账号？去登录
          </el-link>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { Post } from "@/utils/httpUtil";
import { ElMessage } from "element-plus";
import UnderFireEffect from "@/components/UnderFireEffect.vue";

const router = useRouter();
const loading = ref(false);
const isLogin = ref(true);

/* 🔥 关键：拿到特效组件实例 */
const effectRef = ref(null);

const triggerEffect = () => {
  effectRef.value?.triggerBurst();
};

/* 登录逻辑 */
const formRef = ref(null);
const form = reactive({
  username: "",
  password: "",
});

const rules = {
  username: [{ required: true, message: "请输入账号", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
};

const handleLogin = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    loading.value = true;

    try {
      const res = await Post("/user/login", form, true, true);
if (res) {
  ElMessage.success("成功登录");
  localStorage.setItem("token", res.token); // 这里要确保 res.token 有值
  localStorage.setItem("username", res.username);
  localStorage.setItem("userCode", res.userCode);
  localStorage.setItem("avatarUrl", res.avatarUrl); // 一定是 res.avatarUrl
  router.push('/'); // 直接跳转首页
}
    } catch (err) {
      console.error(err);
    } finally {
      loading.value = false;
    }
  });
};

/* 注册逻辑 */
const registerRef = ref(null);
const registerForm = reactive({
  username: "",
  password: "",
  confirmPassword: "",
});

const registerRules = {
  username: [{ required: true, message: "请输入账号", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
  confirmPassword: [{ required: true, message: "请确认密码", trigger: "blur" }],
};

const handleRegister = () => {
  registerRef.value.validate(async (valid) => {
    if (!valid) return;

    if (registerForm.password !== registerForm.confirmPassword) {
      ElMessage.error("两次密码不一致");
      return;
    }

    loading.value = true;

    try {
      const res = await Post("/user/register", registerForm, false, true);
      if (res) {
        ElMessage.success("注册成功，请登录");
        isLogin.value = true;
      }
    } finally {
      loading.value = false;
    }
  });
};

const switchToRegister = () => (isLogin.value = false);
const switchToLogin = () => (isLogin.value = true);
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: transparent;
  position: relative;
  z-index: 10;
}

.login-box {
  width: 320px;
  padding: 24px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 10px;
  backdrop-filter: blur(10px);
  box-shadow: 0 0 20px rgba(0, 255, 100, 0.4);
  color: #00ff66;
}

.title {
  text-align: center;
  margin-bottom: 20px;
  color: #00ff66;
}

.login-btn {
  width: 100%;
  margin-top: 10px;
}

.register-wrapper {
  margin-top: 12px;
  text-align: center;
}
</style>