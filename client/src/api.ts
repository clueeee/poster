import axios from 'axios'

export const api = axios.create({ baseURL: 'http://localhost:8080' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export interface AuthUser {
  id: number
  username: string
}

export interface AuthResp {
  token: string
  user: AuthUser
}

export interface OssStsResp {
  accessKeyId: string
  accessKeySecret: string
  securityToken: string
  region: string
  bucket: string
  dir: string
}

export interface OssSignUrlResp {
  url: string
  expireAt: number
}

export interface AiGenerateImageResp {
  url: string
}

export const authApi = {
  register(username: string, password: string) {
    return api.post<AuthResp>('/api/register', { username, password })
  },
  login(username: string, password: string) {
    return api.post<AuthResp>('/api/login', { username, password })
  }
}

export const ossApi = {
  getSts() {
    return api.get<OssStsResp>('/api/oss/sts')
  },
  signUrl(key: string) {
    return api.post<OssSignUrlResp>('/api/oss/sign-url', { key })
  }
}

export const aiApi = {
  generateImage(prompt: string) {
    return api.post<AiGenerateImageResp>('/api/ai/generate-image', { prompt })
  }
}
