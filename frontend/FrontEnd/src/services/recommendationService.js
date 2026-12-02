import api from "../api/axios";

export const getMovieRecommendations = (params = {}) => api.get("/recommendations", { params });
export const sendMovieRecommendation = (payload) => api.post("/recommendations", payload);
export const updateMovieRecommendation = (id, action) => api.post(`/recommendations/${id}/${action}`);
