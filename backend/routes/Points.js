const express = require('express')
const router = express.Router()
const User = require('../models/user')
const Points = require('../models/points')
const protect = require('../middleware/AuthMiddleware')

router.get('/balance', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    res.json({ points: user.points })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.get('/history', protect, async (req, res) => {
  try {
    const history = await Points.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
    res.json(history)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.post('/redeem', protect, async (req, res) => {
  try {
    const { amount } = req.body
    const user = await User.findById(req.user._id)

    if (user.points < amount) {
      return res.status(400).json({ message: 'Not enough points' })
    }

    await User.findByIdAndUpdate(req.user._id, {
      $inc: { points: -amount }
    })

    await Points.create({
      userId: req.user._id,
      amount,
      reason: 'Redeemed for voucher',
      type: 'redeemed'
    })

    res.json({ message: 'Points redeemed successfully' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router