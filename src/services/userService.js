import apiClient from './apiClient';

const pendingProfileRequests = new Map();

export const userService = {
  getProfile: async (email) => {
    return await apiClient.get(`/users/${email}`);
  },
  createProfile: async (payload) => {
    return await apiClient.post('/users', payload);
  },
  ensureProfile: (payload) => {
    const pendingRequest = pendingProfileRequests.get(payload.email);
    if (pendingRequest) {
      return pendingRequest;
    }

    const request = apiClient.post('/users/ensure', payload).finally(() => {
      pendingProfileRequests.delete(payload.email);
    });
    pendingProfileRequests.set(payload.email, request);
    return request;
  },
  updateProfile: async (email, payload) => {
    return await apiClient.put(`/users/${email}`, payload);
  },
  getAddresses: async (email) => {
    return await apiClient.get(`/users/${email}/addresses`);
  },
  addAddress: async (email, payload) => {
    return await apiClient.post(`/users/${email}/addresses`, payload);
  }
};