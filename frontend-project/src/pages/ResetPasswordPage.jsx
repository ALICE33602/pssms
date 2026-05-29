import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'
import Alert from '../components/Alert'

export default function ResetPasswordPage() {
    const navigate = useNavigate()
    const [form, setForm] = useState({ username: '', oldPassword: '', newPassword: '', confirmPassword: '' })
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

    const handleSubmit = async e => {
        e.preventDefault()
        setError(''); setSuccess('')

        if (form.newPassword !== form.confirmPassword) {
            setError('New passwords do not match.')
            return
        }
        if (form.newPassword.length < 8) {
            setError('New password must be at least 8 characters.')
            return
        }

        setLoading(true)
        try {
            const res = await api.post('/auth/reset-password', {
                username: form.username.trim(),
                oldPassword: form.oldPassword,
                newPassword: form.newPassword,
            })
            setSuccess(res.data.message + ' Redirecting to login...')
            setTimeout(() => navigate('/login'), 2500)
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
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-600 rounded-2xl shadow-lg mb-4">
                        <svg className="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reset Password</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">SmartPark PSSMS</p>
                </div>

                <div className="card shadow-xl">
                    {error && <div className="mb-4"><Alert type="error" message={error} onClose={() => setError('')} /></div>}
                    {success && <div className="mb-4"><Alert type="success" message={success} onClose={() => setSuccess('')} /></div>}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="form-label" htmlFor="username">Username</label>
                            <input id="username" name="username" type="text"
                                className="input-field" placeholder="Your username"
                                value={form.username} onChange={handleChange} required autoFocus />
                        </div>
                        <div>
                            <label className="form-label" htmlFor="oldPassword">Current Password</label>
                            <input id="oldPassword" name="oldPassword" type="password"
                                className="input-field" placeholder="Your current password"
                                value={form.oldPassword} onChange={handleChange} required />
                        </div>
                        <div>
                            <label className="form-label" htmlFor="newPassword">New Password</label>
                            <input id="newPassword" name="newPassword" type="password"
                                className="input-field" placeholder="New strong password"
                                value={form.newPassword} onChange={handleChange} required />
                            <p className="text-xs text-gray-400 mt-1">
                                Min 8 chars — uppercase, lowercase, number &amp; special character (@$!%*?&amp;_#)
                            </p>
                        </div>
                        <div>
                            <label className="form-label" htmlFor="confirmPassword">Confirm New Password</label>
                            <input id="confirmPassword" name="confirmPassword" type="password"
                                className="input-field" placeholder="Repeat new password"
                                value={form.confirmPassword} onChange={handleChange} required />
                        </div>
                        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>

                    <div className="mt-4 text-center">
                        <Link to="/login" className="text-sm text-brand-600 dark:text-brand-400 hover:underline">
                            Back to Sign In
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
