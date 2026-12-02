const mongoose = require('mongoose')

const messageSchema = new mongoose.Schema({
  conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', index: true },
  matchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Match' },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  content: { type: String, required: true, maxlength: 2000 },
  replyTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Message', default: null },
  editedAt: { type: Date, default: null },
  deletedAt: { type: Date, default: null },
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  reactions: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    emoji: { type: String, required: true, maxlength: 16 },
  }],
  type: { 
    type: String, 
    enum: ['text', 'movie_recommendation'], 
    default: 'text' 
  },
  movieData: {
    movieId: String,
    title: String,
    poster: String,
    genre: String,
    releaseDate: String
  },
  isHearted: { type: Boolean, default: false }
}, { timestamps: true })

messageSchema.index({ conversation: 1, createdAt: -1, _id: -1 });

module.exports = mongoose.model('Message', messageSchema)
