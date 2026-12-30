import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RichTextEditor from '../../components/RichTextEditor';

describe('RichTextEditor', () => {
    it('renders initial content and toolbar buttons', async () => {
        render(<RichTextEditor initialContent="<p>Hello</p>" />);

        await screen.findByRole('button', { name: 'Bold' });

        expect(screen.getByText('Hello')).toBeInTheDocument();
        expect(screen.getByLabelText('Note content')).toHaveAttribute(
            'contenteditable',
            'true'
        );
    });

    it('disables toolbar buttons and editor when disabled', async () => {
        render(
            <RichTextEditor
                initialContent="<p>Hello</p>"
                disabled
            />
        );

        expect(
            await screen.findByRole('button', { name: 'Bold' })
        ).toBeDisabled();

        expect(screen.getByRole('button', { name: 'Heading' })).toBeDisabled();

        expect(screen.getByLabelText('Note content')).toHaveAttribute(
            'contenteditable',
            'false'
        );
    });

    it('toggles the Bold button pressed state', async () => {
        const user = userEvent.setup();

        render(<RichTextEditor initialContent="<p>Hello</p>" />);

        const boldButton = await screen.findByRole('button', {
            name: 'Bold',
        });

        expect(boldButton).toHaveAttribute('aria-pressed', 'false');

        await user.click(boldButton);

        expect(boldButton).toHaveAttribute('aria-pressed', 'true');

        await user.click(boldButton);

        expect(boldButton).toHaveAttribute('aria-pressed', 'false');
    });

    it('calls onChange when Heading is selected', async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();

        render(
            <RichTextEditor
                initialContent="<p>Hello</p>"
                onChange={onChange}
            />
        );

        await user.click(
            await screen.findByRole('button', { name: 'Heading' })
        );

        await waitFor(() => {
            expect(onChange).toHaveBeenCalled();
        });

        expect(onChange).toHaveBeenLastCalledWith(
            expect.stringContaining('<h2>Hello</h2>')
        );

        expect(screen.getByRole('button', { name: 'Heading' })).toHaveAttribute(
            'aria-pressed',
            'true'
        );
    });

    it('calls onChange when Bullet List is selected', async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();

        render(
            <RichTextEditor
                initialContent="<p>Hello</p>"
                onChange={onChange}
            />
        );

        await user.click(
            await screen.findByRole('button', { name: 'Bullet List' })
        );

        await waitFor(() => {
            expect(onChange).toHaveBeenCalled();
        });

        expect(onChange).toHaveBeenLastCalledWith(
            expect.stringContaining('<ul><li><p>Hello</p></li></ul>')
        );
    });

    it('works without an onChange callback', async () => {
        const user = userEvent.setup();

        render(<RichTextEditor initialContent="<p>Hello</p>" />);

        await user.click(
            await screen.findByRole('button', { name: 'Heading' })
        );

        expect(screen.getByRole('button', { name: 'Heading' })).toHaveAttribute(
            'aria-pressed',
            'true'
        );
    });
});
