import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import NoteCard from '../components/NoteCard';
import { getNotes, deleteNote } from '../api/notesApi';
import { useAuth } from '../hooks/useAuth';

const LIMIT = 10;

const SORT_OPTIONS = [
    { value: 'newest', label: 'Newest first' },
    { value: 'oldest', label: 'Oldest first' },
    { value: 'title', label: 'Title (A–Z)' },
];

const PERIOD_OPTIONS = [
    { value: 'all', label: 'Any time' },
    { value: 'week', label: 'Past 7 days' },
    { value: 'month', label: 'Past 30 days' },
];

function Dashboard() {
    const { logout } = useAuth();

    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [sort, setSort] = useState('newest');
    const [period, setPeriod] = useState('all');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);
    const [deletingId, setDeletingId] = useState(null);
    const [deleteError, setDeleteError] = useState('');
    const [sessionExpired, setSessionExpired] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            const next = search.trim();
            if (next === debouncedSearch) return;
            setDebouncedSearch(next);
            setPage(1);
        }, 400);

        return () => clearTimeout(timer);
    }, [search, debouncedSearch]);

    useEffect(() => {
        const controller = new AbortController();

        const loadNotes = async () => {
            setLoading(true);
            setError('');

            let redirected = false;

            try {
                const data = await getNotes(
                    {
                        search: debouncedSearch || undefined,
                        sort,
                        period,
                        page,
                        limit: LIMIT,
                    },
                    controller.signal
                );

                if (data.total > 0 && page > data.totalPages) {
                    redirected = true;
                    setPage(data.totalPages);
                    return;
                }

                setNotes(data.items);
                setTotalPages(data.totalPages);
            } catch (err) {
                if (
                    err.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                if (err.response?.status === 401) {
                    setSessionExpired(true);
                    return;
                }

                setError(
                    err.response?.data?.message ||
                    'Failed to load notes'
                );
            } finally {
                if (!controller.signal.aborted && !redirected) {
                    setLoading(false);
                }
            }
        };

        void loadNotes();

        return () => controller.abort();
    }, [debouncedSearch, sort, period, page, reloadKey]);

    useEffect(() => {
        if (sessionExpired) {
            logout();
        }
    }, [sessionExpired, logout]);

    const hasFilters = debouncedSearch !== '' || period !== 'all';

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this note?')) {
            return;
        }

        setDeleteError('');
        setDeletingId(id);

        try {
            await deleteNote(id);
            setReloadKey((key) => key + 1);
        } catch (err) {
            if (err.response?.status === 401) {
                logout();
                return;
            }
            
            setDeleteError(
                err.response?.data?.message ||
                'Failed to delete note'
            );
        } finally {
            setDeletingId(null);
        }
    };

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
        setDeleteError('');
    };

    const handleSortChange = (e) => {
        setSort(e.target.value);
        setPage(1);
        setDeleteError('');
    };

    const handlePeriodChange = (e) => {
        setPeriod(e.target.value);
        setPage(1);
        setDeleteError('');
    };

    const handleClearFilters = () => {
        setSearch('');
        setDebouncedSearch('');
        setPeriod('all');
        setPage(1);
        setDeleteError('');
    };

    const handlePageChange = (newPage) => {
        setDeleteError('');
        setPage(newPage);
    };

    return (
        <>
            <Navbar />

            <main className="page">
                <header className="dashboard-header">
                    <div>
                        <h1>My Notes</h1>
                        <p>Welcome to Notes App</p>
                    </div>
                    
                    <Link to="/notes/new" className="new-note-link">
                       New note
                    </Link>
                </header>

                <section aria-label="Your notes">
                    <div className="notes-toolbar">
                        <input
                            type="search"
                            value={search}
                            onChange={handleSearchChange}
                            placeholder="Search notes..."
                            aria-label="Search notes"
                            maxLength={100}
                        />

                        <div className="toolbar-field">
                            <label htmlFor="sort-select">Sort by</label>
                            <select
                                id="sort-select"
                                value={sort}
                                onChange={handleSortChange}
                            >
                                {SORT_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="toolbar-field">
                            <label htmlFor="period-select">Updated</label>
                            <select
                                id="period-select"
                                value={period}
                                onChange={handlePeriodChange}
                            >
                                {PERIOD_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <p>Loading notes...</p>
                    ) : error ? (
                        <>
                            <p role="alert">{error}</p>

                            <button
                                type="button"
                                onClick={() =>
                                    setReloadKey((key) => key + 1)
                                }
                            >
                                Retry
                            </button>
                        </>
                    ) : (
                        <>
                            {deleteError && (
                                <p role="alert">{deleteError}</p>
                            )}
                            
                            {notes.length === 0 ? (
                                <>
                                    <p>
                                        {hasFilters
                                            ? 'No notes found'
                                            : 'No notes yet'}
                                    </p>

                                    {hasFilters && (
                                        <button
                                            type="button"
                                            className="btn-secondary"
                                            onClick={handleClearFilters}
                                        >
                                            Clear filters
                                        </button>
                                    )}
                                </>
                            ) : (
                                <>                
                                    <div className="notes-grid">
                                        {notes.map((note) => (
                                            <NoteCard
                                                key={note._id}
                                                note={note}
                                                onDelete={handleDelete}
                                                deleting={
                                                    deletingId === note._id
                                                }
                                                disabled={
                                                    deletingId !== null
                                                }
                                            />
                                        ))}
                                    </div>

                                    <div className="pagination">
                                        <button
                                            type="button"
                                            onClick={() => handlePageChange(page - 1)}
                                            disabled={page === 1}
                                        >
                                            Previous
                                        </button>

                                        <span>
                                            Page {page} of {totalPages}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => handlePageChange(page + 1)}
                                            disabled={page >= totalPages}
                                        >
                                            Next
                                        </button>
                                    </div>
                                </>
                           )}
                        </>
                    )}
                </section>
            </main>     
        </>
    );  
}

export default Dashboard;