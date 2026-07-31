const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const protect = require('../middleware/AuthMiddleware');

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, age, gender } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({
        message: 'Email already used'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      age,
      gender
    });

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const safeUser = await User.findById(user._id).select('-password');

    res.status(201).json({
      token,
      user: safeUser
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: 'User not found'
      });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(400).json({
        message: 'Wrong password'
      });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const safeUser = await User.findById(user._id).select('-password');

    res.json({
      token,
      user: safeUser
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});

router.get('/me', protect, (req, res) => {
  res.json(req.user);
});

router.post("/save", protect, async (req, res) => {
  try {
    const {
      favouriteMovies,
      favouriteGenres,
      favouriteActors,
      country,
      language,
      phoneNumber,
    } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        favouriteMovies,
        favouriteGenres,
        favouriteActors,
        country,
        language,
        phoneNumber,
      },
      { new: true }
    ).select("-password");

    res.status(200).json({
      message: "Preferences saved successfully",
      user,
    });

  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

router.post("/watchlist/add", protect, async (req, res) => {
  try {
    const { movieId } = req.body;

    const user = await User.findById(req.user._id);

    if (!user.watchlist) {
      user.watchlist = [];
    }

    if (!user.watchlist.includes(movieId)) {
      user.watchlist.push(movieId);
      await user.save();
    }

    res.json({
      success: true,
      watchlist: user.watchlist,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: err.message
    });
  }
});

router.post("/watchlist/remove", protect, async (req, res) => {
  try {
    const { movieId } = req.body;

    const user = await User.findById(req.user._id);

    if (!user.watchlist) {
      user.watchlist = [];
    }

    user.watchlist = user.watchlist.filter(
      (id) => id !== movieId
    );

    await user.save();

    res.json({
      success: true,
      watchlist: user.watchlist,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: err.message
    });
  }
});

router.get("/watchlist", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.watchlist) {
      user.watchlist = [];
      await user.save();
    }

    res.json(user.watchlist);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: err.message
    });
  }
});

module.exports = router;