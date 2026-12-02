import api from "../api/axios";

export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

export const loginUser = async (userData) => {
  const response = await api.post("/auth/login", userData);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

export const checkUsername = (username) => api.get("/auth/username-available", { params: { username } });

export const uploadAvatar = (file) => {
  const body = new FormData();
  body.append("avatar", file);
  return api.post("/auth/avatar", body);
};

export const resetAvatar = () => api.delete("/auth/avatar");

export const updateProfile = (data) => api.put("/auth/profile", data);

export const completeOnboarding = (data) => api.post("/auth/onboarding/complete", data);
