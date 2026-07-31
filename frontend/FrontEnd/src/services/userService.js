import axios from "axios";

const API_URL = "http://localhost:5000/api/auth";

export async function getCurrentUser() {
  const token = localStorage.getItem("token");

  const { data } = await axios.get(`${API_URL}/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  console.log("ME RESPONSE:", data);

  return data;
}

export async function addToWatchlist(movieId) {
  const token = localStorage.getItem("token");

  const { data } = await axios.post(
    `${API_URL}/watchlist/add`,
    { movieId: movieId.toString() },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return data.watchlist;
}

export async function removeFromWatchlist(movieId) {
  const token = localStorage.getItem("token");

  const { data } = await axios.post(
    `${API_URL}/watchlist/remove`,
    { movieId: movieId.toString() },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return data.watchlist;
}

export async function getWatchlist() {
  const token = localStorage.getItem("token");

  const { data } = await axios.get(
    `${API_URL}/watchlist`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return data;
}