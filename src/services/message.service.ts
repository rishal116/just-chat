const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

export const messageService = {
    getMessages: async (otherUserId: string) => {
        const res = await fetch(`${API_URL}/api/messages/${otherUserId}`, { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch messages');
        return res.json();
    },

    sendMessage: async (recipientId: string, payload: { text?: string, iv?: string, type?: string, attachmentUrl?: string, duration?: number }) => {
        const res = await fetch(`${API_URL}/api/messages/send`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ recipientId, ...payload }),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Failed to send message');
        return res.json();
    }
};
