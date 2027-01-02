import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AuthContext from '../../context/authContext';
import Profile from '../../pages/Profile';
import { getProfile, updateProfile, changePassword } from '../../api/authApi';

jest.mock('../../api/authApi', () => ({
    getProfile: jest.fn(),
    updateProfile: jest.fn(),
    changePassword: jest.fn(),
}));

const profileData = {
    user: {
        name: 'Ali Khan',
        email: 'ali@example.com',
    },
    notesCount: 5,
};

const renderProfile = () => {
    const logout = jest.fn();
    const updateUser = jest.fn();

    render(
        <AuthContext.Provider
            value={{
                user: { name: 'Ali' },
                logout,
                updateUser,
            }}
        >
            <MemoryRouter initialEntries={['/profile']}>
                <Routes>
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/login" element={<p>Login</p>} />
                </Routes>
            </MemoryRouter>
        </AuthContext.Provider>
    );

    return { logout, updateUser };
};

describe('Profile', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('loads and displays the user profile successfully', async () => {
        getProfile.mockResolvedValue(profileData);

        renderProfile();

        expect(
            await screen.findByRole('heading', { name: 'Ali Khan' })
        ).toBeInTheDocument();

        expect(screen.getByText('ali@example.com')).toBeInTheDocument();
        expect(screen.getByText('5')).toBeInTheDocument();
        expect(screen.getByText('Notes')).toBeInTheDocument();
    });

    it('displays a load error and retries loading the profile', async () => {
        getProfile
            .mockRejectedValueOnce({
                response: {
                    data: { message: 'Server down' },
                },
            })
            .mockResolvedValueOnce(profileData);

        const actor = userEvent.setup();

        renderProfile();

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Server down'
        );

        await actor.click(screen.getByRole('button', { name: 'Retry' }));

        expect(
            await screen.findByRole('heading', { name: 'Ali Khan' })
        ).toBeInTheDocument();

        expect(getProfile).toHaveBeenCalledTimes(2);
    });

    it('logs out when loading the profile returns 401', async () => {
        getProfile.mockRejectedValue({
            response: { status: 401 },
        });

        const { logout } = renderProfile();

        await waitFor(() => {
            expect(logout).toHaveBeenCalledTimes(1);
        });
    });

    it('enables Save Changes only when the name has changed', async () => {
        getProfile.mockResolvedValue(profileData);

        const actor = userEvent.setup();

        renderProfile();

        const saveButton = await screen.findByRole('button', {
            name: 'Save Changes',
        });

        expect(saveButton).toBeDisabled();

        const nameInput = screen.getByLabelText('Name');

        await actor.clear(nameInput);
        await actor.type(nameInput, 'Sara Khan');

        expect(saveButton).toBeEnabled();
    });

    it('updates the profile name successfully', async () => {
        getProfile.mockResolvedValue(profileData);

        const updatedData = {
            user: {
                name: 'Sara Khan',
                email: 'ali@example.com',
            },
        };

        updateProfile.mockResolvedValue(updatedData);

        const actor = userEvent.setup();

        const { updateUser } = renderProfile();

        const nameInput = await screen.findByLabelText('Name');

        await actor.clear(nameInput);
        await actor.type(nameInput, 'Sara Khan');

        await actor.click(
            screen.getByRole('button', { name: 'Save Changes' })
        );

        await waitFor(() => {
            expect(updateProfile).toHaveBeenCalledWith({
                name: 'Sara Khan',
            });
        });

        expect(updateUser).toHaveBeenCalledWith(updatedData.user);

        expect(
            await screen.findByText('Name updated successfully')
        ).toBeInTheDocument();
    });

    it('displays a validation error when the trimmed name is too short', async () => {
        getProfile.mockResolvedValue(profileData);

        const actor = userEvent.setup();

        renderProfile();

        const nameInput = await screen.findByLabelText('Name');

        await actor.clear(nameInput);
        await actor.type(nameInput, '  a');

        await actor.click(
            screen.getByRole('button', { name: 'Save Changes' })
        );

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent('Name must be between 2 and 50 characters');

        expect(updateProfile).not.toHaveBeenCalled();
    });

    it('displays the server error when updating the profile fails', async () => {
        getProfile.mockResolvedValue(profileData);

        updateProfile.mockRejectedValue({
            response: {
                data: { message: 'Failed to update profile' },
            },
        });

        const actor = userEvent.setup();

        renderProfile();

        const nameInput = await screen.findByLabelText('Name');

        await actor.clear(nameInput);
        await actor.type(nameInput, 'Sara Khan');

        await actor.click(
            screen.getByRole('button', { name: 'Save Changes' })
        );

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Failed to update profile'
        );
    });

    it('resets the name when Cancel is confirmed', async () => {
        jest.spyOn(window, 'confirm').mockReturnValue(true);

        getProfile.mockResolvedValue(profileData);

        const actor = userEvent.setup();

        renderProfile();

        const nameInput = await screen.findByLabelText('Name');

        await actor.clear(nameInput);
        await actor.type(nameInput, 'Sara Khan');

        await actor.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(nameInput).toHaveValue('Ali Khan');
    });

    it('keeps the changed name when Cancel is not confirmed', async () => {
        jest.spyOn(window, 'confirm').mockReturnValue(false);

        getProfile.mockResolvedValue(profileData);

        const actor = userEvent.setup();

        renderProfile();

        const nameInput = await screen.findByLabelText('Name');

        await actor.clear(nameInput);
        await actor.type(nameInput, 'Sara Khan');

        await actor.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(nameInput).toHaveValue('Sara Khan');
    });

    it('keeps Update password disabled until all password rules are satisfied', async () => {
        getProfile.mockResolvedValue(profileData);

        const actor = userEvent.setup();

        renderProfile();

        const updateButton = await screen.findByRole('button', {
            name: 'Update password',
        });

        expect(updateButton).toBeDisabled();

        await actor.type(
            screen.getByLabelText('Current password'),
            'Current123'
        );

        await actor.type(
            screen.getByLabelText('New password'),
            'Newpass123'
        );

        expect(updateButton).toBeDisabled();

        await actor.type(
            screen.getByLabelText('Confirm new password'),
            'Wrongpass123'
        );

        expect(updateButton).toBeDisabled();

        await actor.clear(screen.getByLabelText('Confirm new password'));

        await actor.type(
            screen.getByLabelText('Confirm new password'),
            'Newpass123'
        );

        expect(updateButton).toBeEnabled();
    });

    it('changes the password successfully and clears the password fields', async () => {
        getProfile.mockResolvedValue(profileData);

        changePassword.mockResolvedValue({
            message: 'Password changed successfully',
        });

        const actor = userEvent.setup();

        renderProfile();

        await screen.findByRole('heading', { name: 'Ali Khan' });

        const currentPassword = screen.getByLabelText('Current password');
        const newPassword = screen.getByLabelText('New password');
        const confirmPassword = screen.getByLabelText('Confirm new password');

        await actor.type(currentPassword, 'Current123');
        await actor.type(newPassword, 'Newpass123');
        await actor.type(confirmPassword, 'Newpass123');

        await actor.click(
            screen.getByRole('button', { name: 'Update password' })
        );

        await waitFor(() => {
            expect(changePassword).toHaveBeenCalledWith({
                currentPassword: 'Current123',
                newPassword: 'Newpass123',
            });
        });

        expect(
            await screen.findByText('Password changed successfully')
        ).toBeInTheDocument();

        expect(currentPassword).toHaveValue('');
        expect(newPassword).toHaveValue('');
        expect(confirmPassword).toHaveValue('');
    });

    it('displays the server error when changing the password fails', async () => {
        getProfile.mockResolvedValue(profileData);

        changePassword.mockRejectedValue({
            response: {
                data: { message: 'Current password is incorrect' },
            },
        });

        const actor = userEvent.setup();

        renderProfile();

        await screen.findByRole('heading', { name: 'Ali Khan' });

        await actor.type(
            screen.getByLabelText('Current password'),
            'Current123'
        );

        await actor.type(
            screen.getByLabelText('New password'),
            'Newpass123'
        );

        await actor.type(
            screen.getByLabelText('Confirm new password'),
            'Newpass123'
        );

        await actor.click(
            screen.getByRole('button', { name: 'Update password' })
        );

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Current password is incorrect'
        );
    });

    it('shows passwords when the Show passwords checkbox is checked', async () => {
        getProfile.mockResolvedValue(profileData);

        const actor = userEvent.setup();

        renderProfile();

        await screen.findByRole('heading', { name: 'Ali Khan' });

        const currentPassword = screen.getByLabelText('Current password');
        const newPassword = screen.getByLabelText('New password');
        const confirmPassword = screen.getByLabelText('Confirm new password');

        expect(currentPassword).toHaveAttribute('type', 'password');
        expect(newPassword).toHaveAttribute('type', 'password');
        expect(confirmPassword).toHaveAttribute('type', 'password');

        await actor.click(
            screen.getByRole('checkbox', { name: 'Show passwords' })
        );

        expect(currentPassword).toHaveAttribute('type', 'text');
        expect(newPassword).toHaveAttribute('type', 'text');
        expect(confirmPassword).toHaveAttribute('type', 'text');
    });

    it('logs out when changing the password returns 401', async () => {
        getProfile.mockResolvedValue(profileData);

        changePassword.mockRejectedValue({
            response: { status: 401 },
        });

        const actor = userEvent.setup();

        const { logout } = renderProfile();

        await screen.findByRole('heading', { name: 'Ali Khan' });

        await actor.type(
            screen.getByLabelText('Current password'),
            'Current123'
        );

        await actor.type(
            screen.getByLabelText('New password'),
            'Newpass123'
        );

        await actor.type(
            screen.getByLabelText('Confirm new password'),
            'Newpass123'
        );

        await actor.click(
            screen.getByRole('button', { name: 'Update password' })
        );

        await waitFor(() => {
            expect(logout).toHaveBeenCalledTimes(1);
        });
    });

    it('logs out and redirects to login when the footer Logout button is clicked', async () => {
        getProfile.mockResolvedValue(profileData);

        const actor = userEvent.setup();

        const { logout } = renderProfile();

        await screen.findByRole('heading', { name: 'Ali Khan' });

        const footerLogout = within(screen.getByRole('main')).getByRole(
            'button',
            { name: 'Logout' }
        );

        await actor.click(footerLogout);

        expect(logout).toHaveBeenCalledTimes(1);
        expect(screen.getByText('Login')).toBeInTheDocument();
    });
});
