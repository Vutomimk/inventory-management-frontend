import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const session = sessionStorage.getItem('inventory_auth')

  if (session) {
    const auth = JSON.parse(session)

    if (auth.token) {
      config.headers.Authorization = `Bearer ${auth.token}`
    }
  }

  return config
})

export default api
