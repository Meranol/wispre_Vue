import axios from "axios";
import { ElMessage, ElMessageBox, ElNotification } from "element-plus";
import { getToken, removeToken } from "./token";
import router from "../router";
import errorCode from "./errorCode";

export const BASE_URL = "http://localhost:8089";

const service = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});



/*
我封装 Axios 的目的主要是统一管理接口请求
状态码处理和异常提示，让组件逻辑更干净
通过响应拦截器可以自动处理登录过期接口错误，以及统一弹出消息，
这样在组件里就不用重复写 try/catch同时还能灵活处理 token 或 FormData

*/


// // ===== 请求拦截器 =====
// service.interceptors.request.use(
//   (config) => {
//     const isToken = (config.headers || {}).isToken === false;

//     // 自动加 token
//     if (getToken() && !isToken) {
//       config.headers["Authorization"] = "Bearer " + getToken();
//     }

//     // GET 参数序列化
//     if (config.method === "get" && config.params) {
//       let url = config.url + "?";
//       Object.keys(config.params).forEach((key) => {
//         const val = config.params[key];
//         if (val !== null && val !== undefined) {
//           if (typeof val === "object") {
//             Object.keys(val).forEach((subKey) => {
//               url += `${encodeURIComponent(
//                 key + "[" + subKey + "]"
//               )}=${encodeURIComponent(val[subKey])}&`;
//             });
//           } else {
//             url += `${encodeURIComponent(key)}=${encodeURIComponent(val)}&`;
//           }
//         }
//       });
//       config.url = url.slice(0, -1);
//       config.params = {};
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// ===== 响应拦截器 =====
service.interceptors.response.use(
  (res) => {
    const code = res.data.code || 200;
    const msg = errorCode[code] || res.data.msg || errorCode["default"];

    if (code === 401) {
      ElMessageBox.confirm(
        "登录状态已过期，您可以继续留在该页面，或者重新登录",
        "系统提示",
        { confirmButtonText: "重新登录", cancelButtonText: "取消", type: "warning" }
      ).then(() => {
        removeToken();
        router.push("/login");
      });
      return Promise.reject(new Error("Unauthorized"));
    } else if (code === 500) {
      ElMessage({ message: msg, type: "error" });
      return Promise.reject(new Error(msg));
    } else if (code !== 200) {
      ElNotification.error({ title: msg });
      return Promise.reject(new Error(msg));
    } else {
      return res.data; 
    }
  },
  (error) => {
    let { message } = error;
    if (message.includes("Network Error")) message = "后端接口连接异常";
    else if (message.includes("timeout")) message = "系统接口请求超时";
    else if (message.includes("Request failed with status code"))
      message = "系统接口" + message.substr(message.length - 3) + "异常";

    ElMessage({ message, type: "error", duration: 5000 });
    return Promise.reject(error);
  }
);

// 回调封装 
export async function Get(url, params = {}, useToken = true) {
  try {
    const res = await service.get(url, {
      params,
      headers: { isToken: !useToken },
    });
    return res.data;
  } catch (err) {
    return null;
  }
}

export async function Post(url, params = {}, useToken = true, isRaw = true) {
  try {
    const headers = { isToken: !useToken };
    let data;
    if (isRaw) {
      data = params; // JSON
    } else {
      // FormData
      data = new FormData();
      Object.keys(params).forEach((key) => {
        data.append(key, params[key]);
      });
    }
    const res = await service.post(url, data, { headers });
    return res.data;
  } catch (err) {
    return null;
  }
}

export default service;
