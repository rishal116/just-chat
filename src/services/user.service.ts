import axios from 'axios';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

export const userService = {
    getPublicUsers: async () => {
        const res = await fetch(`${API_URL}/api/users/public`, { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch public users');
        return res.json();
    },

    getConversations: async () => {
        const response = await axios.get(`${API_URL}/api/users/conversations`, {
            withCredentials: true
        });
        return response.data;
    },

    getPendingRequests: async () => {
        const res = await fetch(`${API_URL}/api/users/pending`, { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch pending requests');
        return res.json();
    },

    getStats: async () => {
        const res = await fetch(`${API_URL}/api/users/stats`, { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch stats');
        return res.json();
    },

    updatePublicKey: async (publicKey: string) => {
        const res = await fetch(`${API_URL}/api/users/public-key`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ publicKey }),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Failed to update public key');
        return res.json();
    },

    sendRequest: async (recipientId: string) => {
        const res = await fetch(`${API_URL}/api/users/request`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ recipientId }),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Failed to send request');
        return res.json();
    },

    acceptRequest: async (connectionId: string) => {
        const res = await fetch(`${API_URL}/api/users/accept`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ connectionId }),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Failed to accept request');
        return res.json();
    },

    rejectRequest: async (connectionId: string) => {
        const res = await fetch(`${API_URL}/api/users/reject`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ connectionId }),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Failed to reject request');
        return res.json();
    }
};
