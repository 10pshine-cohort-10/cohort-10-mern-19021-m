import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import NoteCard from '../components/NoteCard';
import { getNotes, deleteNote } from '../api/notesApi';
import { useAuth } from '../hooks/useAuth';

const LIMIT = 10;

function Dashboard() {
    const { logout } = useAuth();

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
    const [sessionExpired, setSessionExpired] = useState(false);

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

            let redirected = false;

            try {
                const data = await getNotes(
                    {
                        search: debouncedSearch || undefined,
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
    }, [debouncedSearch, page, reloadKey]);

    useEffect(() => {
        if (sessionExpired) {
            logout();
        }
    }, [sessionExpired, logout]);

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
                    <input
                        type="search"
                        value={search}
                        onChange={handleSearchChange}
                        placeholder="Search notes..."
                        aria-label="Search notes"
                        maxLength={100}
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