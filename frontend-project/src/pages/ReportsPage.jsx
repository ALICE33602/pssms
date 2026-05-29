import { useState, useEffect, useCallback } from 'react'
import api from '../api/axios'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'

const fmt = (d) => d ? new Date(d).toLocaleString() : '—'
const fmtDate = (d) => d ? new Date(d).toLocaleDateString() : '—'

export default function ReportsPage() {
    const [tab, setTab] = useState('daily')   // 'daily' | 'monthly' | 'invoice'
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [report, setReport] = useState(null)
    const [payments, setPayments] = useState([])

    // daily
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])
    // monthly
    const [year, setYear] = useState(new Date().getFullYear())
    const [month, setMonth] = useState(new Date().getMonth() + 1)
    // invoice
    const [invoiceId, setInvoiceId] = useState('')
    const [invoice, setInvoice] = useState(null)

    // load all payments for invoice picker
    useEffect(() => {
        api.get('/payments')
            .then(r => setPayments(r.data))
            .catch(() => { })
    }, [])

    const fetchDaily = useCallback(async () => {
        setLoading(true); setError(''); setReport(null)
        try {
            const res = await api.get(`/reports/daily?date=${date}`)
            setReport(res.data)
        } catch (err) { setError(err.message) }
        finally { setLoading(false) }
    }, [date])

    const fetchMonthly = useCallback(async () => {
        setLoading(true); setError(''); setReport(null)
        try {
            const res = await api.get(`/reports/monthly?year=${year}&month=${month}`)
            setReport(res.data)
        } catch (err) { setError(err.message) }
        finally { setLoading(false) }
    }, [year, month])

    const fetchInvoice = useCallback(async () => {
        if (!invoiceId) return
        setLoading(true); setError(''); setInvoice(null)
        try {
            const res = await api.get(`/payments/${invoiceId}`)
            setInvoice(res.data)
        } catch (err) { setError(err.message) }
        finally { setLoading(false) }
    }, [invoiceId])

    const tabs = [
        { key: 'daily', label: 'Daily Report' },
        { key: 'monthly', label: 'Monthly Report' },
        { key: 'invoice', label: 'Driver Invoice' },
    ]

    return (
        <div className="space-y-6">
            <div>
                <h1 className="page-title">Reports</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Generate daily summaries and individual driver invoices.
                </p>
            </div>

            {/* Tab bar */}
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl w-fit">
                {tabs.map(t => (
                    <button key={t.key}
                        onClick={() => { setTab(t.key); setReport(null); setInvoice(null); setError('') }}
                        className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${tab === t.key
                                ? 'bg-white dark:bg-gray-700 text-brand-600 dark:text-brand-400 shadow-sm'
                                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                            }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {error && <Alert type="error" message={error} onClose={() => setError('')} />}

            {/* ── DAILY ── */}
            {tab === 'daily' && (
                <div className="space-y-4">
                    <div className="card">
                        <h2 className="section-title">Daily Parking Payment Report</h2>
                        <div className="flex flex-col sm:flex-row gap-4 items-end">
                            <div>
                                <label className="form-label">Select Date</label>
                                <input type="date" className="input-field w-48"
                                    value={date} onChange={e => setDate(e.target.value)} />
                            </div>
                            <button onClick={fetchDaily} disabled={loading} className="btn-primary px-8">
                                {loading ? 'Loading...' : 'Generate Report'}
                            </button>
                        </div>
                    </div>

                    {loading && <Spinner />}

                    {report && (
                        <>
                            {/* Summary cards */}
                            <div className="grid grid-cols-3 gap-4">
                                <div className="card text-center py-4">
                                    <p className="text-3xl font-bold text-brand-600 dark:text-brand-400">{report.totalRecords}</p>
                                    <p className="text-sm text-gray-500 mt-1">Transactions</p>
                                </div>
                                <div className="card text-center py-4 col-span-2">
                                    <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                                        {report.totalAmount.toLocaleString()} Rwf
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1">Total Revenue — {report.date}</p>
                                </div>
                            </div>

                            <div className="card p-0 overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
                                    <h2 className="section-title mb-0">Transactions for {report.date}</h2>
                                    <button onClick={() => window.print()} className="no-print btn-secondary text-sm px-3 py-1.5">
                                        Print Report
                                    </button>
                                </div>
                                {report.payments.length === 0 ? (
                                    <p className="text-center text-gray-400 py-10">No transactions on this date.</p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-gray-50 dark:bg-gray-800">
                                                <tr>
                                                    <th className="table-th">#</th>
                                                    <th className="table-th">Plate Number</th>
                                                    <th className="table-th">Driver</th>
                                                    <th className="table-th">Slot</th>
                                                    <th className="table-th">Entry Time</th>
                                                    <th className="table-th">Exit Time</th>
                                                    <th className="table-th">Duration</th>
                                                    <th className="table-th">Amount Paid</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                                {report.payments.map((pay, i) => {
                                                    const rec = pay.parkingRecord
                                                    return (
                                                        <tr key={pay._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                                            <td className="table-td text-gray-400">{i + 1}</td>
                                                            <td className="table-td font-semibold text-brand-600 dark:text-brand-400">
                                                                {rec?.car?.plateNumber}
                                                            </td>
                                                            <td className="table-td">{rec?.car?.driverName}</td>
                                                            <td className="table-td">{rec?.parkingSlot?.slotNumber}</td>
                                                            <td className="table-td">{fmt(rec?.entryTime)}</td>
                                                            <td className="table-td">{fmt(rec?.exitTime)}</td>
                                                            <td className="table-td">{rec?.duration} hr{rec?.duration !== 1 ? 's' : ''}</td>
                                                            <td className="table-td font-semibold text-emerald-600 dark:text-emerald-400">
                                                                {pay.amountPaid?.toLocaleString()} Rwf
                                                            </td>
                                                        </tr>
                                                    )
                                                })}
                                            </tbody>
                                            <tfoot className="bg-gray-50 dark:bg-gray-800">
                                                <tr>
                                                    <td colSpan={7} className="table-td font-bold text-right">Total Revenue:</td>
                                                    <td className="table-td font-bold text-emerald-600 dark:text-emerald-400">
                                                        {report.totalAmount.toLocaleString()} Rwf
                                                    </td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* ── MONTHLY ── */}
            {tab === 'monthly' && (
                <div className="space-y-4">
                    <div className="card">
                        <h2 className="section-title">Monthly Parking Payment Report</h2>
                        <div className="flex flex-col sm:flex-row gap-4 items-end">
                            <div>
                                <label className="form-label">Year</label>
                                <input type="number" className="input-field w-28" min="2020" max="2099"
                                    value={year} onChange={e => setYear(Number(e.target.value))} />
                            </div>
                            <div>
                                <label className="form-label">Month</label>
                                <select className="input-field w-40"
                                    value={month} onChange={e => setMonth(Number(e.target.value))}>
                                    {['January', 'February', 'March', 'April', 'May', 'June',
                                        'July', 'August', 'September', 'October', 'November', 'December']
                                        .map((m, idx) => (
                                            <option key={m} value={idx + 1}>{m}</option>
                                        ))}
                                </select>
                            </div>
                            <button onClick={fetchMonthly} disabled={loading} className="btn-primary px-8">
                                {loading ? 'Loading...' : 'Generate Report'}
                            </button>
                        </div>
                    </div>

                    {loading && <Spinner />}

                    {report && (
                        <>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="card text-center py-4">
                                    <p className="text-3xl font-bold text-brand-600 dark:text-brand-400">{report.totalRecords}</p>
                                    <p className="text-sm text-gray-500 mt-1">Transactions</p>
                                </div>
                                <div className="card text-center py-4 col-span-2">
                                    <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                                        {report.totalAmount.toLocaleString()} Rwf
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Total Revenue — {['January', 'February', 'March', 'April', 'May', 'June',
                                            'July', 'August', 'September', 'October', 'November', 'December'][report.month - 1]} {report.year}
                                    </p>
                                </div>
                            </div>

                            <div className="card p-0 overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
                                    <h2 className="section-title mb-0">Monthly Transactions</h2>
                                    <button onClick={() => window.print()} className="no-print btn-secondary text-sm px-3 py-1.5">
                                        Print Report
                                    </button>
                                </div>
                                {report.payments.length === 0 ? (
                                    <p className="text-center text-gray-400 py-10">No transactions this month.</p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-gray-50 dark:bg-gray-800">
                                                <tr>
                                                    <th className="table-th">#</th>
                                                    <th className="table-th">Plate Number</th>
                                                    <th className="table-th">Driver</th>
                                                    <th className="table-th">Slot</th>
                                                    <th className="table-th">Entry Time</th>
                                                    <th className="table-th">Exit Time</th>
                                                    <th className="table-th">Duration</th>
                                                    <th className="table-th">Amount Paid</th>
                                                    <th className="table-th">Payment Date</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                                {report.payments.map((pay, i) => {
                                                    const rec = pay.parkingRecord
                                                    return (
                                                        <tr key={pay._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                                            <td className="table-td text-gray-400">{i + 1}</td>
                                                            <td className="table-td font-semibold text-brand-600 dark:text-brand-400">
                                                                {rec?.car?.plateNumber}
                                                            </td>
                                                            <td className="table-td">{rec?.car?.driverName}</td>
                                                            <td className="table-td">{rec?.parkingSlot?.slotNumber}</td>
                                                            <td className="table-td">{fmt(rec?.entryTime)}</td>
                                                            <td className="table-td">{fmt(rec?.exitTime)}</td>
                                                            <td className="table-td">{rec?.duration} hr{rec?.duration !== 1 ? 's' : ''}</td>
                                                            <td className="table-td font-semibold text-emerald-600 dark:text-emerald-400">
                                                                {pay.amountPaid?.toLocaleString()} Rwf
                                                            </td>
                                                            <td className="table-td text-gray-400">{fmtDate(pay.paymentDate)}</td>
                                                        </tr>
                                                    )
                                                })}
                                            </tbody>
                                            <tfoot className="bg-gray-50 dark:bg-gray-800">
                                                <tr>
                                                    <td colSpan={7} className="table-td font-bold text-right">Total Revenue:</td>
                                                    <td colSpan={2} className="table-td font-bold text-emerald-600 dark:text-emerald-400">
                                                        {report.totalAmount.toLocaleString()} Rwf
                                                    </td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* ── DRIVER INVOICE ── */}
            {tab === 'invoice' && (
                <div className="space-y-4">
                    <div className="card">
                        <h2 className="section-title">Driver Invoice Bill</h2>
                        <div className="flex flex-col sm:flex-row gap-4 items-end">
                            <div className="flex-1">
                                <label className="form-label">Select Payment / Session</label>
                                <select className="input-field"
                                    value={invoiceId} onChange={e => setInvoiceId(e.target.value)}>
                                    <option value="">Choose a payment record...</option>
                                    {payments.map(p => (
                                        <option key={p._id} value={p._id}>
                                            {p.parkingRecord?.car?.plateNumber} — {p.parkingRecord?.car?.driverName} |{' '}
                                            {fmtDate(p.paymentDate)} | {p.amountPaid?.toLocaleString()} Rwf
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <button onClick={fetchInvoice} disabled={loading || !invoiceId} className="btn-primary px-8">
                                {loading ? 'Loading...' : 'View Invoice'}
                            </button>
                        </div>
                    </div>

                    {loading && <Spinner />}

                    {invoice && (
                        <div className="card max-w-2xl mx-auto" id="driver-invoice">
                            {/* Invoice header */}
                            <div className="flex items-start justify-between mb-6">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
                                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                    d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8l1 12a2 2 0 002 2h8a2 2 0 002-2L19 8" />
                                            </svg>
                                        </div>
                                        <span className="font-bold text-xl text-gray-900 dark:text-white">SmartPark</span>
                                    </div>
                                    <p className="text-xs text-gray-400">Rubavu District, Western Province, Rwanda</p>
                                    <p className="text-xs text-gray-400">Parking Space Sales Management System</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Invoice</p>
                                    <p className="text-xs text-gray-400 mt-1">{fmtDate(invoice.paymentDate)}</p>
                                </div>
                            </div>

                            <div className="border-t border-dashed border-gray-300 dark:border-gray-700 pt-5 space-y-3">
                                {[
                                    ['Plate Number', invoice.parkingRecord?.car?.plateNumber],
                                    ['Driver Name', invoice.parkingRecord?.car?.driverName],
                                    ['Phone Number', invoice.parkingRecord?.car?.phoneNumber],
                                    ['Parking Slot', invoice.parkingRecord?.parkingSlot?.slotNumber],
                                    ['Entry Time', fmt(invoice.parkingRecord?.entryTime)],
                                    ['Exit Time', fmt(invoice.parkingRecord?.exitTime)],
                                    ['Duration', `${invoice.parkingRecord?.duration} hour${invoice.parkingRecord?.duration !== 1 ? 's' : ''}`],
                                    ['Payment Date', fmtDate(invoice.paymentDate)],
                                ].map(([k, v]) => (
                                    <div key={k} className="flex justify-between text-sm">
                                        <span className="text-gray-500 dark:text-gray-400">{k}</span>
                                        <span className="font-semibold text-gray-900 dark:text-white">{v || '—'}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t-2 border-gray-300 dark:border-gray-600 mt-5 pt-4 flex justify-between items-center">
                                <div>
                                    <p className="text-xs text-gray-400">Rate: 500 Rwf / hour</p>
                                    <p className="text-xs text-gray-400">Minimum charge: 500 Rwf (1 hour)</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-400 uppercase tracking-wide">Total Paid</p>
                                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                        {invoice.amountPaid?.toLocaleString()} Rwf
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 flex justify-end no-print">
                                <button onClick={() => window.print()} className="btn-primary px-8">
                                    Print Invoice
                                </button>
                            </div>

                            <p className="text-center text-xs text-gray-300 dark:text-gray-600 mt-4">
                                Thank you for using SmartPark. Drive safely!
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
