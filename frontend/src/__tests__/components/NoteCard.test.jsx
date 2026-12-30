import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import NoteCard from '../../components/NoteCard';

const createdAt = new Date(2026, 0, 15, 12).toISOString();

const note = {
    _id: 'n1',
    title: 'Shopping list',
    content: '<p>Milk</p><p>Eggs</p>',
    createdAt,
};

const renderCard = (props = {}) => {
    const onDelete = jest.fn();

    render(
        <MemoryRouter>
            <NoteCard
                note={note}
                onDelete={onDelete}
                {...props}
            />
        </MemoryRouter>
    );

    return onDelete;
};

describe('NoteCard', () => {
    it('renders the note title as a link', () => {
        renderCard();

        expect(
            screen.getByRole('link', { name: 'Shopping list' })
        ).toHaveAttribute('href', '/notes/n1');
    });

    it('displays the note preview as plain text', () => {
        renderCard();

        expect(screen.getByText('Milk Eggs')).toBeInTheDocument();
    });

    it('displays the formatted date and correct datetime attribute', () => {
        renderCard();

        const date = screen.getByText('Jan 15, 2026');

        expect(date).toHaveAttribute('datetime', createdAt);
    });

    it('renders an edit link with the correct href', () => {
        renderCard();

        expect(
            screen.getByRole('link', { name: 'Edit note Shopping list' })
        ).toHaveAttribute('href', '/notes/n1');
    });

    it('calls onDelete with the note id when Delete is clicked', async () => {
        const onDelete = renderCard();

        const actor = userEvent.setup();

        await actor.click(
            screen.getByRole('button', { name: 'Delete note Shopping list' })
        );

        expect(onDelete).toHaveBeenCalledTimes(1);
        expect(onDelete).toHaveBeenCalledWith('n1');
    });

    it('displays Deleting... when the note is being deleted', () => {
        renderCard({ deleting: true });

        expect(screen.getByText('Deleting...')).toBeInTheDocument();
    });

    it('disables the Delete button and does not call onDelete', async () => {
        const onDelete = renderCard({ disabled: true });

        const actor = userEvent.setup();

        const deleteButton = screen.getByRole('button', {
            name: 'Delete note Shopping list',
        });

        expect(deleteButton).toBeDisabled();

        await actor.click(deleteButton);

        expect(onDelete).not.toHaveBeenCalled();
    });
});
