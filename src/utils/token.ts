// utils/token.ts
const TOKEN_KEY = 'vue3_token'

// 获取 token
export function getToken(): string {
  return localStorage.getItem(TOKEN_KEY) || ''
}

// 删除 token
export function removeToken() {
  localStorage.removeItem(TOKEN_KEY)
}

// 设置 token
export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}
