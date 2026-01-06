export const getCurrentUserFromStorage = () => {
  try {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const getCurrentFamilyIdFromStorage = () => {
  try {
    return localStorage.getItem('currentFamilyId') || null;
  } catch {
    return null;
  }
};


export const resolveMemberIdLocally = () => {
  const user = getCurrentUserFromStorage();
  const familyId = getCurrentFamilyIdFromStorage();

  if (!user || !familyId) return null;


  if (user.memberId) {
    return user.memberId;
  }

  return null;
};

export default {
  getCurrentUserFromStorage,
  getCurrentFamilyIdFromStorage,
  resolveMemberIdLocally,
};
