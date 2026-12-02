import axios from "axios";
import { getAuthItem } from "../utils/authStorage";

// Create axios instance with base URL and auth token
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Attach token to every request automatically
API.interceptors.request.use((req) => {
  const token = getAuthItem("token");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

// Posts
export const getPosts = () => API.get("/posts");
export const getTrendingPosts = () => API.get("/posts/trending");
export const getUserPosts = (userId) => API.get(`/posts/user/${userId}`);
export const createPost = (data) => API.post("/posts", data);
export const editPost = (id, data) => API.put(`/posts/${id}`, data);
export const deletePost = (id) => API.delete(`/posts/${id}`);
export const likePost = (id) => API.put(`/posts/like/${id}`);
export const addComment = (id, text) => API.post(`/posts/comment/${id}`, { text });
export const deleteComment = (postId, commentId) =>
  API.delete(`/posts/${postId}/comment/${commentId}`);

// Follow
export const getUserProfile = (userId) => API.get(`/users/profile/${userId}`);
export const followUser = (userId) => API.post(`/users/follow/${userId}`);
export const unfollowUser = (userId) => API.post(`/users/unfollow/${userId}`);
export const getFollowers = (userId) => API.get(`/users/followers/${userId}`);

// Notifications
export const getNotifications = (params = {}) => API.get("/notifications", { params });
export const getUnreadCount = () => API.get("/notifications/unread-count");
export const markAllRead = () => API.put("/notifications/mark-all-read");
export const markRead = (id) => API.put(`/notifications/${id}/read`);
export const dismissNotification = (id) => API.delete(`/notifications/${id}`);
