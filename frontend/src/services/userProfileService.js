import api from './api';

// Resolve linked member for current user within a family
export const getLinkedMemberForFamily = async (familyId) => {
  if (!familyId) return null;

  try {
    const response = await api.get(`/families/${familyId}/members/me`, {
      // Không cần tự gắn header Authorization vì api interceptor đã lo;
      // chỉ forward request đơn giản.
    });

    return response.data?.data || null;
  } catch (error) {
    // 4xx/5xx: coi như không có member liên kết, log lại để debug
    const payload = error?.response?.data || error?.message;
    console.error('getLinkedMemberForFamily error:', payload);
    return null;
  }
};
