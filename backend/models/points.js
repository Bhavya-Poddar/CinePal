const mongoose = require('mongoose')

const pointsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: Number, required: true },
  reason: { type: String, maxlength: 240 },
  type: { type: String, enum: ['earned', 'redeemed'], required: true },
  idempotencyKey: { type: String, default: undefined },
  relatedType: { type: String, enum: ['recommendation', 'purchase', 'legacy', null], default: null },
  relatedId: { type: mongoose.Schema.Types.ObjectId, default: null },
  relatedTitle: { type: String, default: "", maxlength: 180 },
  balanceAfter: { type: Number, min: 0 },
}, { timestamps: true })

pointsSchema.index({ idempotencyKey: 1 }, { unique: true, partialFilterExpression: { idempotencyKey: { $type: "string" } } });
pointsSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Points', pointsSchema)
