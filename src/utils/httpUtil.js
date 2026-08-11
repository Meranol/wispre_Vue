import axios from "axios";
import { ElMessage, ElMessageBox, ElNotification } from "element-plus";
import router from "../router";

/* ================= 基础地址 ================= */
export const BASE_URL = "http://localhost:8089";

/* ================= 创建实例 ================= */
const service = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

/* ================= 读取 Token ================= */
function getToken() {
  return localStorage.getItem("token");
}

function removeToken() {
  localStorage.removeItem("token");
}

/* ================= 请求拦截器 ================= */
service.interceptors.request.use(
  (config) => {
    // 默认需要 token
    const needToken = config.headers?.needToken !== false;

    if (needToken) {
      const token = getToken();
      if (token) {
        config.headers["Authorization"] = "Bearer " + token;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* ================= 响应拦截器 ================= */
service.interceptors.response.use(
  (response) => {
    const res = response.data;
    const code = res.code || 200;

    // 登录过期
    if (code === 401) {
      ElMessageBox.confirm(
        "登录状态已过期，请重新登录",
        "系统提示",
        {
          confirmButtonText: "重新登录",
          cancelButtonText: "取消",
          type: "warning",
        }
      ).then(() => {
        removeToken();
        router.push("/login");
      });

      return Promise.reject("Unauthorized");
    }

    // 服务器异常
    if (code === 500) {
      ElMessage.error(res.msg || "服务器异常");
      return Promise.reject(res.msg);
    }

    // 其他业务错误
    if (code !== 200) {
      ElNotification.error({
        title: res.msg || "请求错误",
      });
      return Promise.reject(res.msg);
    }

    // 成功直接返回 data
    return res.data;
  },
  (error) => {
    let message = error.message;

    if (message.includes("Network Error"))
      message = "后端接口连接异常";
    else if (message.includes("timeout"))
      message = "接口请求超时";
    else if (message.includes("401"))
      message = "未授权，请重新登录";

    ElMessage.error(message);

    return Promise.reject(error);
  }
);

/* ================= GET 封装 ================= */
export function Get(url, params = {}, needToken = true) {
  return service.get(url, {
    params,
    headers: {
      needToken,
    },
  });
}

/* ================= POST 封装 ================= */
export function Post(
  url,
  params = {},
  needToken = true,
  isJson = true
) {
  let data;

  if (isJson) {
    data = params;
  } else {
    data = new FormData();
    Object.keys(params).forEach((key) => {
      data.append(key, params[key]);
    });
  }

  return service.post(url, data, {
    headers: {
      needToken,
    },
  });
}

export default service;
