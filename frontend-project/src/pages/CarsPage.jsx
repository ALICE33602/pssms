import { useState, useEffect, useCallback } from 'react'
import { addCar, getAllCars } from '../api/carApi'
import { getAvailableSlots } from '../api/parkingSlotApi'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import Pagination from '../components/Pagination'

// Rwandan plate: 3 letters · space · 3 digits · space · 1 letter  e.g. RAB 123 A
const PLATE_REGEX = /^[A-Za-z]{3}\s\d{3}\s[A-Za-z]$/
const PHONE_REGEX = /^(\+?250)?(078|079|072|073)\d{7}$/
const PER_PAGE = 10

export default function CarsPage() {
    const [cars, setCars] = useState([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [form, setForm] = useState({ plateNumber: '', driverName: '', phoneNumber: '' })
    const [page, setPage] = useState(1)
    const [nextSlot, setNextSlot] = useState(null)   // suggested available slot after registration

    const fetchCars = useCallback(async () => {
        try {
            const res = await getAllCars()
            setCars(res.data)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { fetchCars() }, [fetchCars])

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

    const handleSubmit = async e => {
        e.preventDefault()
        setError(''); setSuccess(''); setNextSlot(null)

        // Plate validation
        const plate = form.plateNumber.trim().toUpperCase()
        if (!PLATE_REGEX.test(form.plateNumber.trim())) {
            setError('Plate must follow Rwandan format: 3 letters · space · 3 digits · space · 1 letter (e.g. RAB 123 A).')
            return
        }

        // Phone validation
        const cleaned = form.phoneNumber.trim().replace(/\s+/g, '')
        if (!PHONE_REGEX.test(cleaned)) {
            setError('Phone must be a valid Rwandan number: 078/079/072/073 followed by 7 digits (or +250 prefix).')
            return
        }

        setSubmitting(true)
        try {
            await addCar({
                plateNumber: plate,
                driverName: form.driverName.trim(),
                phoneNumber: form.phoneNumber.trim(),
            })
            setSuccess('Car registered successfully.')
            setForm({ plateNumber: '', driverName: '', phoneNumber: '' })
            setPage(1)
            fetchCars()

            // Fetch next available slot to suggest
            try {
                const slotRes = await getAvailableSlots()
                if (slotRes.data.length > 0) {
                    setNextSlot(slotRes.data[0])
                } else {
                    setNextSlot(null)
                }
            } catch { /* non-critical */ }
        } catch (err) {
            setError(err.response?.data?.message || err.message)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="page-title">Cars</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Register vehicles entering the parking facility.</p>
            </div>

            {/* Form */}
            <div className="card">
                <h2 className="section-title">Register New Car</h2>
                {error && <div className="mb-4"><Alert type="error" message={error} onClose={() => setError('')} /></div>}
                {success && <div className="mb-4"><Alert type="success" message={success} onClose={() => setSuccess('')} /></div>}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label className="form-label" htmlFor="plateNumber">Plate Number</label>
                        <input id="plateNumber" name="plateNumber" type="text"
                            className="input-field" placeholder="e.g. RAB 123 A"
                            value={form.plateNumber} onChange={handleChange} required />
                    </div>
                    <div>
                        <label className="form-label" htmlFor="driverName">Driver Name</label>
                        <input id="driverName" name="driverName" type="text"
                            className="input-field" placeholder="Full name"
                            value={form.driverName} onChange={handleChange} required />
                    </div>
                    <div>
                        <label className="form-label" htmlFor="phoneNumber">Phone Number</label>
                        <input id="phoneNumber" name="phoneNumber" type="text"
                            className="input-field" placeholder="e.g. 0781234567"
                            value={form.phoneNumber} onChange={handleChange} required />
                        <p className="text-xs text-gray-400 mt-1">Format: 078/079/072/073 + 7 digits</p>
                    </div>
                    <div className="sm:col-span-3 flex justify-end">
                        <button type="submit" disabled={submitting} className="btn-primary px-8">
                            {submitting ? 'Saving...' : 'Register Car'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Table */}
            <div className="card p-0 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800">
                    <h2 className="section-title mb-0">Registered Cars ({cars.length})</h2>
                </div>
                {loading ? <Spinner /> : cars.length === 0 ? (
                    <p className="text-center text-gray-400 py-10">No cars registered yet.</p>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 dark:bg-gray-800">
                                    <tr>
                                        <th className="table-th">#</th>
                                        <th className="table-th">Plate Number</th>
                                        <th className="table-th">Driver Name</th>
                                        <th className="table-th">Phone Number</th>
                                        <th className="table-th">Registered</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {cars.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((car, i) => (
                                        <tr key={car._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                            <td className="table-td text-gray-400">{(page - 1) * PER_PAGE + i + 1}</td>
                                            <td className="table-td font-semibold text-brand-600 dark:text-brand-400">{car.plateNumber}</td>
                                            <td className="table-td">{car.driverName}</td>
                                            <td className="table-td">{car.phoneNumber}</td>
                                            <td className="table-td text-gray-400">{new Date(car.createdAt).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <Pagination total={cars.length} page={page} perPage={PER_PAGE} onPage={setPage} />
                    </>
                )}
            </div>
        </div>
    )
}
