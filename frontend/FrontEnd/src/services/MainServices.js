import axios from "axios";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

export async function getTrendingMovies() {
  const { data } = await axios.get(
    `https://api.themoviedb.org/3/trending/movie/week?api_key=${API_KEY}`
  );

  return data;
}

export async function getPopularMovies(page = 1) {
  const { data } = await axios.get("https://api.themoviedb.org/3/movie/popular", {
    params: { api_key: API_KEY, page },
  });
  return data;
}

export async function getMovieDetails(movieId) {
  const { data } = await axios.get(`https://api.themoviedb.org/3/movie/${movieId}`, {
    params: { api_key: API_KEY },
  });
  return data;
}

export async function getMoviesByGenre(genreId) {
  const { data } = await axios.get(
    `https://api.themoviedb.org/3/discover/movie`,
    {
      params: {
        api_key: API_KEY,
        with_genres: genreId,
        sort_by: "popularity.desc",
      },
    }
  );

  return data.results;
}

export async function getSimilarMovies(movieId) {
  const { data } = await axios.get(
    `https://api.themoviedb.org/3/movie/${movieId}/similar`,
    {
      params: {
        api_key: API_KEY,
      },
    }
  );

  return data.results;
}
export async function getMovieCredits(movieId) {
  const { data } = await axios.get(
    `https://api.themoviedb.org/3/movie/${movieId}/credits`,
    {
      params: {
        api_key: API_KEY,
      },
    }
  );

  return data.cast;
}

export async function getMovieVideos(movieId) {
  const { data } = await axios.get(
    `https://api.themoviedb.org/3/movie/${movieId}/videos`,
    {
      params: {
        api_key: API_KEY,
      },
    }
  );

  return data.results;
}

export async function searchMovies(query) {
  if (!query.trim()) return [];

  const { data } = await axios.get(
    "https://api.themoviedb.org/3/search/movie",
    {
      params: {
        api_key: API_KEY,
        query,
      },
    }
  );

  return data.results;
}
