const express = require('express')
const router = express.Router()
const User = require('../models/user')
const Match = require('../models/match')
const protect = require('../middleware/AuthMiddleware')

router.post('/find', protect, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id)

    const potentialMatch = await User.findOne({
      _id: { $ne: currentUser._id },
      isMatched: false,
      favouriteGenres: { $in: currentUser.favouriteGenres }
    })

    if (!potentialMatch) {
      return res.status(404).json({ message: 'No match found yet' })
    }
    const commonGenres = currentUser.favouriteGenres.filter(g =>
      potentialMatch.favouriteGenres.includes(g)
    )
    const commonMovies = currentUser.favouriteMovies.filter(m =>
      potentialMatch.favouriteMovies.includes(m)
    )

    const revealDate = new Date()
    revealDate.setDate(revealDate.getDate() + 5)

    const newMatch = await Match.create({
      user1: currentUser._id,
      user2: potentialMatch._id,
      commonGenres,
      commonMovies,
      revealDate
    })
    await User.findByIdAndUpdate(currentUser._id, { isMatched: true })
    await User.findByIdAndUpdate(potentialMatch._id, { isMatched: true })

    res.json(newMatch)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})


router.get('/mine', protect, async (req, res) => {
  try {
    const match = await Match.findOne({
      $or: [{ user1: req.user._id }, { user2: req.user._id }]
    }).populate('user1', 'age gender').populate('user2', 'age gender')

    if (!match) return res.status(404).json({ message: 'No match found' })

    if (new Date() >= match.revealDate && !match.isRevealed) {
      match.isRevealed = true
      await match.save()
    }

    res.json(match)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router