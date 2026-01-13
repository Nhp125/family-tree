import api from './api';
import { getCurrentFamilyId } from './familyService';

export const getFamilyAchievements = async (filters = {}) => {
  const familyId = getCurrentFamilyId();
  if (!familyId) throw new Error('No current family selected');

  const params = {};
  if (filters.name) params.name = filters.name;
  if (filters.category) params.category = filters.category;
  if (filters.generation) params.generation = filters.generation;
  if (filters.fromYear) params.fromYear = filters.fromYear;
  if (filters.toYear) params.toYear = filters.toYear;

  const res = await api.get(`/families/${familyId}/achievements`, { params });
  return res.data?.data || [];
};

export const createAchievement = async (payload) => {
  const familyId = getCurrentFamilyId();
  if (!familyId) throw new Error('No current family selected');

  const res = await api.post(`/families/${familyId}/achievements`, payload);
  return res.data?.data;
};

export const uploadAchievementImages = async (files) => {
  const familyId = getCurrentFamilyId();
  if (!familyId) throw new Error('No current family selected');

  const formData = new FormData();
  files.forEach((file) => {
    formData.append('images', file);
  });

  const res = await api.post(`/families/${familyId}/achievements/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return res.data?.urls || [];
};

export const updateAchievement = async (id, payload) => {
  const familyId = getCurrentFamilyId();
  if (!familyId) throw new Error('No current family selected');

  const res = await api.patch(`/families/${familyId}/achievements/${id}`, payload);
  return res.data?.data;
};

export const deleteAchievement = async (id) => {
  const familyId = getCurrentFamilyId();
  if (!familyId) throw new Error('No current family selected');

  const res = await api.delete(`/families/${familyId}/achievements/${id}`);
  return res.data;
};

export const toggleLike = async (achievementId) => {
  const familyId = getCurrentFamilyId();
  if (!familyId) throw new Error('No current family selected');

  const res = await api.post(`/families/${familyId}/achievements/${achievementId}/like`);
  return res.data?.data;
};

export default {
  getFamilyAchievements,
  createAchievement,
  uploadAchievementImages,
  updateAchievement,
  deleteAchievement,
  toggleLike,
};
