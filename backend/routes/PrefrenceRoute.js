const express = require('express')
const router = express.Router()
const User = require('../models/user')
const protect = require('../middleware/AuthMiddleware')


router.post('/save', protect, async (req, res) => {
  try {
    const { favouriteMovies, favouriteGenres } = req.body
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { favouriteMovies, favouriteGenres },
      { new: true }
    )
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.get('/get', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    res.json({
      favouriteMovies: user.favouriteMovies,
      favouriteGenres: user.favouriteGenres
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router