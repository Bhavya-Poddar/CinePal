import api from "../api/axios";

export const getShopItems = () => api.get("/shop/items");
export const redeemShopItem = (itemId, idempotencyKey) => api.post(`/shop/items/${itemId}/redeem`, {}, { headers: { "Idempotency-Key": idempotencyKey } });
export const getOwnedRewards = () => api.get("/shop/owned");
export const equipReward = (itemId, equipped) => api.patch(`/shop/owned/${itemId}/equip`, { equipped });
export const getPointsHistory = (params = {}) => api.get("/shop/history", { params });
export const getPointsBalance = () => api.get("/shop/balance");
