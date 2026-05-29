import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getAllCars } from '../api/carApi'
import { getAllSlots } from '../api/parkingSlotApi'
import { getAllRecords } from '../api/parkingRecordApi'
import { getAllPayments } from '../api/paymentApi'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/Spinner'

export default function DashboardPage() {
    const { user } = useAuth()
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        Promise.all([
            getAllCars(),
            getAllSlots(),
            getAllRecords(),
            getAllPayments(),
        ]).then(([cars, slots, records, payments]) => {
            const available = slots.data.filter(s => s.slotStatus === 'available').length
            const occupied = slots.data.filter(s => s.slotStatus === 'occupied').length
            const active = records.data.filter(r => !r.exitTime).length
            const totalRev = payments.data.reduce((s, p) => s + p.amountPaid, 0)
            setStats({
                cars: cars.data.length,
                slots: slots.data.length,
                available,
                occupied,
                records: records.data.length,
                active,
                payments: payments.data.length,
                totalRev,
            })
        }).catch(() => setStats(null))
            .finally(() => setLoading(false))
    }, [])

    const cards = stats ? [
        { label: 'Registered Cars', value: stats.cars, color: 'bg-blue-500', to: '/cars' },
        { label: 'Total Slots', value: stats.slots, color: 'bg-indigo-500', to: '/parking-slots' },
        { label: 'Available Slots', value: stats.available, color: 'bg-emerald-500', to: '/parking-slots' },
        { label: 'Occupied Slots', value: stats.occupied, color: 'bg-red-500', to: '/parking-slots' },
        { label: 'Active Sessions', value: stats.active, color: 'bg-amber-500', to: '/parking-records' },
        { label: 'Total Records', value: stats.records, color: 'bg-purple-500', to: '/parking-records' },
        { label: 'Total Payments', value: stats.payments, color: 'bg-teal-500', to: '/payments' },
        { label: 'Total Revenue (Rwf)', value: stats.totalRev.toLocaleString(), color: 'bg-green-600', to: '/payments' },
    ] : []

    const quickLinks = [
        { to: '/cars', label: 'Register Car', desc: 'Add a new vehicle to the system' },
        { to: '/parking-slots', label: 'Add Parking Slot', desc: 'Create a new parking bay' },
        { to: '/parking-records', label: 'Record Entry', desc: 'Log a car entering the facility' },
        { to: '/payments', label: 'Record Payment', desc: 'Process a parking fee payment' },
        { to: '/reports', label: 'View Reports', desc: 'Generate daily reports & invoices' },
    ]

    return (
        <div className="space-y-8">
            {/* Welcome banner */}
            <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 text-white shadow-lg">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-black text-3xl leading-none">P</span>
                    </div>
                    <div>
                        <h1 className="text-base font-semibold text-white/90">Welcome back, {user?.username}!</h1>
                        <p className="text-white/60 text-xs mt-0.5">
                            SmartPark PSSMS — Rubavu District, Western Province, Rwanda
                        </p>
                    </div>
                </div>
            </div>

            {/* Stats grid */}
            <div>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">System Overview</h2>
                {loading ? <Spinner /> : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {cards.map(card => (
                            <Link key={card.label} to={card.to}
                                className="card hover:shadow-md transition-shadow cursor-pointer group p-4">
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{card.value}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                                    {card.label}
                                </p>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* Quick actions */}
            <div>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {quickLinks.map(link => (
                        <Link key={link.to} to={link.to}
                            className="card hover:shadow-md hover:border-brand-300 dark:hover:border-brand-700 transition-all group flex items-center gap-4 p-4">
                            <div className="w-10 h-10 bg-brand-50 dark:bg-brand-950 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-brand-100 dark:group-hover:bg-brand-900 transition-colors">
                                <svg className="w-5 h-5 text-brand-600 dark:text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                                    {link.label}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{link.desc}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Info footer */}
            <div className="card bg-gray-50 dark:bg-gray-800/50 border-dashed">
                <div className="flex flex-col sm:flex-row gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                        Parking Rate: <strong className="text-gray-700 dark:text-gray-200">500 Rwf / hour</strong>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
                        Minimum Charge: <strong className="text-gray-700 dark:text-gray-200">500 Rwf (1 hour)</strong>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        System: <strong className="text-gray-700 dark:text-gray-200">PSSMS v1.0</strong>
                    </div>
                </div>
            </div>
        </div>
    )
}
