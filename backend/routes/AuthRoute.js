const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const protect = require('../middleware/AuthMiddleware');

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, age, gender } = req.body;

    // Check if email already exists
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

    // Remove password before sending response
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

    // Find user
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

    // Remove password before sending response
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

module.exports = router;