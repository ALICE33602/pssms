import { useState, useEffect, useCallback } from 'react'
import { addSlot, getAllSlots } from '../api/parkingSlotApi'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import Pagination from '../components/Pagination'

const PER_PAGE = 10

export default function ParkingSlotsPage() {
    const [slots, setSlots] = useState([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [form, setForm] = useState({ slotNumber: '', slotStatus: 'available' })
    const [page, setPage] = useState(1)

    const fetchSlots = useCallback(async () => {
        try {
            const res = await getAllSlots()
            setSlots(res.data)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { fetchSlots() }, [fetchSlots])

    const handleSubmit = async e => {
        e.preventDefault()
        setError(''); setSuccess('')
        setSubmitting(true)
        try {
            await addSlot({
                slotNumber: form.slotNumber.trim().toUpperCase(),
                slotStatus: form.slotStatus,
            })
            setSuccess(`Slot ${form.slotNumber.toUpperCase()} added successfully.`)
            setForm({ slotNumber: '', slotStatus: 'available' })
            setPage(1)
            fetchSlots()
        } catch (err) {
            setError(err.message)
        } finally {
            setSubmitting(false)
        }
    }

    const available = slots.filter(s => s.slotStatus === 'available').length
    const occupied = slots.filter(s => s.slotStatus === 'occupied').length

    return (
        <div className="space-y-6">
            <div>
                <h1 className="page-title">Parking Slots</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage parking bays in the facility.</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: 'Total Slots', value: slots.length, color: 'text-brand-600 dark:text-brand-400' },
                    { label: 'Available', value: available, color: 'text-emerald-600 dark:text-emerald-400' },
                    { label: 'Occupied', value: occupied, color: 'text-red-600 dark:text-red-400' },
                ].map(stat => (
                    <div key={stat.label} className="card text-center py-4">
                        <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* Form */}
            <div className="card">
                <h2 className="section-title">Add New Slot</h2>
                {error && <div className="mb-4"><Alert type="error" message={error} onClose={() => setError('')} /></div>}
                {success && <div className="mb-4"><Alert type="success" message={success} onClose={() => setSuccess('')} /></div>}

                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 items-end">
                    <div className="flex-1">
                        <label className="form-label" htmlFor="slotNumber">Slot Number</label>
                        <input id="slotNumber" name="slotNumber" type="text"
                            className="input-field" placeholder="e.g. A1, B2, P-01"
                            value={form.slotNumber}
                            onChange={e => setForm(f => ({ ...f, slotNumber: e.target.value }))} required />
                    </div>
                    <div className="w-48">
                        <label className="form-label" htmlFor="slotStatus">Initial Status</label>
                        <select id="slotStatus" className="input-field"
                            value={form.slotStatus}
                            onChange={e => setForm(f => ({ ...f, slotStatus: e.target.value }))}>
                            <option value="available">Available</option>
                            <option value="occupied">Occupied</option>
                        </select>
                    </div>
                    <button type="submit" disabled={submitting} className="btn-primary px-8 py-2">
                        {submitting ? 'Adding...' : 'Add Slot'}
                    </button>
                </form>
            </div>

            {/* Visual grid */}
            <div className="card">
                <h2 className="section-title">Slot Overview</h2>
                {loading ? <Spinner /> : slots.length === 0 ? (
                    <p className="text-center text-gray-400 py-8">No slots added yet.</p>
                ) : (
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
                        {slots.map(slot => (
                            <div key={slot._id}
                                className={`rounded-xl border-2 p-3 text-center transition-all ${slot.slotStatus === 'available'
                                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-700'
                                    : 'border-red-400 bg-red-50 dark:bg-red-950/40 dark:border-red-700'
                                    }`}>
                                <p className={`font-bold text-sm ${slot.slotStatus === 'available'
                                    ? 'text-emerald-700 dark:text-emerald-300'
                                    : 'text-red-700 dark:text-red-300'
                                    }`}>{slot.slotNumber}</p>
                                <p className={`text-xs mt-0.5 capitalize ${slot.slotStatus === 'available'
                                    ? 'text-emerald-500 dark:text-emerald-400'
                                    : 'text-red-500 dark:text-red-400'
                                    }`}>{slot.slotStatus}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Table */}
            <div className="card p-0 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800">
                    <h2 className="section-title mb-0">All Slots ({slots.length})</h2>
                </div>
                {loading ? <Spinner /> : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 dark:bg-gray-800">
                                    <tr>
                                        <th className="table-th">#</th>
                                        <th className="table-th">Slot Number</th>
                                        <th className="table-th">Status</th>
                                        <th className="table-th">Added</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {slots.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((slot, i) => (
                                        <tr key={slot._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                            <td className="table-td text-gray-400">{(page - 1) * PER_PAGE + i + 1}</td>
                                            <td className="table-td font-semibold">{slot.slotNumber}</td>
                                            <td className="table-td">
                                                <span className={slot.slotStatus === 'available' ? 'badge-available' : 'badge-occupied'}>
                                                    {slot.slotStatus}
                                                </span>
                                            </td>
                                            <td className="table-td text-gray-400">{new Date(slot.createdAt).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <Pagination total={slots.length} page={page} perPage={PER_PAGE} onPage={setPage} />
                    </>
                )}
            </div>
        </div>
    )
}
