// key 名称，可以自己修改
const TOKEN_KEY = 'vue3_token'

/**
 * 获取 token
 */
export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

/**
 * 设置 token
 * @param {string} token
 */
export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

/**
 * 删除 token
 */
export function removeToken() {
  localStorage.removeItem(TOKEN_KEY)
}
