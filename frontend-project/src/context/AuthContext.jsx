import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    // Check session on mount
    useEffect(() => {
        api.get('/auth/me')
            .then(res => {
                if (res.data.loggedIn) setUser({ username: res.data.username })
                else setUser(null)
            })
            .catch(() => setUser(null))
            .finally(() => setLoading(false))
    }, [])

    const login = async (username, password) => {
        const res = await api.post('/auth/login', { username, password })
        setUser({ username: res.data.user.username })
        return res.data
    }

    const register = async (username, password) => {
        const res = await api.post('/auth/register', { username, password })
        return res.data
    }

    const logout = async () => {
        await api.post('/auth/logout')
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}
