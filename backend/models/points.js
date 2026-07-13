const mongoose = require('mongoose')

const pointsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  amount: { type: Number, required: true },
  reason: { type: String },
  type: { type: String, enum: ['earned', 'redeemed'] }
}, { timestamps: true })

module.exports = mongoose.model('Points', pointsSchema)