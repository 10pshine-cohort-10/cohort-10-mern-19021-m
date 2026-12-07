import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getNotes, deleteNote } from '../api/notesApi';

const LIMIT = 10;

function Dashboard() {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);
    const [deletingId, setDeletingId] = useState(null);
    const [deleteError, setDeleteError] = useState('');


    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        const controller = new AbortController();

        const loadNotes = async () => {
            setLoading(true);
            setError('');

            try {
                const data = await getNotes(
                    {
                        search: debouncedSearch || undefined,
                        page,
                        limit: LIMIT,
                    },
                    controller.signal
                );

                setNotes(data.items);
                setTotalPages(data.totalPages);
            } catch (err) {
                if (
                    err.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                setError(
                    err.response?.data?.message ||
                    'Failed to load notes'
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadNotes();

        return () => controller.abort();
    }, [debouncedSearch, page, reloadKey]);

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this note?')) {
            return;
        }

        setDeleteError('');
        setDeletingId(id);

        try {
            await deleteNote(id);

            if (notes.length === 1 && page > 1) {
                setPage((p) => p - 1);
            } else {
                setReloadKey((key) => key + 1);
            }
        } catch (err) {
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

    const handlePageChange = (newPage) => {
        setDeleteError('');
        setPage(newPage);
    };

    return (
        <>
            <Navbar />

            <main className="page">
                <h1>Dashboard</h1>
                <p>Welcome to Notes App</p>
                <section aria-label="Your notes">
                    <h2>Your Notes</h2>

                    <input
                        type="search"
                        value={search}
                        onChange={handleSearchChange}
                        placeholder="Search notes..."
                        aria-label="Search notes"
                    />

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
                                <p>
                                    {debouncedSearch
                                        ? 'No notes found'
                                        : 'No notes yet'}
                                </p>
                            ) : (
                                <>
                                    <ul>
                                        {notes.map((note) => (
                                            <li key={note._id}>
                                                {note.title}{' '}

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(note._id)
                                                    }
                                                    disabled={deletingId !== null}
                                                >
                                                    {deletingId === note._id
                                                        ? 'Deleting...'
                                                        : 'Delete'}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>

                                    <div>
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