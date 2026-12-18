import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AuthContext from '../../context/authContext';
import NoteEditor from '../../pages/NoteEditor';
import { getNote, createNote, updateNote } from '../../api/notesApi';

jest.mock('../../api/notesApi', () => ({
    getNote: jest.fn(),
    createNote: jest.fn(),
    updateNote: jest.fn(),
}));

jest.mock('../../components/RichTextEditor', () => {
    const { createElement } = require('react');

    return {
        __esModule: true,
        default: ({ initialContent, onChange, disabled }) =>
            createElement('textarea', {
                'aria-label': 'Note content',
                defaultValue: initialContent,
                disabled,
                onChange: (event) => onChange?.(event.target.value),
            }),
    };
});

const renderEditor = (path) => {
    const logout = jest.fn();

    render(
        <AuthContext.Provider value={{ user: { name: 'Ali' }, logout }}>
            <MemoryRouter initialEntries={[path]}>
                <Routes>
                    <Route path="/" element={<div>Dashboard</div>} />
                    <Route path="/notes/new" element={<NoteEditor />} />
                    <Route path="/notes/:id" element={<NoteEditor />} />
                </Routes>
            </MemoryRouter>
        </AuthContext.Provider>
    );

    return { logout };
};

describe('NoteEditor', () => {
    beforeEach(() => {
        jest.resetAllMocks();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('renders the new note form', () => {
        renderEditor('/notes/new');

        expect(
            screen.getByRole('heading', { name: 'New note' })
        ).toBeInTheDocument();

        expect(screen.getByLabelText('Title')).toBeInTheDocument();
        expect(screen.getByLabelText('Note content')).toBeInTheDocument();

        expect(
            screen.getByRole('button', { name: 'Save' })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('button', { name: 'Cancel' })
        ).toBeInTheDocument();
    });

    it('does not create a note when the title is empty', async () => {
        const user = userEvent.setup();

        renderEditor('/notes/new');

        await user.click(screen.getByRole('button', { name: 'Save' }));

        expect(createNote).not.toHaveBeenCalled();
        expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    it('creates a note with a trimmed title and sanitized content', async () => {
        const user = userEvent.setup();

        createNote.mockResolvedValue({});

        renderEditor('/notes/new');

        await user.type(screen.getByLabelText('Title'), '  My note  ');

        fireEvent.change(screen.getByLabelText('Note content'), {
            target: {
                value: '<p>Hello</p><script>alert("x")</script>',
            },
        });

        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => {
            expect(createNote).toHaveBeenCalledWith({
                title: 'My note',
                content: '<p>Hello</p>',
            });
        });

        expect(await screen.findByText('Dashboard')).toBeInTheDocument();
    });

    it('shows the saving state while creating a note', async () => {
        const user = userEvent.setup();
        let resolveCreate;

        createNote.mockReturnValue(
            new Promise((resolve) => {
                resolveCreate = resolve;
            })
        );

        renderEditor('/notes/new');

        await user.type(screen.getByLabelText('Title'), 'Saving test');

        await user.click(screen.getByRole('button', { name: 'Save' }));

        expect(
            screen.getByRole('button', { name: 'Saving...' })
        ).toBeDisabled();

        await act(async () => {
            resolveCreate({});
        });

        expect(await screen.findByText('Dashboard')).toBeInTheDocument();
    });

    it('shows a save error and allows retrying', async () => {
        const user = userEvent.setup();

        createNote
            .mockRejectedValueOnce({
                response: {
                    data: { message: 'Network error' },
                },
            })
            .mockResolvedValueOnce({});

        renderEditor('/notes/new');

        await user.type(screen.getByLabelText('Title'), 'Retry test');

        await user.click(screen.getByRole('button', { name: 'Save' }));

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Network error'
        );

        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => {
            expect(createNote).toHaveBeenCalledTimes(2);
        });

        expect(await screen.findByText('Dashboard')).toBeInTheDocument();
    });

    it('logs out when saving returns 401', async () => {
        const user = userEvent.setup();

        createNote.mockRejectedValue({
            response: { status: 401 },
        });

        const { logout } = renderEditor('/notes/new');

        await user.type(screen.getByLabelText('Title'), 'Session test');

        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => {
            expect(logout).toHaveBeenCalledTimes(1);
        });
    });

    it('returns to Dashboard without confirmation when cancelling a clean note', async () => {
        const user = userEvent.setup();
        const confirmSpy = jest.spyOn(window, 'confirm');

        renderEditor('/notes/new');

        await user.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(confirmSpy).not.toHaveBeenCalled();

        expect(await screen.findByText('Dashboard')).toBeInTheDocument();
    });

    it('asks for confirmation when cancelling a dirty note', async () => {
        const user = userEvent.setup();

        const confirmSpy = jest
            .spyOn(window, 'confirm')
            .mockReturnValueOnce(false)
            .mockReturnValueOnce(true);

        renderEditor('/notes/new');

        await user.type(screen.getByLabelText('Title'), 'Unsaved note');

        await user.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(confirmSpy).toHaveBeenCalledTimes(1);

        expect(
            screen.getByRole('heading', { name: 'New note' })
        ).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(confirmSpy).toHaveBeenCalledTimes(2);

        expect(await screen.findByText('Dashboard')).toBeInTheDocument();
    });

    it('prevents beforeunload only when the note is dirty', async () => {
        const user = userEvent.setup();

        renderEditor('/notes/new');

        const cleanEvent = new Event('beforeunload', {
            cancelable: true,
        });

        fireEvent(window, cleanEvent);

        expect(cleanEvent.defaultPrevented).toBe(false);

        await user.type(screen.getByLabelText('Title'), 'Unsaved note');

        const dirtyEvent = new Event('beforeunload', {
            cancelable: true,
        });

        fireEvent(window, dirtyEvent);

        expect(dirtyEvent.defaultPrevented).toBe(true);
    });

    it('loads an existing note and updates it with sanitized content', async () => {
        const user = userEvent.setup();

        getNote.mockResolvedValue({
            title: 'Existing note',
            content: '<p>Safe</p><script>alert("x")</script>',
        });

        updateNote.mockResolvedValue({});

        renderEditor('/notes/n1');

        expect(
            await screen.findByRole('heading', { name: 'Edit note' })
        ).toBeInTheDocument();

        await waitFor(() => {
            expect(screen.getByLabelText('Title')).toHaveValue(
                'Existing note'
            );
        });

        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => {
            expect(updateNote).toHaveBeenCalledWith('n1', {
                title: 'Existing note',
                content: '<p>Safe</p>',
            });
        });

        expect(await screen.findByText('Dashboard')).toBeInTheDocument();
    });

    it('shows Note not found when the requested note does not exist', async () => {
        getNote.mockRejectedValue({
            response: { status: 404 },
        });

        renderEditor('/notes/n1');

        expect(await screen.findByText('Note not found')).toBeInTheDocument();

        expect(
            screen.getByRole('link', { name: 'Back to Dashboard' })
        ).toBeInTheDocument();
    });

    it('shows a load error and retries loading the note', async () => {
        const user = userEvent.setup();

        getNote
            .mockRejectedValueOnce({
                response: {
                    data: { message: 'Temporary error' },
                },
            })
            .mockResolvedValueOnce({
                title: 'Recovered note',
                content: '<p>Recovered content</p>',
            });

        renderEditor('/notes/n1');

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Temporary error'
        );

        await user.click(screen.getByRole('button', { name: 'Retry' }));

        await waitFor(() => {
            expect(screen.getByLabelText('Title')).toHaveValue(
                'Recovered note'
            );
        });

        expect(getNote).toHaveBeenCalledTimes(2);
    });

    it('shows the server message when loading fails', async () => {
        getNote.mockRejectedValue({
            response: {
                data: { message: 'Database unavailable' },
            },
        });

        renderEditor('/notes/n1');

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Database unavailable'
        );
    });

    it('logs out when loading a note returns 401', async () => {
        getNote.mockRejectedValue({
            response: { status: 401 },
        });

        const { logout } = renderEditor('/notes/n1');

        await waitFor(() => {
            expect(logout).toHaveBeenCalledTimes(1);
        });
    });
});
