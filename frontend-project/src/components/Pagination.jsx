export default function Pagination({ total, page, perPage, onPage }) {
    const totalPages = Math.ceil(total / perPage)
    if (totalPages <= 1) return null

    const pages = []
    for (let i = 1; i <= totalPages; i++) pages.push(i)

    return (
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">
                Showing <span className="font-semibold">{Math.min((page - 1) * perPage + 1, total)}</span>–
                <span className="font-semibold">{Math.min(page * perPage, total)}</span> of{' '}
                <span className="font-semibold">{total}</span>
            </p>
            <div className="flex items-center gap-1">
                <button
                    onClick={() => onPage(page - 1)}
                    disabled={page === 1}
                    className="px-2 py-1 rounded-md text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                    ‹
                </button>
                {pages.map(p => (
                    <button
                        key={p}
                        onClick={() => onPage(p)}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${p === page
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                            }`}
                    >
                        {p}
                    </button>
                ))}
                <button
                    onClick={() => onPage(page + 1)}
                    disabled={page === totalPages}
                    className="px-2 py-1 rounded-md text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                    ›
                </button>
            </div>
        </div>
    )
}
