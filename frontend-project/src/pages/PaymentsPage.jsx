import { useState, useEffect, useCallback } from 'react'
import api from '../api/axios'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import Pagination from '../components/Pagination'

const fmt = (d) => d ? new Date(d).toLocaleString() : '—'
const fmtDate = (d) => d ? new Date(d).toLocaleDateString() : '—'
const PER_PAGE = 10

export default function PaymentsPage() {
    const [payments, setPayments] = useState([])
    const [records, setRecords] = useState([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [form, setForm] = useState({ parkingRecord: '', paymentDate: '' })
    const [invoice, setInvoice] = useState(null)
    const [page, setPage] = useState(1)

    const fetchAll = useCallback(async () => {
        try {
            const [payRes, recRes] = await Promise.all([
                api.get('/payments'),
                api.get('/parking-records'),
            ])
            setPayments(payRes.data)
            // Only show records that have exited and not yet paid
            const paidIds = new Set(payRes.data.map(p => String(p.parkingRecord?._id)))
            const unpaid = recRes.data.filter(r => r.exitTime && !paidIds.has(String(r._id)))
            setRecords(unpaid)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { fetchAll() }, [fetchAll])

    const handleSubmit = async e => {
        e.preventDefault()
        setError(''); setSuccess(''); setInvoice(null)
        setSubmitting(true)
        try {
            const res = await api.post('/payments', {
                parkingRecord: form.parkingRecord,
                paymentDate: form.paymentDate || undefined,
            })
            setSuccess('Payment recorded successfully.')
            setInvoice(res.data.payment)
            setForm({ parkingRecord: '', paymentDate: '' })
            setPage(1)
            fetchAll()
        } catch (err) {
            setError(err.message)
        } finally {
            setSubmitting(false)
        }
    }

    const printInvoice = () => window.print()

    return (
        <div className="space-y-6">
            <div>
                <h1 className="page-title">Payments</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Record payments for completed parking sessions.
                </p>
            </div>

            {error && <Alert type="error" message={error} onClose={() => setError('')} />}
            {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

            {/* Invoice */}
            {invoice && (
                <div id="invoice-print" className="card border-emerald-300 dark:border-emerald-700">
                    <div className="flex items-start justify-between mb-4">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Driver Invoice</h2>
                            <p className="text-xs text-gray-400 mt-0.5">SmartPark — Rubavu District, Rwanda</p>
                        </div>
                        <button onClick={printInvoice} className="no-print btn-secondary text-sm px-3 py-1.5">
                            Print Invoice
                        </button>
                    </div>
                    <div className="border-t border-dashed border-gray-300 dark:border-gray-700 pt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                        {[
                            ['Plate Number', invoice.parkingRecord?.car?.plateNumber],
                            ['Driver Name', invoice.parkingRecord?.car?.driverName],
                            ['Phone', invoice.parkingRecord?.car?.phoneNumber],
                            ['Slot', invoice.parkingRecord?.parkingSlot?.slotNumber],
                            ['Entry Time', fmt(invoice.parkingRecord?.entryTime)],
                            ['Exit Time', fmt(invoice.parkingRecord?.exitTime)],
                            ['Duration', `${invoice.parkingRecord?.duration} hr${invoice.parkingRecord?.duration !== 1 ? 's' : ''}`],
                            ['Amount Paid', `${invoice.amountPaid?.toLocaleString()} Rwf`],
                            ['Payment Date', fmtDate(invoice.paymentDate)],
                        ].map(([k, v]) => (
                            <div key={k}>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{k}</p>
                                <p className="font-semibold text-gray-900 dark:text-white">{v || '—'}</p>
                            </div>
                        ))}
                    </div>
                    <div className="border-t border-dashed border-gray-300 dark:border-gray-700 mt-4 pt-3 flex justify-between items-center">
                        <p className="text-xs text-gray-400">Rate: 500 Rwf/hour (minimum 1 hour)</p>
                        <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                            PAID: {invoice.amountPaid?.toLocaleString()} Rwf
                        </p>
                    </div>
                </div>
            )}

            {/* Payment form */}
            <div className="card">
                <h2 className="section-title">Record New Payment</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                        <label className="form-label">Completed Parking Session</label>
                        <select className="input-field" value={form.parkingRecord}
                            onChange={e => setForm(f => ({ ...f, parkingRecord: e.target.value }))} required>
                            <option value="">Select a completed session...</option>
                            {records.map(r => (
                                <option key={r._id} value={r._id}>
                                    {r.car?.plateNumber} — {r.car?.driverName} | Slot {r.parkingSlot?.slotNumber} |
                                    {r.duration} hr(s) = {(r.duration * 500).toLocaleString()} Rwf
                                </option>
                            ))}
                        </select>
                        {records.length === 0 && (
                            <p className="text-xs text-amber-500 mt-1">
                                No unpaid completed sessions. Record an exit first on the Parking Records page.
                            </p>
                        )}
                    </div>
                    <div>
                        <label className="form-label">Payment Date (optional)</label>
                        <input type="datetime-local" className="input-field"
                            value={form.paymentDate}
                            onChange={e => setForm(f => ({ ...f, paymentDate: e.target.value }))} />
                        <p className="text-xs text-gray-400 mt-1">Leave blank for current time</p>
                    </div>
                    <div className="sm:col-span-3 flex justify-end">
                        <button type="submit" disabled={submitting || records.length === 0} className="btn-primary px-8">
                            {submitting ? 'Processing...' : 'Record Payment'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Payments table */}
            <div className="card p-0 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                    <h2 className="section-title mb-0">Payment History ({payments.length})</h2>
                    <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                        Total: {payments.reduce((s, p) => s + p.amountPaid, 0).toLocaleString()} Rwf
                    </p>
                </div>
                {loading ? <Spinner /> : payments.length === 0 ? (
                    <p className="text-center text-gray-400 py-10">No payments recorded yet.</p>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 dark:bg-gray-800">
                                    <tr>
                                        <th className="table-th">#</th>
                                        <th className="table-th">Plate Number</th>
                                        <th className="table-th">Driver</th>
                                        <th className="table-th">Slot</th>
                                        <th className="table-th">Entry</th>
                                        <th className="table-th">Exit</th>
                                        <th className="table-th">Duration</th>
                                        <th className="table-th">Amount Paid</th>
                                        <th className="table-th">Payment Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {payments.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((pay, i) => {
                                        const rec = pay.parkingRecord
                                        return (
                                            <tr key={pay._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                                <td className="table-td text-gray-400">{(page - 1) * PER_PAGE + i + 1}</td>
                                                <td className="table-td font-semibold text-brand-600 dark:text-brand-400">
                                                    {rec?.car?.plateNumber}
                                                </td>
                                                <td className="table-td">{rec?.car?.driverName}</td>
                                                <td className="table-td">{rec?.parkingSlot?.slotNumber}</td>
                                                <td className="table-td">{fmt(rec?.entryTime)}</td>
                                                <td className="table-td">{fmt(rec?.exitTime)}</td>
                                                <td className="table-td">
                                                    {rec?.duration} hr{rec?.duration !== 1 ? 's' : ''}
                                                </td>
                                                <td className="table-td font-semibold text-emerald-600 dark:text-emerald-400">
                                                    {pay.amountPaid?.toLocaleString()} Rwf
                                                </td>
                                                <td className="table-td text-gray-400">{fmtDate(pay.paymentDate)}</td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <Pagination total={payments.length} page={page} perPage={PER_PAGE} onPage={setPage} />
                    </>
                )}
            </div>
        </div>
    )
}
