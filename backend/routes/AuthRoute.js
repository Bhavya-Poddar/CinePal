const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const protect = require('../middleware/AuthMiddleware');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const avatarDir = path.resolve(__dirname, '../public/uploads/avatars');
fs.mkdirSync(avatarDir, { recursive: true });
function avatarUpload(req, res, next) {
  const contentType = req.headers['content-type'] || '';
  const boundary = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i)?.slice(1).find(Boolean);
  if (!boundary || !contentType.toLowerCase().startsWith('multipart/form-data')) return res.status(400).json({ message: 'Choose an image to upload' });
  const chunks = []; let size = 0; let tooLarge = false;
  req.on('data', (chunk) => { size += chunk.length; if (size > 2 * 1024 * 1024 + 8192) tooLarge = true; else chunks.push(chunk); });
  req.on('end', async () => {
    if (tooLarge) return res.status(413).json({ message: 'Avatar must be 2 MB or smaller' });
    try {
      const raw = Buffer.concat(chunks); const body = raw.toString('latin1');
      const start = body.indexOf('name="avatar"'); const headerEnd = body.indexOf('\r\n\r\n', start);
      if (start < 0 || headerEnd < 0) return res.status(400).json({ message: 'Choose an image to upload' });
      const fileStart = headerEnd + 4; const fileEnd = body.indexOf(`\r\n--${boundary}`, fileStart);
      if (fileEnd < 0) return res.status(400).json({ message: 'Invalid image upload' });
      const headers = body.slice(start, headerEnd);
      const mimeType = headers.match(/Content-Type:\s*([^\r\n]+)/i)?.[1]?.trim().toLowerCase();
      const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[mimeType];
      if (!extension) return res.status(400).json({ message: 'Upload a JPG, PNG, or WebP image' });
      const image = Buffer.from(body.slice(fileStart, fileEnd), 'latin1');
      if (!image.length || image.length > 2 * 1024 * 1024) return res.status(400).json({ message: 'Avatar must be 2 MB or smaller' });
      const valid = (mimeType === 'image/jpeg' && image.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) ||
        (mimeType === 'image/png' && image.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ||
        (mimeType === 'image/webp' && image.toString('ascii', 0, 4) === 'RIFF' && image.toString('ascii', 8, 12) === 'WEBP');
      if (!valid) return res.status(400).json({ message: 'The uploaded file is not a valid image' });
      const filename = `${crypto.randomUUID()}.${extension}`;
      await fs.promises.writeFile(path.join(avatarDir, filename), image, { flag: 'wx' });
      req.avatarUrl = `/uploads/avatars/${filename}`;
      return next();
    } catch (_error) { return res.status(400).json({ message: 'Unable to validate image upload' }); }
  });
  req.on('error', () => { if (!res.headersSent) res.status(400).json({ message: 'Invalid image upload' }); });
}

const usernamePattern = /^[a-z0-9_]{3,24}$/;
function publicUser(user) { return User.findById(user._id).select('-password'); }

router.post('/register', async (req, res) => {
  try {
    const { name, username: rawUsername, email: rawEmail, password, age, gender, bio, avatar, favouriteGenres, favouriteMovies } = req.body;
    const normalizedEmail = String(rawEmail || '').trim().toLowerCase();
    const normalizedName = String(name || '').trim();
    const username = String(rawUsername || '').trim().toLowerCase();
    if (normalizedName.length < 2 || normalizedName.length > 80) return res.status(400).json({ message: 'Name must be between 2 and 80 characters' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return res.status(400).json({ message: 'Enter a valid email address' });
    if (!usernamePattern.test(username)) return res.status(400).json({ message: 'Username must be 3–24 characters using letters, numbers, or underscores' });
    if (typeof password !== 'string' || password.length < 8 || password.length > 72) return res.status(400).json({ message: 'Password must be 8–72 characters' });

    const exists = await User.findOne({ $or: [{ email: normalizedEmail }, { username }] });
    if (exists) {
      return res.status(409).json({ message: exists.email === normalizedEmail ? 'Email already used' : 'Username is already taken' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: normalizedName,
      username,
      email: normalizedEmail,
      password: hashedPassword,
      age,
      gender,
      avatar: typeof avatar === 'string' && /^\/avatars\/(indigo|violet|rose|amber|teal|blue)\.svg$/.test(avatar) ? avatar : '',
      bio: String(bio || '').trim().slice(0, 280),
      favouriteGenres: Array.isArray(favouriteGenres) ? favouriteGenres.slice(0, 10).map((value) => String(value).slice(0, 40)) : [],
      favouriteMovies: Array.isArray(favouriteMovies) ? favouriteMovies.slice(0, 20).map((value) => String(value).slice(0, 120)) : [],
      onboardingCompleted: Boolean(Array.isArray(favouriteGenres) && favouriteGenres.length && Array.isArray(favouriteMovies) && favouriteMovies.length),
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
    if (err.code === 11000) return res.status(409).json({ message: err.keyPattern?.username ? 'Username is already taken' : 'Email already used' });
    res.status(500).json({
      message: err.message
    });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, identifier, password } = req.body;
    const login = String(identifier || email || '').trim().toLowerCase();
    if (!login || typeof password !== 'string') return res.status(400).json({ message: 'Enter your email or username and password' });

    const user = await User.findOne({ $or: [{ email: login }, { username: login }] });

    if (!user) {
      return res.status(400).json({
        message: 'Account not found. Check your email or username.'
      });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(400).json({
        message: 'Incorrect password'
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

router.get('/username-available', async (req, res) => {
  const username = String(req.query.username || '').trim().toLowerCase();
  if (!usernamePattern.test(username)) return res.status(400).json({ available: false, message: 'Use 3–24 letters, numbers, or underscores' });
  return res.json({ available: !(await User.exists({ username })) });
});

router.post('/avatar', protect, avatarUpload, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) { await fs.promises.unlink(path.join(avatarDir, path.basename(req.avatarUrl))).catch(() => {}); return res.status(404).json({ message: 'User not found' }); }
    const oldAvatar = user.avatar;
    user.avatar = req.avatarUrl;
    await user.save();
    if (oldAvatar?.startsWith('/uploads/avatars/')) await fs.promises.unlink(path.join(avatarDir, path.basename(oldAvatar))).catch(() => {});
    return res.json({ avatar: user.avatar, user: await publicUser(user) });
  } catch (_error) {
    await fs.promises.unlink(path.join(avatarDir, path.basename(req.avatarUrl))).catch(() => {});
    return res.status(500).json({ message: 'Unable to save avatar' });
  }
});

router.delete('/avatar', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const oldAvatar = user.avatar;
    user.avatar = '/avatars/violet.svg';
    await user.save();
    if (oldAvatar?.startsWith('/uploads/avatars/')) await fs.promises.unlink(path.join(avatarDir, path.basename(oldAvatar))).catch(() => {});
    return res.json({ avatar: user.avatar, user: await publicUser(user) });
  } catch (_error) { return res.status(500).json({ message: 'Unable to reset avatar' }); }
});

router.put('/profile', protect, async (req, res) => {
  try {
    const allowed = ['name', 'username', 'bio', 'avatar', 'coverImage', 'favouriteGenres', 'favouriteMovies', 'favouriteActors', 'favouriteDirectors'];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    if (updates.name !== undefined) {
      updates.name = String(updates.name).trim();
      if (updates.name.length < 2 || updates.name.length > 80) return res.status(400).json({ message: 'Name must be between 2 and 80 characters' });
    }
    if (updates.username !== undefined) {
      updates.username = String(updates.username).trim().toLowerCase();
      if (!usernamePattern.test(updates.username)) return res.status(400).json({ message: 'Username must be 3–24 characters using letters, numbers, or underscores' });
      if (await User.exists({ username: updates.username, _id: { $ne: req.user._id } })) return res.status(409).json({ message: 'Username is already taken' });
    }
    if (updates.bio !== undefined) updates.bio = String(updates.bio).trim().slice(0, 280);
    if (updates.avatar !== undefined && (typeof updates.avatar !== 'string' || (updates.avatar && !/^\/avatars\/(indigo|violet|rose|amber|teal|blue)\.svg$/.test(updates.avatar)))) return res.status(400).json({ message: 'Choose a CinePal default avatar' });
    if (updates.coverImage !== undefined) {
      if (typeof updates.coverImage !== 'string' || (updates.coverImage && !/^https:\/\//.test(updates.coverImage))) return res.status(400).json({ message: 'Cover image must use a secure image URL' });
      updates.coverImage = updates.coverImage.slice(0, 1000);
    }
    if (updates.favouriteGenres !== undefined) {
      if (!Array.isArray(updates.favouriteGenres)) return res.status(400).json({ message: 'Favourite genres must be a list' });
      updates.favouriteGenres = updates.favouriteGenres.slice(0, 20).map((value) => String(value).slice(0, 40));
    }
    if (updates.favouriteMovies !== undefined) {
      if (!Array.isArray(updates.favouriteMovies)) return res.status(400).json({ message: 'Favourite movies must be a list' });
      updates.favouriteMovies = updates.favouriteMovies.slice(0, 30).map((value) => String(value).slice(0, 120));
    }
    for (const key of ['favouriteActors', 'favouriteDirectors']) {
      if (updates[key] !== undefined) {
        if (!Array.isArray(updates[key])) return res.status(400).json({ message: `${key} must be a list` });
        updates[key] = [...new Set(updates[key].map((value) => String(value).trim().slice(0, 120)).filter(Boolean))].slice(0, 30);
      }
    }
    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { returnDocument: "after", runValidators: true }).select('-password');
    return res.json({ user });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Username is already taken' });
    return res.status(500).json({ message: 'Unable to update profile' });
  }
});

router.post('/onboarding/complete', protect, async (req, res) => {
  try {
    const { favouriteGenres, favouriteMovies, bio } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { $set: {
      favouriteGenres: Array.isArray(favouriteGenres) ? favouriteGenres.slice(0, 20).map((v) => String(v).slice(0, 40)) : [],
      favouriteMovies: Array.isArray(favouriteMovies) ? favouriteMovies.slice(0, 30).map((v) => String(v).slice(0, 120)) : [],
      favouriteDirectors: Array.isArray(req.body.favouriteDirectors) ? req.body.favouriteDirectors.slice(0, 30).map((v) => String(v).slice(0, 120)) : [],
      favouriteActors: Array.isArray(req.body.favouriteActors) ? req.body.favouriteActors.slice(0, 30).map((v) => String(v).slice(0, 120)) : [],
      bio: String(bio || '').trim().slice(0, 280), onboardingCompleted: true,
    } }, { returnDocument: "after", runValidators: true }).select('-password');
    return res.json({ user });
  } catch (_error) { return res.status(500).json({ message: 'Unable to save onboarding preferences' }); }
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
      favouriteDirectors,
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
        favouriteDirectors,
        country,
        language,
        phoneNumber,
      },
      { returnDocument: "after" }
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
