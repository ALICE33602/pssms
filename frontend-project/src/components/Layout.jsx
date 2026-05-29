import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const navItems = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/cars', label: 'Cars' },
    { to: '/parking-slots', label: 'Parking Slots' },
    { to: '/parking-records', label: 'Parking Records' },
    { to: '/payments', label: 'Payments' },
    { to: '/reports', label: 'Reports' },
]

export default function Layout({ children }) {
    const { user, logout } = useAuth()
    const { dark, toggle } = useTheme()
    const navigate = useNavigate()
    const [menuOpen, setMenuOpen] = useState(false)

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    const linkClass = ({ isActive }) =>
        `px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${isActive
            ? 'bg-blue-600 text-white'
            : 'text-gray-300 hover:bg-slate-700 hover:text-white'
        }`

    return (
        <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">

            {/* ── Header ── */}
            <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50 shadow-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">

                        {/* Logo — parking meter icon */}
                        <NavLink to="/dashboard" className="flex items-center gap-3 flex-shrink-0">
                            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
                                <span className="text-white font-black text-xl leading-none">P</span>
                            </div>
                            <div>
                                <span className="font-bold text-white text-base leading-none">SmartPark</span>
                                <p className="text-xs text-slate-400 leading-none mt-0.5">PSSMS</p>
                            </div>
                        </NavLink>

                        {/* Desktop Nav */}
                        <nav className="hidden md:flex items-center gap-1">
                            {navItems.map(item => (
                                <NavLink key={item.to} to={item.to} className={linkClass}>
                                    {item.label}
                                </NavLink>
                            ))}
                        </nav>

                        {/* Right side */}
                        <div className="flex items-center gap-3">
                            {/* Theme toggle */}
                            <button
                                onClick={toggle}
                                className="p-2 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
                                aria-label="Toggle theme"
                            >
                                {dark ? (
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                                    </svg>
                                ) : (
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                                    </svg>
                                )}
                            </button>

                            {/* User + Logout */}
                            <div className="hidden md:flex items-center gap-3">
                                <div className="flex items-center gap-2 bg-slate-700 px-3 py-1.5 rounded-lg">
                                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                        <span className="text-white text-xs font-bold">
                                            {user?.username?.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <span className="text-sm font-medium text-white">
                                        {user?.username}
                                    </span>
                                </div>
                                <button onClick={handleLogout}
                                    className="text-sm font-semibold px-3 py-1.5 rounded-lg bg-slate-600 hover:bg-slate-500 text-white transition-colors border border-slate-500">
                                    Logout
                                </button>
                            </div>

                            {/* Mobile hamburger */}
                            <button
                                className="md:hidden p-2 rounded-lg text-slate-400 hover:bg-slate-700"
                                onClick={() => setMenuOpen(o => !o)}
                                aria-label="Open menu"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                        d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile menu */}
                {menuOpen && (
                    <div className="md:hidden border-t border-slate-700 bg-slate-800 px-4 py-3 space-y-1">
                        {navItems.map(item => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                className={linkClass}
                                onClick={() => setMenuOpen(false)}
                            >
                                {item.label}
                            </NavLink>
                        ))}
                        <div className="pt-2 border-t border-slate-700 flex items-center justify-between">
                            <span className="text-sm text-white font-medium">{user?.username}</span>
                            <button onClick={handleLogout}
                                className="text-sm font-semibold px-3 py-1.5 rounded-lg bg-slate-600 hover:bg-slate-500 text-white transition-colors">
                                Logout
                            </button>
                        </div>
                    </div>
                )}
            </header>

            {/* Page content */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>

            {/* ── Footer ── */}
            <footer className="bg-slate-800 text-gray-300 border-t border-slate-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                <span className="text-white font-black text-xl leading-none">P</span>
                            </div>
                            <div>
                                <p className="font-bold text-white text-sm">SmartPark PSSMS</p>
                                <p className="text-xs text-slate-400 mt-0.5">Rubavu District, Western Province, Rwanda</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-8 text-sm">
                            <div>
                                <p className="font-semibold text-white mb-2">Navigation</p>
                                <div className="space-y-1">
                                    {navItems.map(item => (
                                        <NavLink key={item.to} to={item.to}
                                            className="block text-slate-400 hover:text-white transition-colors text-xs">
                                            {item.label}
                                        </NavLink>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <p className="font-semibold text-white mb-2">System Info</p>
                                <div className="space-y-1 text-xs text-slate-400">
                                    <p>Rate: 500 Rwf / hour</p>
                                    <p>Min charge: 500 Rwf</p>
                                    <p>Version: PSSMS v1.0</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-700 text-center text-xs text-slate-500">
                        &copy; {new Date().getFullYear()} SmartPark PSSMS — All rights reserved
                    </div>
                </div>
            </footer>
        </div>
    )
}
