import api from './api';

// Confession Service
// Handles all API calls related to confessions (tâm sự)

// Create a new confession
export const createConfession = async (familyId, data) => {
    const response = await api.post(`/families/${familyId}/confessions`, data);
    return response.data;
};


// Update an existing confession
export const updateConfession = async (familyId, confessionId, data) => {
    const response = await api.patch(
        `/families/${familyId}/confessions/${confessionId}`,
        data
    );
    return response.data;
};

// Delete a confession
export const deleteConfession = async (familyId, confessionId) => {
    const response = await api.delete(
        `/families/${familyId}/confessions/${confessionId}`
    );
    return response.data;
};

// Get list of confessions
export const getConfessions = async (familyId, params = {}) => {
    const response = await api.get(`/families/${familyId}/confessions`, { params });
    return response.data;
};

export default {
    createConfession,
    updateConfession,
    deleteConfession,
    getConfessions,
};
