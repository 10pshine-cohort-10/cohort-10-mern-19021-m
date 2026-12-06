import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getNotes } from '../api/notesApi';

const LIMIT = 10;

function Dashboard() {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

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
    }, [debouncedSearch, page]);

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
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search notes..."
                        aria-label="Search notes"
                    />

                    {loading ? (
                        <p>Loading notes...</p>
                    ) : error ? (
                        <p role="alert">{error}</p>
                    ) : notes.length === 0 ? (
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
                                        {note.title}
                                    </li>
                                ))}
                            </ul>

                            <div>
                                <button
                                    type="button"
                                    onClick={() => setPage((p) => p - 1)}
                                    disabled={page === 1}
                                >
                                    Previous
                                </button>

                                <span>
                                    Page {page} of {totalPages}
                                </span>

                                <button
                                    type="button"
                                    onClick={() => setPage((p) => p + 1)}
                                    disabled={page >= totalPages}
                                >
                                    Next
                                </button>
                            </div>
                        </>
                    )}
                </section>
            </main>     
        </>
    );
 }
 
 export default Dashboard;