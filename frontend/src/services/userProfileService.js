import api from './api';
import {
  getCurrentUserFromStorage,
  getCurrentFamilyIdFromStorage,
  resolveMemberIdLocally,
} from './userLocalService';


export const getLinkedMemberForFamily = async (familyIdFromCaller) => {
  const familyId = familyIdFromCaller || getCurrentFamilyIdFromStorage();
  if (!familyId) return null;

  const localMemberId = resolveMemberIdLocally();
  if (localMemberId) {
    return { id: localMemberId };
  }


  try {
    const response = await api.get(`/families/${familyId}/members/me`);
    return response.data?.data || null;
  } catch (error) {
    const payload = error?.response?.data || error?.message;
    console.error('getLinkedMemberForFamily error:', payload);
    return null;
  }
};

export const getUserProfileContext = async () => {
  const user = getCurrentUserFromStorage();
  const familyId = getCurrentFamilyIdFromStorage();
  const linkedMember = await getLinkedMemberForFamily(familyId);

  return {
    user,
    familyId,
    memberId: linkedMember?.id || null,
  };
};

export default {
  getLinkedMemberForFamily,
  getUserProfileContext,
};

