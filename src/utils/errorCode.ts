const errorCode: Record<number | string, string> = {
  200: '请求成功',
  401: '未授权，请登录',
  403: '拒绝访问',
  404: '请求地址出错',
  500: '服务器内部错误',
  default: '请求失败，请稍后重试'
}

export default errorCode
