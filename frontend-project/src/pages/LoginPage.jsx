import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Alert from '../components/Alert'

export default function LoginPage() {
    const { login, register } = useAuth()
    const navigate = useNavigate()

    const [form, setForm] = useState({ username: '', password: '' })
    const [regForm, setRegForm] = useState({ username: '', password: '' })
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)
    const [showRegister, setShowRegister] = useState(false)

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    const handleRegChange = e => setRegForm(f => ({ ...f, [e.target.name]: e.target.value }))

    const handleLogin = async e => {
        e.preventDefault()
        setError(''); setSuccess('')
        setLoading(true)
        try {
            await login(form.username, form.password)
            navigate('/dashboard')
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const handleRegister = async e => {
        e.preventDefault()
        setError(''); setSuccess('')
        setLoading(true)
        try {
            await register(regForm.username, regForm.password)
            setSuccess('Account created! You can now log in.')
            setShowRegister(false)
            setRegForm({ username: '', password: '' })
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-blue-100 dark:from-gray-950 dark:to-gray-900 px-4">
            <div className="w-full max-w-md">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl shadow-lg mb-4">
                        <span className="text-white font-black text-4xl leading-none">P</span>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">SmartPark</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
                        Parking Space Sales Management System
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                        Rubavu District, Western Province, Rwanda
                    </p>
                </div>

                {/* Card */}
                <div className="card shadow-xl">

                    {error && <div className="mb-4"><Alert type="error" message={error} onClose={() => setError('')} /></div>}
                    {success && <div className="mb-4"><Alert type="success" message={success} onClose={() => setSuccess('')} /></div>}

                    {/* ── Login Form ── */}
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="form-label" htmlFor="username">Username</label>
                            <input
                                id="username" name="username" type="text"
                                className="input-field" placeholder="Enter your username"
                                value={form.username} onChange={handleChange} required autoFocus
                            />
                        </div>
                        <div>
                            <label className="form-label" htmlFor="password">Password</label>
                            <input
                                id="password" name="password" type="password"
                                className="input-field" placeholder="Enter your password"
                                value={form.password} onChange={handleChange} required
                            />
                        </div>
                        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 mt-2">
                            {loading ? 'Please wait...' : 'Sign In'}
                        </button>
                    </form>

                    {/* ── Footer links ── */}
                    <div className="mt-4 flex items-center justify-between text-sm">
                        <Link to="/reset-password" className="text-brand-600 dark:text-brand-400 hover:underline">
                            Forgot password?
                        </Link>
                        <button
                            type="button"
                            onClick={() => { setShowRegister(v => !v); setError(''); setSuccess('') }}
                            className="text-gray-500 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 hover:underline transition-colors"
                        >
                            {showRegister ? 'Cancel' : 'Register'}
                        </button>
                    </div>

                    {/* ── Register dropdown ── */}
                    {showRegister && (
                        <div className="mt-5 pt-5 border-t border-gray-200 dark:border-gray-700">
                            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Create an account</p>
                            <form onSubmit={handleRegister} className="space-y-4">
                                <div>
                                    <label className="form-label" htmlFor="reg-username">Username</label>
                                    <input
                                        id="reg-username" name="username" type="text"
                                        className="input-field" placeholder="Choose a username"
                                        value={regForm.username} onChange={handleRegChange} required
                                    />
                                </div>
                                <div>
                                    <label className="form-label" htmlFor="reg-password">Password</label>
                                    <input
                                        id="reg-password" name="password" type="password"
                                        className="input-field" placeholder="Create a password"
                                        value={regForm.password} onChange={handleRegChange} required
                                    />
                                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                        Min 8 chars, must include uppercase, lowercase, number &amp; special character (@$!%*?&amp;_#)
                                    </p>
                                </div>
                                <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                                    {loading ? 'Please wait...' : 'Create Account'}
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
