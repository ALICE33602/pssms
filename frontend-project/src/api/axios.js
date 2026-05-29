import axios from 'axios'

const api = axios.create({
    baseURL: '/api',
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
})

// Response interceptor — surface error messages cleanly
api.interceptors.response.use(
    (res) => res,
    (err) => {
        const message =
            err.response?.data?.message || err.message || 'An unexpected error occurred'
        return Promise.reject(new Error(message))
    }
)

export default api
