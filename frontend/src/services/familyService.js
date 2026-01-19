// Family Service - API calls for family management
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

/**
 * Get auth token from localStorage
 */
const getAuthToken = () => {
  return localStorage.getItem('token') || '';
};

/**
 * Get all families for the current user
 */
export const getFamilies = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/families`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAuthToken()}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch families');
    }

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Get families error:', error);
    throw error;
  }
};

/**
 * Helper to get user ID
 */
const getUserIdFromStorage = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user'));
    return user?.id || null;
  } catch (e) {
    return null;
  }
};

/**
 * Get current family ID from localStorage
 */
export const getCurrentFamilyId = () => {
  return localStorage.getItem('currentFamilyId') || '';
};

/**
 * Set current family ID in localStorage
 * Also saves as "default/last accessed" for this user
 */
export const setCurrentFamilyId = (familyId) => {
  localStorage.setItem('currentFamilyId', familyId);
  
  const userId = getUserIdFromStorage();
  if (userId && familyId) {
    localStorage.setItem(`savedFamilyId_${userId}`, familyId);
  }
};

/**
 * Initialize family ID - fetch user's families and set the first one as current
 * This should be called when the user accesses pages that need a family context
 */
export const initializeFamilyId = async () => {
  try {
    const families = await getFamilies();
    if (!families || families.length === 0) {
      localStorage.removeItem('currentFamilyId');
      return null;
    }

    const userId = getUserIdFromStorage();
    
    // Priority 1: Current session ID
    let candidateId = getCurrentFamilyId();
    
    // Priority 2: Saved ID for this user (if session is empty)
    if ((!candidateId || candidateId === 'null' || candidateId === 'undefined') && userId) {
      candidateId = localStorage.getItem(`savedFamilyId_${userId}`);
    }

    // Validation
    const isValid = candidateId && 
                   candidateId !== 'null' && 
                   candidateId !== 'undefined' && 
                   families.some(f => String(f.id) === String(candidateId));

    if (isValid) {
      // If we recovered from saved ID, ensure session ID is set
      if (getCurrentFamilyId() !== candidateId) {
        localStorage.setItem('currentFamilyId', candidateId);
      }
      return candidateId;
    }

    // If invalid or not set:
    // Case 1: Only 1 family -> Auto set as default
    if (families.length === 1) {
      const firstFamilyId = families[0].id;
      setCurrentFamilyId(firstFamilyId);
      return firstFamilyId;
    }

    // Case 2: Multiple families -> Allow user to choose (do not auto-set)
    // We clear the invalid ID just in case
    localStorage.removeItem('currentFamilyId');
    return null;

  } catch (error) {
    console.error('Failed to initialize family ID:', error);
    return null;
  }
};

export const createFamily = async (data) => {
  try {
    const response = await fetch(`${API_BASE_URL}/families`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Failed to create family');
    }

    const res = await response.json();
    window.dispatchEvent(new Event('familyChange'));
    return res.data;
  } catch (error) {
    console.error('Create family error:', error);
    throw error;
  }
};

/**
 * Get family by ID
 */
export const getFamilyById = async (familyId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/families/${familyId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAuthToken()}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch family');
    }

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Get family by ID error:', error);
    throw error;
  }
};

export const joinFamilyByCode = async (code, message) => {
  try {
    // familyId is the 4-digit code
    const response = await fetch(`${API_BASE_URL}/families/${code}/join`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ message: message || null }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Failed to join family');
    }

    const res = await response.json();
    window.dispatchEvent(new Event('familyChange'));
    return res.data;
  } catch (error) {
    console.error('Join family error:', error);
    throw error;
  }
};

export const deleteFamily = async (familyId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/families/${familyId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAuthToken()}`,
      },
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Failed to delete family');
    }

    const res = await response.json();
    window.dispatchEvent(new Event('familyChange'));
    return res.data;
  } catch (error) {
    console.error('Delete family error:', error);
    throw error;
  }
};

export default {
  getFamilies,
  getCurrentFamilyId,
  setCurrentFamilyId,
  initializeFamilyId,
};
