import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

const groupService = {
    createGroup: async (groupData: { name: string, members: string[], isPublic: boolean }) => {
        const response = await axios.post(`${API_URL}/groups/create`, groupData, {
            withCredentials: true
        });
        return response.data;
    },

    getPublicGroups: async () => {
        const response = await axios.get(`${API_URL}/groups/public`, {
            withCredentials: true
        });
        return response.data;
    },

    getMyGroups: async () => {
        const response = await axios.get(`${API_URL}/groups/my-groups`, {
            withCredentials: true
        });
        return response.data;
    }
};

export default groupService;
