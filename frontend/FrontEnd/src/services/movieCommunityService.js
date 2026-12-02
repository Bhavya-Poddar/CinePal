import api from "../api/axios";

export const ensureMovieCommunity = (movie) => api.post("/communities/ensure", {
  tmdbId: movie.id,
  title: movie.title,
  posterPath: movie.poster_path,
  backdropPath: movie.backdrop_path,
  releaseDate: movie.release_date,
  overview: movie.overview,
  voteAverage: movie.vote_average,
  genreIds: movie.genre_ids || movie.genres?.map((genre) => genre.id) || [],
});
export const getCommunity = (movieId) => api.get(`/communities/${movieId}`);
export const getCommunityActivity = (movieIds) => api.get("/communities/activity", { params: { movieIds: movieIds.join(",") } });
export const getCommunityList = (scope = "active") => api.get("/communities", { params: { scope } });
export const joinCommunity = (movieId) => api.post(`/communities/${movieId}/join`);
export const leaveCommunity = (movieId) => api.delete(`/communities/${movieId}/join`);
export const getCommunityPosts = (movieId, params) => api.get(`/communities/${movieId}/posts`, { params });
export const createCommunityPost = (movieId, data) => api.post(`/communities/${movieId}/posts`, data);
export const editCommunityPost = (movieId, postId, data) => api.put(`/communities/${movieId}/posts/${postId}`, data);
export const deleteCommunityPost = (movieId, postId) => api.delete(`/communities/${movieId}/posts/${postId}`);
export const likeCommunityPost = (movieId, postId) => api.put(`/communities/${movieId}/posts/${postId}/like`);
export const addCommunityComment = (movieId, postId, data) => api.post(`/communities/${movieId}/posts/${postId}/comments`, data);
export const editCommunityComment = (movieId, postId, commentId, data) => api.put(`/communities/${movieId}/posts/${postId}/comments/${commentId}`, data);
export const deleteCommunityComment = (movieId, postId, commentId) => api.delete(`/communities/${movieId}/posts/${postId}/comments/${commentId}`);
export const likeCommunityComment = (movieId, postId, commentId) => api.put(`/communities/${movieId}/posts/${postId}/comments/${commentId}/like`);
export const getCommunityChat = (movieId, params) => api.get(`/communities/${movieId}/chat`, { params });
export const reactCommunityMessage = (movieId, messageId, emoji) => api.put(`/communities/${movieId}/chat/${messageId}/reaction`, { emoji });
