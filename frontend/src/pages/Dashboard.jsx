import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getNotes } from '../api/notesApi';

function Dashboard() {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        const loadNotes = async () => {
            setLoading(true);
            setError('');

            try {
                const data = await getNotes(
                    { page: 1, limit: 10 },
                    controller.signal
                );

                setNotes(data.items);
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
    }, []);

    return (
        <>
            <Navbar />

            <main className="page">
                <h1>Dashboard</h1>
                <p>Welcome to Notes App</p>
                <section aria-label="Your notes">
                    <h2>Your Notes</h2>

                    {loading ? (
                        <p>Loading notes...</p>
                    ) : error ? (
                        <p role="alert">{error}</p>
                    ) : notes.length === 0 ? (
                        <p>No notes yet</p>
                    ) : (
                        <ul>
                            {notes.map((note) => (
                                <li key={note._id}>
                                    {note.title}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </main>     
        </>
    );
 }
 
 export default Dashboard;