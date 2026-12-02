const WEIGHTS = { movies: 0.35, genres: 0.25, directors: 0.15, actors: 0.10, ratings: 0.15 };

function normalizeToken(value) {
  if (value && typeof value === "object") return String(value.id ?? value.name ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  if (typeof value === "string" && value.startsWith("{")) { try { return normalizeToken(JSON.parse(value)); } catch {} }
  return String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}
function movieIds(values = []) {
  return new Set(values.map((value) => {
    if (typeof value !== "string") return String(value);
    try { const parsed = JSON.parse(value); return String(parsed.id ?? parsed.movieId ?? value); } catch { return value; }
  }).filter((value) => /^\d+$/.test(value)));
}
function tokens(values = []) { return new Set(values.map(normalizeToken).filter(Boolean)); }
function overlap(a, b) {
  if (!a.size || !b.size) return null;
  let shared = 0; for (const value of a) if (b.has(value)) shared += 1;
  return { score: shared / Math.max(a.size, b.size), shared };
}
function ratingSimilarity(a = [], b = []) {
  const left = new Map(a.map((entry) => [String(entry.movieId), Number(entry.rating)]));
  const right = new Map(b.map((entry) => [String(entry.movieId), Number(entry.rating)]));
  const common = [...left.keys()].filter((id) => right.has(id));
  if (!common.length) return null;
  const meanDistance = common.reduce((total, id) => total + Math.abs(left.get(id) - right.get(id)) / 10, 0) / common.length;
  return { score: 1 - meanDistance, shared: common.length };
}

function calculateTasteMatch(first, second) {
  const dimensions = {
    movies: overlap(movieIds(first.favouriteMovies), movieIds(second.favouriteMovies)),
    genres: overlap(tokens(first.favouriteGenres), tokens(second.favouriteGenres)),
    directors: overlap(tokens(first.favouriteDirectors), tokens(second.favouriteDirectors)),
    actors: overlap(tokens(first.favouriteActors), tokens(second.favouriteActors)),
    ratings: ratingSimilarity(first.ratings, second.ratings),
  };
  const availableWeight = Object.entries(dimensions).reduce((sum, [key, value]) => sum + (value ? WEIGHTS[key] : 0), 0);
  const preferenceCount = [first.favouriteMovies?.length, first.favouriteGenres?.length, first.favouriteDirectors?.length, first.favouriteActors?.length, first.ratings?.length].reduce((sum, count) => sum + (count || 0), 0)
    + [second.favouriteMovies?.length, second.favouriteGenres?.length, second.favouriteDirectors?.length, second.favouriteActors?.length, second.ratings?.length].reduce((sum, count) => sum + (count || 0), 0);
  const confidence = Math.round(Math.min(1, availableWeight) * Math.min(1, preferenceCount / 8) * 100);
  const normalizedScore = availableWeight ? Object.entries(dimensions).reduce((sum, [key, value]) => sum + (value ? WEIGHTS[key] * value.score : 0), 0) / availableWeight * 100 : 0;
  const score = Math.round(normalizedScore * (0.45 + 0.55 * confidence / 100));
  const sharedMovies = [...movieIds(first.favouriteMovies)].filter((id) => movieIds(second.favouriteMovies).has(id));
  const sharedGenres = [...tokens(first.favouriteGenres)].filter((item) => tokens(second.favouriteGenres).has(item));
  const sharedDirectors = [...tokens(first.favouriteDirectors)].filter((item) => tokens(second.favouriteDirectors).has(item));
  const sharedActors = [...tokens(first.favouriteActors)].filter((item) => tokens(second.favouriteActors).has(item));
  const sharedRatings = ratingSimilarity(first.ratings, second.ratings)?.shared || 0;
  return { score, confidence, sharedMovies, sharedGenres, sharedDirectors, sharedActors, sharedRatings };
}

module.exports = { calculateTasteMatch, movieIds, WEIGHTS };
