import api from "../api/axios";

export const getMatchRecommendations = (params) => api.get("/matches/recommendations", { params });
export const dismissMatch = (userId) => api.delete(`/matches/recommendations/${userId}`);
export const updateMatchPreferences = (data) => api.put("/matches/preferences", data);
export const blockMatchUser = (userId) => api.post(`/matches/block/${userId}`);
export const unblockMatchUser = (userId) => api.delete(`/matches/block/${userId}`);
