import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import DOMPurify from 'dompurify';
import Navbar from '../components/Navbar';
import RichTextEditor from '../components/RichTextEditor';
import { getNote, createNote, updateNote } from '../api/notesApi';
import { useAuth } from '../hooks/useAuth';

function NoteEditor() {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const { logout } = useAuth();

    const isMountedRef = useRef(true);

    const [title, setTitle] = useState('');
    const [initialContent, setInitialContent] = useState('');
    const [content, setContent] = useState('');

    const [loading, setLoading] = useState(isEdit);
    const [loadError, setLoadError] = useState('');
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);
    const [sessionExpired, setSessionExpired] = useState(false);
    const [isDirty, setIsDirty] = useState(false);

    useEffect(() => {
        if (!isEdit) {
            return;
        }

        const controller = new AbortController();

        const loadNote = async () => {
            setLoading(true);
            setLoadError('');

            try {
                const note = await getNote(id, controller.signal);

                const safeContent = DOMPurify.sanitize(note.content || '');

                setTitle(note.title);
                setInitialContent(safeContent);
                setContent(safeContent);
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

                if (err.response?.status === 400 || err.response?.status === 404) {
                    setLoadError('Note not found');
                    return;
                }

                setLoadError(
                    err.response?.data?.message ||
                    'Failed to load note'
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        void loadNote();

        return () => controller.abort();
    }, [id, isEdit, reloadKey]);

    useEffect(() => {
        if (sessionExpired) {
            logout();
        }
    }, [sessionExpired, logout]);

    useEffect(() => {
        isMountedRef.current = true;

        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const handleContentChange = (html) => {
        setContent(html);
        setIsDirty(true);
    };

    const handleCancel = () => {
        if (
            isDirty &&
            !window.confirm('Discard unsaved changes?')
        ) {
            return;
        }

        void navigate('/');
    };

    useEffect(() => {
        if (!isDirty) {
            return;
        }

        const handleBeforeUnload = (e) => {
            e.preventDefault();
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [isDirty]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const trimmedTitle = title.trim();

        if (!trimmedTitle) {
            setSaveError('Title is required');
            return;
        }

        setSaving(true);
        setSaveError('');

        const noteData = {
            title: trimmedTitle,
            content: DOMPurify.sanitize(content),
        };

        try {
            if (isEdit) {
                await updateNote(id, noteData);
            } else {
                await createNote(noteData);
            }

            if (!isMountedRef.current) {
                return;
            }

            void navigate('/');
        } catch (err) {
            if (!isMountedRef.current) {
                return;
            }

            if (err.response?.status === 401) {
                logout();
                setSaving(false);
                return;
            }

            setSaveError(
                err.response?.data?.message ||
                'Failed to save note'
            );

            setSaving(false);
        }
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <main className="page">
                    <p>Loading note...</p>
                </main>
            </>
        );
    }

    if (loadError) {
        return (
            <>
                <Navbar />

                <main className="page">
                    <p role="alert">{loadError}</p>

                    {loadError === 'Note not found' ? (
                        <Link to="/">Back to Dashboard</Link>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setReloadKey((key) => key + 1)}
                        >
                            Retry
                        </button>
                    )}
                </main>
            </>
        );
    }

    return (
        <>
            <Navbar />

            <main className="page">
                <header className="editor-header">
                    <h1>{isEdit ? 'Edit note' : 'New note'}</h1>
                </header>

                <form className="editor-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="note-title">
                            Title
                        </label>

                        <input
                            id="note-title"
                            type="text"
                            value={title}
                            onChange={(e) => {
                                setTitle(e.target.value);
                                setSaveError('');
                                setIsDirty(true);
                            }}
                            placeholder="Enter note title"
                            maxLength={100}
                            disabled={saving}
                        />
                    </div>

                    <RichTextEditor
                        initialContent={initialContent}
                        onChange={handleContentChange}
                        disabled={saving}
                    />

                    {saveError && (
                        <p role="alert">{saveError}</p>
                    )}

                    <div className="editor-actions">
                        <button
                            type="submit"
                            disabled={saving}
                        >
                            {saving ? 'Saving...' : 'Save'}
                        </button>

                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={saving}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </main>
        </>
    );
}

export default NoteEditor;
