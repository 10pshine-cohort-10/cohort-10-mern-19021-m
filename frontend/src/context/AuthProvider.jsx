import { useState } from 'react';
import AuthContext from './authContext';

const readStorage = (key) => {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        console.error(`Failed to read ${key} from local storage:`, error);
        return null;
    }
};

const clearStorage = () => {
    try {
        localStorage.removeItem('token');
    } catch (error) {
        console.error('Failed to remove token from local storage:', error);
    }

    try {
        localStorage.removeItem('user');
    } catch (error) {
        console.error('Failed to remove user from local storage:', error);
    }
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const savedUser = readStorage('user');
        try {
            return savedUser ? JSON.parse(savedUser) : null;
        } catch (error) {
            console.error('Failed to parse saved user:', error);
            clearStorage();
            return null;
        }
    });

    const [token, setToken] = useState(() => readStorage('token'));

    const login = (newToken, newUser) => {
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
    };

    const logout = () => {
        clearStorage();
        setToken(null);
        setUser(null);
    };

    const updateUser = (newUser) => {
        try {
            localStorage.setItem('user', JSON.stringify(newUser));
        } catch (error) {
            console.error('Failed to update user in local storage:', error);
        }

        setUser(newUser);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );

}

