const mongoose = require('mongoose')

const matchSchema = new mongoose.Schema({
  user1: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  user2: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  matchedOn: { type: Date, default: Date.now },
  revealDate: { type: Date },
  isRevealed: { type: Boolean, default: false },
  commonGenres: [String],
  commonMovies: [String]
}, { timestamps: true })

module.exports = mongoose.model('Match', matchSchema)