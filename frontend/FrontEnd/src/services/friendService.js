import api from "../api/axios";

export const searchUsers = (q) => api.get("/friends/search", { params: { q } });
export const getFriends = () => api.get("/friends");
export const getFriendRequests = (direction) => api.get("/friends/requests", { params: { direction } });
export const sendFriendRequest = (userId) => api.post(`/friends/requests/${userId}`);
export const acceptFriendRequest = (requestId) => api.patch(`/friends/requests/${requestId}/accept`);
export const rejectFriendRequest = (requestId) => api.patch(`/friends/requests/${requestId}/reject`);
export const cancelFriendRequest = (requestId) => api.delete(`/friends/requests/${requestId}`);
export const removeFriend = (userId) => api.delete(`/friends/${userId}`);
export const getFriendProfile = (userId) => api.get(`/friends/profile/${userId}`);
