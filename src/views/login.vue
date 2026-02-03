<template>
  <div class="login-container">
    <div class="login-box">
      <h2 class="title">
        {{ isLogin ? "系统登录" : "用户注册" }}
      </h2>

      <!-- ================= 登录表单 ================= -->
      <el-form v-if="isLogin" ref="formRef" :model="form" :rules="rules">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="账号" />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="密码"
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

      <!-- ================= 注册表单 ================= -->
      <el-form
        v-else
        ref="registerRef"
        :model="registerForm"
        :rules="registerRules"
      >
        <el-form-item prop="username">
          <el-input v-model="registerForm.username" placeholder="账号" />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="密码"
          />
        </el-form-item>

        <el-form-item prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="确认密码"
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

const router = useRouter();

/* ================= 通用状态 ================= */
const loading = ref(false);
const isLogin = ref(true);

/* ================= 登录 ================= */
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
  if (!formRef.value) return;

  formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;

    try {
      // 使用拦截器返回的 res.data
      const res = await Post("/user/login", form, false, true);

      if (res) {
        // 登录成功 → 弹提示
        ElMessage.success("成功登录");

        // 存储 token 和用户名
        localStorage.setItem("token", res.token);
        localStorage.setItem("username", res.username);

        // 延迟跳转，保证消息显示
        setTimeout(() => {
          router.push("/");
        }, 300);
      }
    } finally {
      loading.value = false;
    }
  });
};

/* ================= 注册 ================= */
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
  if (!registerRef.value) return;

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
        // 注册成功 → 弹提示并回到登录页
        ElMessage.success("注册成功，请登录");
        switchToLogin();
      }
    } finally {
      loading.value = false;
    }
  });
};

/* ================= 切换 ================= */
const switchToRegister = () => {
  isLogin.value = false;
};

const switchToLogin = () => {
  isLogin.value = true;
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: #f0f2f5;
}

.login-box {
  width: 320px;
  padding: 24px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}

.title {
  text-align: center;
  margin-bottom: 20px;
}

.login-btn {
  width: 100%;
}

.register-wrapper {
  margin-top: 12px;
  text-align: center;
}
</style>
