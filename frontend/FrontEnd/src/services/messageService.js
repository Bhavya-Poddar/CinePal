import api from "../api/axios";

export const getConversations = () => api.get("/conversations");
export const startConversation = (userId) => api.post(`/conversations/with/${userId}`);
export const getMessages = (conversationId, params = {}) => api.get(`/conversations/${conversationId}/messages`, { params });
export const sendMessage = (conversationId, payload) => api.post(`/conversations/${conversationId}/messages`, payload);
export const editMessage = (conversationId, messageId, content) => api.put(`/conversations/${conversationId}/messages/${messageId}`, { content });
export const deleteMessage = (conversationId, messageId) => api.delete(`/conversations/${conversationId}/messages/${messageId}`);
export const toggleReaction = (conversationId, messageId, emoji) => api.put(`/conversations/${conversationId}/messages/${messageId}/reaction`, { emoji });
export const markConversationRead = (conversationId) => api.post(`/conversations/${conversationId}/read`);
