import api from './api';
import { getCurrentFamilyId } from './familyService';

// Get achievements for current family with optional filters
export const getFamilyAchievements = async (filters = {}) => {
  const familyId = getCurrentFamilyId();
  if (!familyId) {
    throw new Error('No current family selected');
  }

  const params = {
    page: filters.page,
    limit: filters.limit,
    category: filters.category || undefined,
    name: filters.name || undefined,
    fromYear: filters.fromYear || undefined,
    toYear: filters.toYear || undefined,
  };

  const res = await api.get(`/families/${familyId}/achievements`, { params });
  return res.data.data || res.data;
};

export const createFamilyAchievement = async (payload) => {
  const familyId = getCurrentFamilyId();
  if (!familyId) {
    throw new Error('No current family selected');
  }

  const res = await api.post(`/families/${familyId}/achievements`, payload);
  return res.data.data || res.data;
};

export const updateFamilyAchievement = async (id, payload) => {
  const res = await api.put(`/achievements/${id}`, payload);
  return res.data.data || res.data;
};

export const deleteFamilyAchievement = async (id) => {
  const res = await api.delete(`/achievements/${id}`);
  return res.data.data || res.data;
};

export const toggleAchievementLike = async (id) => {
  const res = await api.post(`/achievements/${id}/like`);
  return res.data.data || res.data;
};

export default {
  getFamilyAchievements,
  createFamilyAchievement,
  updateFamilyAchievement,
  deleteFamilyAchievement,
  toggleAchievementLike,
  appendImages: async (id, formData) => {
    const res = await api.post(`/achievements/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data || res.data;
  },
};
