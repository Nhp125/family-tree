import api from './api';

const mapFiltersToParams = ({ display, sort, page, limit }) => {
  const params = {};

  if (display === 'public' || display === 'anonymous') {
    params.display = display;
  }

  if (sort === 'oldest') {
    params.sort = 'asc';
  } else {
    params.sort = 'desc';
  }

  if (page) params.page = page;
  if (limit) params.limit = limit;

  return params;
};

const confessionService = {
  async getConfessions(familyId, filters) {
    const params = mapFiltersToParams(filters || {});
    const { data } = await api.get(`/families/${familyId}/confessions`, { params });
    return data; // { data, page, limit, totalItems, totalPages }
  },

  async createConfession(familyId, payload) {
    const { data } = await api.post(`/families/${familyId}/confessions`, payload);
    return data; // { message, data }
  },

  async updateConfession(familyId, confessionId, payload) {
    const { data } = await api.put(`/families/${familyId}/confessions/${confessionId}`, payload);
    return data; // { message, data }
  },

  async deleteConfession(familyId, confessionId) {
    const { data } = await api.delete(`/families/${familyId}/confessions/${confessionId}`);
    return data; // { message }
  },
};

export default confessionService;
