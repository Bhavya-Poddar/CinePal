const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['male', 'female', 'other'] },
  favouriteMovies: [String],
  favouriteGenres: [String],
  points: { type: Number, default: 0 },
  isMatched: { type: Boolean, default: false }
}, { timestamps: true })

module.exports = mongoose.model('User', userSchema)