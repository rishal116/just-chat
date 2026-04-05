const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

export const authService = {
    login: async (email: string, pass: string) => {
        const res = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, pass }),
            credentials: 'include',
        });
        if (!res.ok) {
            const error = await res.json();
            throw new Error(error.message || 'Login failed');
        }
        return res.json();
    },

    signup: async (username: string, email: string, pass: string) => {
        const res = await fetch(`${API_URL}/api/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, pass }),
            credentials: 'include',
        });
        if (!res.ok) {
            const error = await res.json();
            throw new Error(error.message || 'Signup failed');
        }
        return res.json();
    },

    logout: async () => {
        const res = await fetch(`${API_URL}/api/auth/logout`, {
            method: 'POST',
            credentials: 'include',
        });
        if (!res.ok) throw new Error('Logout failed');
        return res.json();
    },

    getMe: async () => {
        const res = await fetch(`${API_URL}/api/auth/me`, { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch user');
        return res.json();
    }
};
