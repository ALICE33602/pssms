export default function ConfirmModal({ open, title, message, onConfirm, onCancel }) {
    if (!open) return null
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
            <div className="card max-w-md w-full shadow-xl">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">{message}</p>
                <div className="flex gap-3 justify-end">
                    <button onClick={onCancel} className="btn-secondary">Cancel</button>
                    <button onClick={onConfirm} className="btn-danger">Delete</button>
                </div>
            </div>
        </div>
    )
}
