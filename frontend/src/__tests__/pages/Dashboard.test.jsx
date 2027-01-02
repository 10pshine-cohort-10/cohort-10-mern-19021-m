import { render, screen, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AuthContext from '../../context/authContext';
import Dashboard from '../../pages/Dashboard';
import { getNotes, deleteNote } from '../../api/notesApi';

jest.mock('../../api/notesApi', () => ({
    getNotes: jest.fn(),
    deleteNote: jest.fn(),
}));

const note = {
    _id: 'n1',
    title: 'Shopping list',
    content: '<p>Milk</p>',
    createdAt: '2026-01-15T12:00:00.000Z',
};

const page = (items, extra = {}) => ({
    items,
    total: items.length,
    totalPages: 1,
    ...extra,
});

const renderDashboard = () => {
    const logout = jest.fn();

    render(
        <AuthContext.Provider
            value={{ user: { name: 'Ali' }, logout }}
        >
            <MemoryRouter>
                <Dashboard />
            </MemoryRouter>
        </AuthContext.Provider>
    );

    return { logout };
};

describe('Dashboard', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    it('loads and displays notes successfully', async () => {
        getNotes.mockResolvedValue(page([note]));

        renderDashboard();

        expect(screen.getByText('Loading notes...')).toBeInTheDocument();

        expect(
            await screen.findByRole('link', { name: 'Shopping list' })
        ).toBeInTheDocument();

        expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
        expect(
            screen.getByRole('heading', { name: 'My Notes' })
        ).toBeInTheDocument();

        expect(
            screen.getByRole('link', { name: 'New note' })
        ).toHaveAttribute('href', '/notes/new');

        expect(getNotes).toHaveBeenCalledWith(
            { search: undefined, sort: 'newest', period: 'all', page: 1, limit: 10 },
            expect.any(AbortSignal)
        );
    });

    it('displays an empty state when there are no notes', async () => {
        getNotes.mockResolvedValue(page([]));

        renderDashboard();

        expect(await screen.findByText('No notes yet')).toBeInTheDocument();
    });

    it('displays an error and retries loading notes', async () => {
        getNotes
            .mockRejectedValueOnce({
                response: {
                    data: { message: 'Server down' },
                },
            })
            .mockResolvedValueOnce(page([note]));

        const actor = userEvent.setup();

        renderDashboard();

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Server down'
        );

        await actor.click(screen.getByRole('button', { name: 'Retry' }));

        expect(
            await screen.findByRole('link', { name: 'Shopping list' })
        ).toBeInTheDocument();

        expect(getNotes).toHaveBeenCalledTimes(2);
    });

    it('displays a fallback message for a generic loading error', async () => {
        getNotes.mockRejectedValue(new Error('x'));

        renderDashboard();

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Failed to load notes'
        );
    });

    it('debounces search input by 400 milliseconds', async () => {
        jest.useFakeTimers();

        const actor = userEvent.setup({
            advanceTimers: jest.advanceTimersByTime,
        });

        getNotes.mockResolvedValueOnce(page([note]));

        renderDashboard();

        expect(
            await screen.findByRole('link', { name: 'Shopping list' })
        ).toBeInTheDocument();

        getNotes.mockResolvedValue(page([]));

        await actor.type(
            screen.getByRole('searchbox', { name: 'Search notes' }),
            'milk'
        );

        expect(getNotes).toHaveBeenCalledTimes(1);

        await act(async () => {
            jest.advanceTimersByTime(400);
        });

        expect(await screen.findByText('No notes found')).toBeInTheDocument();

        expect(getNotes).toHaveBeenLastCalledWith(
            { search: 'milk', sort: 'newest', period: 'all', page: 1, limit: 10 },
            expect.any(AbortSignal)
        );
    });

    it('supports pagination between pages', async () => {
        getNotes.mockResolvedValue(
            page([note], { total: 25, totalPages: 3 })
        );

        const actor = userEvent.setup();

        renderDashboard();

        expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();

        expect(
            screen.getByRole('button', { name: 'Previous' })
        ).toBeDisabled();

        await actor.click(screen.getByRole('button', { name: 'Next' }));

        expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();

        expect(getNotes).toHaveBeenLastCalledWith(
            { search: undefined, sort: 'newest', period: 'all', page: 2, limit: 10 },
            expect.any(AbortSignal)
        );
    });

    it('redirects to the last available page when the current page is out of range', async () => {
        getNotes
            .mockResolvedValueOnce(
                page([note], { total: 25, totalPages: 3 })
            )
            .mockResolvedValueOnce({
                items: [],
                total: 5,
                totalPages: 1,
            })
            .mockResolvedValueOnce(
                page([note], { total: 5, totalPages: 1 })
            );

        const actor = userEvent.setup();

        renderDashboard();

        expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();

        await actor.click(screen.getByRole('button', { name: 'Next' }));

        expect(await screen.findByText('Page 1 of 1')).toBeInTheDocument();

        expect(getNotes).toHaveBeenLastCalledWith(
            { search: undefined, sort: 'newest', period: 'all', page: 1, limit: 10 },
            expect.any(AbortSignal)
        );
    });

    it('deletes a note when deletion is confirmed', async () => {
        jest.spyOn(window, 'confirm').mockReturnValue(true);
        deleteNote.mockResolvedValue('');

        getNotes.mockResolvedValue(page([note]));

        const actor = userEvent.setup();

        renderDashboard();

        await actor.click(
            await screen.findByRole('button', {
                name: 'Delete note Shopping list',
            })
        );

        expect(deleteNote).toHaveBeenCalledWith('n1');

        await waitFor(() => {
            expect(getNotes).toHaveBeenCalledTimes(2);
        });
    });

    it('does not delete a note when deletion is cancelled', async () => {
        jest.spyOn(window, 'confirm').mockReturnValue(false);

        const actor = userEvent.setup();

        getNotes.mockResolvedValue(page([note]));

        renderDashboard();

        await actor.click(
            await screen.findByRole('button', {
                name: 'Delete note Shopping list',
            })
        );

        expect(deleteNote).not.toHaveBeenCalled();
    });

    it('displays an error when note deletion fails', async () => {
        jest.spyOn(window, 'confirm').mockReturnValue(true);

        deleteNote.mockRejectedValue(new Error('x'));
        getNotes.mockResolvedValue(page([note]));

        const actor = userEvent.setup();

        renderDashboard();

        await actor.click(
            await screen.findByRole('button', {
                name: 'Delete note Shopping list',
            })
        );

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Failed to delete note'
        );
    });

    it('logs out when loading notes returns 401', async () => {
        getNotes.mockRejectedValue({
            response: { status: 401 },
        });

        const { logout } = renderDashboard();

        await waitFor(() => {
            expect(logout).toHaveBeenCalledTimes(1);
        });
    });

    it('logs out when deleting a note returns 401', async () => {
        jest.spyOn(window, 'confirm').mockReturnValue(true);

        getNotes.mockResolvedValue(page([note]));
        deleteNote.mockRejectedValue({
            response: { status: 401 },
        });

        const actor = userEvent.setup();

        const { logout } = renderDashboard();

        await actor.click(
            await screen.findByRole('button', {
                name: 'Delete note Shopping list',
            })
        );

        await waitFor(() => {
            expect(logout).toHaveBeenCalledTimes(1);
        });
    });

    it('loads notes with the selected sort option', async () => {
        getNotes.mockResolvedValue(page([note]));

        const actor = userEvent.setup();

        renderDashboard();

        await screen.findByRole('link', { name: 'Shopping list' });

        await actor.selectOptions(
            screen.getByLabelText('Sort by'),
            'oldest'
        );

        await waitFor(() => {
            expect(getNotes).toHaveBeenLastCalledWith(
                {
                    search: undefined,
                    sort: 'oldest',
                    period: 'all',
                    page: 1,
                    limit: 10,
                },
                expect.any(AbortSignal)
            );
        });
    });

    it('loads notes with the selected period filter', async () => {
        getNotes.mockResolvedValue(page([note]));

        const actor = userEvent.setup();

        renderDashboard();

        await screen.findByRole('link', { name: 'Shopping list' });

        await actor.selectOptions(
            screen.getByLabelText('Updated'),
            'week'
        );

        await waitFor(() => {
            expect(getNotes).toHaveBeenLastCalledWith(
                {
                    search: undefined,
                    sort: 'newest',
                    period: 'week',
                    page: 1,
                    limit: 10,
                },
                expect.any(AbortSignal)
            );
        });
    });

    it('resets to the first page when the sort option changes', async () => {
        jest.useFakeTimers();

        getNotes.mockResolvedValue(
            page([note], { total: 25, totalPages: 3 })
        );

        const actor = userEvent.setup({
            advanceTimers: jest.advanceTimersByTime,
        });

        renderDashboard();

        expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();

        await act(async () => {
            jest.advanceTimersByTime(400);
        });

        await actor.click(screen.getByRole('button', { name: 'Next' }));

        expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();

        await actor.selectOptions(
            screen.getByLabelText('Sort by'),
            'oldest'
        );

        await waitFor(() => {
            expect(getNotes).toHaveBeenLastCalledWith(
                {
                    search: undefined,
                    sort: 'oldest',
                    period: 'all',
                    page: 1,
                    limit: 10,
                },
                expect.any(AbortSignal)
            );
        });
    });

    it('displays and clears period filters when no notes are found', async () => {
        getNotes.mockResolvedValue(page([]));

        const actor = userEvent.setup();

        renderDashboard();

        await screen.findByText('No notes yet');

        await actor.selectOptions(
            screen.getByLabelText('Updated'),
            'week'
        );

        expect(await screen.findByText('No notes found')).toBeInTheDocument();

        const clearButton = screen.getByRole('button', {
            name: 'Clear filters',
        });

        expect(clearButton).toBeInTheDocument();

        await actor.click(clearButton);

        await waitFor(() => {
            expect(getNotes).toHaveBeenLastCalledWith(
                {
                    search: undefined,
                    sort: 'newest',
                    period: 'all',
                    page: 1,
                    limit: 10,
                },
                expect.any(AbortSignal)
            );
        });

        expect(screen.getByLabelText('Updated')).toHaveValue('all');
    });

    it('does not display Clear filters in the default state', async () => {
        getNotes.mockResolvedValue(page([]));

        renderDashboard();

        await screen.findByText('No notes yet');

        expect(
            screen.queryByRole('button', { name: 'Clear filters' })
        ).toBeNull();
    });

    it('does not reset the page when the search value has not changed', async () => {
        jest.useFakeTimers();

        getNotes.mockResolvedValue(
            page([note], { total: 25, totalPages: 3 })
        );

        const actor = userEvent.setup({
            advanceTimers: jest.advanceTimersByTime,
        });

        renderDashboard();

        expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();

        await actor.click(screen.getByRole('button', { name: 'Next' }));

        expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();

        await act(async () => {
            jest.advanceTimersByTime(400);
        });

        expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
    });
});
