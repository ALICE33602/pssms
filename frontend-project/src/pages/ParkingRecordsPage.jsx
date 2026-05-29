import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import ConfirmModal from '../components/ConfirmModal'
import Pagination from '../components/Pagination'

const fmt = (d) => d ? new Date(d).toLocaleString() : '—'
const PLATE_REGEX = /^(?=.*[A-Za-z])(?=.*[0-9])[A-Za-z0-9\s\-]+$/
const PER_PAGE = 10

function getApiError(err) {
    return err?.response?.data?.message || err?.message || 'An unexpected error occurred.'
}

export default function ParkingRecordsPage() {
    const [records, setRecords] = useState([])
    const [cars, setCars] = useState([])
    const [slots, setSlots] = useState([])
    const [allSlots, setAllSlots] = useState([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // New entry form
    const [form, setForm] = useState({ car: '', parkingSlot: '', entryTime: '' })

    // Exit mode
    const [exitId, setExitId] = useState(null)
    const [exitTime, setExitTime] = useState('')

    // Edit mode
    const [editId, setEditId] = useState(null)
    const [editForm, setEditForm] = useState({ car: '', parkingSlot: '', entryTime: '' })

    const [bill, setBill] = useState(null)
    const [deleteTarget, setDeleteTarget] = useState(null)
    const [page, setPage] = useState(1)
    const navigate = useNavigate()

    const fetchAll = useCallback(async () => {
        try {
            const [recRes, carRes, slotRes, allSlotRes] = await Promise.all([
                api.get('/parking-records'),
                api.get('/cars'),
                api.get('/parking-slots/available'),
                api.get('/parking-slots'),
            ])
            setRecords(recRes.data)
            setCars(carRes.data)
            setSlots(slotRes.data)
            setAllSlots(allSlotRes.data)
        } catch (err) {
            setError(getApiError(err))
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { fetchAll() }, [fetchAll])

    // ── Create entry ──
    const handleCreate = async e => {
        e.preventDefault()
        setError(''); setSuccess(''); setBill(null)
        setSubmitting(true)
        try {
            await api.post('/parking-records', {
                car: form.car,
                parkingSlot: form.parkingSlot,
                entryTime: form.entryTime || undefined,
            })
            setSuccess('Parking record created — car has entered.')
            setForm({ car: '', parkingSlot: '', entryTime: '' })
            setPage(1)
            fetchAll()
        } catch (err) {
            setError(getApiError(err))
        } finally {
            setSubmitting(false)
        }
    }

    // ── Record exit ──
    const handleExit = async e => {
        e.preventDefault()
        setError(''); setSuccess(''); setBill(null)
        setSubmitting(true)
        try {
            const res = await api.put(`/parking-records/${exitId}`, {
                exitTime: exitTime || undefined,
            })
            setSuccess('Exit recorded successfully.')
            setBill(res.data.bill ? { ...res.data.bill, recordId: exitId } : null)
            setExitId(null)
            setExitTime('')
            fetchAll()
        } catch (err) {
            setError(getApiError(err))
        } finally {
            setSubmitting(false)
        }
    }

    // ── Open edit ──
    const openEdit = (rec) => {
        setEditId(rec._id)
        setEditForm({
            car: rec.car?._id || '',
            parkingSlot: rec.parkingSlot?._id || '',
            entryTime: rec.entryTime ? new Date(rec.entryTime).toISOString().slice(0, 16) : '',
        })
        setExitId(null)
        setError(''); setSuccess('')
    }

    // ── Save edit ──
    const handleEdit = async e => {
        e.preventDefault()
        setError(''); setSuccess('')
        setSubmitting(true)
        try {
            await api.patch(`/parking-records/${editId}`, {
                car: editForm.car,
                parkingSlot: editForm.parkingSlot,
                entryTime: editForm.entryTime || undefined,
            })
            setSuccess('Record updated successfully.')
            setEditId(null)
            fetchAll()
        } catch (err) {
            // fallback to PUT if PATCH not supported
            try {
                await api.put(`/parking-records/${editId}/edit`, {
                    car: editForm.car,
                    parkingSlot: editForm.parkingSlot,
                    entryTime: editForm.entryTime || undefined,
                })
                setSuccess('Record updated successfully.')
                setEditId(null)
                fetchAll()
            } catch {
                setError(getApiError(err))
            }
        } finally {
            setSubmitting(false)
        }
    }

    // ── Delete ──
    const handleDelete = async () => {
        try {
            await api.delete(`/parking-records/${deleteTarget}`)
            setSuccess('Record deleted.')
            setDeleteTarget(null)
            fetchAll()
        } catch (err) {
            setError(getApiError(err))
            setDeleteTarget(null)
        }
    }

    // Slots available for edit: available slots + the slot currently assigned to this record
    const slotsForEdit = (rec) => {
        const current = allSlots.find(s => s._id === editForm.parkingSlot)
        const available = slots.filter(s => s._id !== editForm.parkingSlot)
        return current ? [current, ...available] : available
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="page-title">Parking Records</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Log car entry and exit sessions.</p>
            </div>

            {error && <Alert type="error" message={error} onClose={() => setError('')} />}
            {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

            {/* Bill preview */}
            {bill && (
                <div className="card border-brand-300 dark:border-brand-700 bg-brand-50 dark:bg-brand-950/30">
                    <h2 className="section-title text-brand-700 dark:text-brand-300">Session Bill</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                        {[
                            ['Plate Number', bill.plateNumber],
                            ['Driver', bill.driverName],
                            ['Entry Time', fmt(bill.entryTime)],
                            ['Exit Time', fmt(bill.exitTime)],
                            ['Duration', `${bill.duration} hr${bill.duration !== 1 ? 's' : ''}`],
                            ['Amount Due', `${bill.amountDue.toLocaleString()} Rwf`],
                        ].map(([k, v]) => (
                            <div key={k}>
                                <p className="text-gray-500 dark:text-gray-400 text-xs">{k}</p>
                                <p className="font-semibold text-gray-900 dark:text-white">{v}</p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                        <p className="text-xs text-gray-400">Session complete — proceed to payment.</p>
                        <button
                            onClick={() => navigate(`/payments?record=${bill.recordId}`)}
                            className="btn-primary text-sm px-4 py-1.5"
                        >
                            Go to Payments →
                        </button>
                    </div>
                </div>
            )}

            {/* ── New Entry form ── */}
            <div className="card">
                <h2 className="section-title">New Entry</h2>
                <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label className="form-label">Car (Plate Number)</label>
                        <select className="input-field" value={form.car}
                            onChange={e => setForm(f => ({ ...f, car: e.target.value }))} required>
                            <option value="">Select car...</option>
                            {cars.map(c => (
                                <option key={c._id} value={c._id}>{c.plateNumber} — {c.driverName}</option>
                            ))}
                        </select>
                        <p className="text-xs text-gray-400 mt-1">Plate must contain letters &amp; numbers (e.g. RAB 123 A)</p>
                    </div>
                    <div>
                        <label className="form-label">Available Slot</label>
                        <select className="input-field" value={form.parkingSlot}
                            onChange={e => setForm(f => ({ ...f, parkingSlot: e.target.value }))} required>
                            <option value="">Select slot...</option>
                            {slots.map(s => (
                                <option key={s._id} value={s._id}>{s.slotNumber}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="form-label">Entry Time (optional)</label>
                        <input type="datetime-local" className="input-field"
                            value={form.entryTime}
                            onChange={e => setForm(f => ({ ...f, entryTime: e.target.value }))} />
                        <p className="text-xs text-gray-400 mt-1">Leave blank to use current time</p>
                    </div>
                    <div className="sm:col-span-3 flex justify-end">
                        <button type="submit" disabled={submitting} className="btn-primary px-8">
                            {submitting ? 'Saving...' : 'Record Entry'}
                        </button>
                    </div>
                </form>
            </div>

            {/* ── Edit form ── */}
            {editId && (
                <div className="card border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-950/30">
                    <h2 className="section-title text-blue-700 dark:text-blue-300">Edit Record</h2>
                    <form onSubmit={handleEdit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="form-label">Car (Plate Number)</label>
                            <select className="input-field" value={editForm.car}
                                onChange={e => setEditForm(f => ({ ...f, car: e.target.value }))} required>
                                <option value="">Select car...</option>
                                {cars.map(c => (
                                    <option key={c._id} value={c._id}>{c.plateNumber} — {c.driverName}</option>
                                ))}
                            </select>
                            <p className="text-xs text-gray-400 mt-1">Plate must contain letters &amp; numbers (e.g. RAB 123 A)</p>
                        </div>
                        <div>
                            <label className="form-label">Parking Slot</label>
                            <select className="input-field" value={editForm.parkingSlot}
                                onChange={e => setEditForm(f => ({ ...f, parkingSlot: e.target.value }))} required>
                                <option value="">Select slot...</option>
                                {[
                                    ...allSlots.filter(s => s._id === editForm.parkingSlot),
                                    ...slots.filter(s => s._id !== editForm.parkingSlot),
                                ].map(s => (
                                    <option key={s._id} value={s._id}>{s.slotNumber}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="form-label">Entry Time</label>
                            <input type="datetime-local" className="input-field"
                                value={editForm.entryTime}
                                onChange={e => setEditForm(f => ({ ...f, entryTime: e.target.value }))} />
                        </div>
                        <div className="sm:col-span-3 flex justify-end gap-2">
                            <button type="button" onClick={() => setEditId(null)} className="btn-secondary">
                                Cancel
                            </button>
                            <button type="submit" disabled={submitting} className="btn-primary px-8">
                                {submitting ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ── Exit form ── */}
            {exitId && (
                <div className="card border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30">
                    <h2 className="section-title text-amber-700 dark:text-amber-300">Record Exit</h2>
                    <form onSubmit={handleExit} className="flex flex-col sm:flex-row gap-4 items-end">
                        <div className="flex-1">
                            <label className="form-label">Exit Time (optional)</label>
                            <input type="datetime-local" className="input-field"
                                value={exitTime} onChange={e => setExitTime(e.target.value)} />
                            <p className="text-xs text-gray-400 mt-1">Leave blank to use current time</p>
                        </div>
                        <div className="flex gap-2">
                            <button type="button" onClick={() => { setExitId(null); setExitTime('') }}
                                className="btn-secondary">Cancel</button>
                            <button type="submit" disabled={submitting} className="btn-success">
                                {submitting ? 'Saving...' : 'Confirm Exit'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ── Records table ── */}
            <div className="card p-0 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800">
                    <h2 className="section-title mb-0">All Records ({records.length})</h2>
                </div>
                {loading ? <Spinner /> : records.length === 0 ? (
                    <p className="text-center text-gray-400 py-10">No parking records yet.</p>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 dark:bg-gray-800">
                                    <tr>
                                        <th className="table-th">#</th>
                                        <th className="table-th">Plate</th>
                                        <th className="table-th">Driver</th>
                                        <th className="table-th">Slot</th>
                                        <th className="table-th">Entry Time</th>
                                        <th className="table-th">Exit Time</th>
                                        <th className="table-th">Duration</th>
                                        <th className="table-th">Amount</th>
                                        <th className="table-th">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {records.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((rec, i) => (
                                        <tr key={rec._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                            <td className="table-td text-gray-400">{(page - 1) * PER_PAGE + i + 1}</td>
                                            <td className="table-td font-semibold text-brand-600 dark:text-brand-400">
                                                {rec.car?.plateNumber}
                                            </td>
                                            <td className="table-td">{rec.car?.driverName}</td>
                                            <td className="table-td">{rec.parkingSlot?.slotNumber}</td>
                                            <td className="table-td">{fmt(rec.entryTime)}</td>
                                            <td className="table-td">{rec.exitTime ? fmt(rec.exitTime) : (
                                                <span className="badge-occupied">Active</span>
                                            )}</td>
                                            <td className="table-td">
                                                {rec.duration ? `${rec.duration} hr${rec.duration !== 1 ? 's' : ''}` : '—'}
                                            </td>
                                            <td className="table-td font-medium">
                                                {rec.duration ? `${(rec.duration * 500).toLocaleString()} Rwf` : '—'}
                                            </td>
                                            <td className="table-td">
                                                <div className="flex gap-2 flex-wrap">
                                                    {!rec.exitTime && (
                                                        <>
                                                            <button
                                                                onClick={() => { openEdit(rec); setBill(null) }}
                                                                className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-md hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors font-medium"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                onClick={() => { setExitId(rec._id); setExitTime(''); setBill(null); setEditId(null) }}
                                                                className="text-xs bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300 px-2 py-1 rounded-md hover:bg-amber-200 dark:hover:bg-amber-800 transition-colors font-medium"
                                                            >
                                                                Exit
                                                            </button>
                                                        </>
                                                    )}
                                                    <button
                                                        onClick={() => setDeleteTarget(rec._id)}
                                                        className="text-xs bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 px-2 py-1 rounded-md hover:bg-red-200 dark:hover:bg-red-800 transition-colors font-medium"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <Pagination total={records.length} page={page} perPage={PER_PAGE} onPage={setPage} />
                    </>
                )}
            </div>

            <ConfirmModal
                open={!!deleteTarget}
                title="Delete Record"
                message="Are you sure you want to delete this parking record? This action cannot be undone."
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    )
}
