const assert = require("node:assert/strict");
const { calculateTasteMatch } = require("../services/tasteMatch");

const similarA = { favouriteMovies: ['{"id":1,"title":"One"}', '{"id":2,"title":"Two"}'], favouriteGenres: ["Science Fiction", "Drama"], favouriteDirectors: ["Christopher Nolan"], favouriteActors: ["Actor A"], ratings: [{ movieId: "1", rating: 9 }, { movieId: "2", rating: 8 }] };
const similarB = { favouriteMovies: ['{"id":1,"title":"Different title, same id"}', '{"id":2,"title":"Two"}'], favouriteGenres: ["science fiction", "Drama"], favouriteDirectors: ["christopher nolan"], favouriteActors: ["Actor A"], ratings: [{ movieId: "1", rating: 8 }, { movieId: "2", rating: 9 }] };
const different = { favouriteMovies: ["99"], favouriteGenres: ["Horror"], favouriteDirectors: ["Other Director"], favouriteActors: ["Other Actor"], ratings: [{ movieId: "99", rating: 2 }] };
const incomplete = { favouriteMovies: [], favouriteGenres: ["Science Fiction"], favouriteDirectors: [], favouriteActors: [], ratings: [] };

const strong = calculateTasteMatch(similarA, similarB);
const weak = calculateTasteMatch(similarA, different);
const sparse = calculateTasteMatch(incomplete, { favouriteMovies: [], favouriteGenres: ["science fiction"], favouriteDirectors: [], favouriteActors: [], ratings: [] });
assert.equal(strong.score, calculateTasteMatch(similarA, similarB).score, "score is deterministic");
assert.equal(strong.sharedMovies.length, 2, "movie IDs match even when titles differ");
assert.ok(strong.score > weak.score, "similar tastes rank above different tastes");
assert.ok(strong.confidence > sparse.confidence, "confidence reflects available preference data");
assert.ok(sparse.score < 100, "sparse preferences do not produce an artificially perfect score");
assert.deepEqual(calculateTasteMatch({}, {}).score, 0, "empty preferences safely return zero");
console.log(`Taste match tests passed. similar=${strong.score}% (confidence ${strong.confidence}%), different=${weak.score}%, sparse=${sparse.score}% (confidence ${sparse.confidence}%).`);
