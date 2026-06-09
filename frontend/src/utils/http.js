import axios from 'axios'
import { ElNotification } from 'element-plus'
import { useAuthStore, getAccessTokenFromStorage } from '../stores/auth'

const http = axios.create({
  baseURL: '/api',
  timeout: 12000,
})

function extractErrorMessage(data) {
  const fallback = '请求失败，请稍后重试。'
  if (!data) return fallback
  if (typeof data === 'string') return data
  if (typeof data.detail === 'string') return data.detail
  // DRF serializes a bare ValidationError('xx') as a top-level list ["xx"]
  if (Array.isArray(data)) {
    const first = data.find((item) => typeof item === 'string')
    if (first) return first
  }
  // Field errors: { field: ["msg"] } or { field: "msg" }
  for (const value of Object.values(data)) {
    if (typeof value === 'string') return value
    if (Array.isArray(value) && typeof value[0] === 'string') return value[0]
  }
  return fallback
}

http.interceptors.request.use((config) => {
  const token = getAccessTokenFromStorage()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status
    const originalConfig = error.config || {}

    if (
      status === 401 &&
      !originalConfig._retry &&
      !originalConfig.url?.includes('/auth/login/') &&
      !originalConfig.url?.includes('/auth/token/refresh/')
    ) {
      originalConfig._retry = true
      const authStore = useAuthStore()
      const newAccess = await authStore.refreshAccessToken()
      if (newAccess) {
        originalConfig.headers = {
          ...(originalConfig.headers || {}),
          Authorization: `Bearer ${newAccess}`,
        }
        return http(originalConfig)
      }
    }

    const message = extractErrorMessage(error.response?.data)
    ElNotification({
      title: '请求异常',
      message,
      type: 'error',
    })

    return Promise.reject(error)
  }
)

export default http
