const express = require("express");
const { loginUser, getProfile, updateProfile } = require("../controllers/authController");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// Debug endpoint – list all users (remove in production)
router.get('/users', async (req, res) => {
  try {
    const users = await require('../models/User').find();
    res.json({ success: true, users });
  } catch (err) {
    console.error('🔎 Users fetch error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
});

router.get('/user', authMiddleware, getProfile);
router.post('/login', loginUser);
router.get("/profile", authMiddleware, getProfile);
router.put("/profile", authMiddleware, updateProfile);

module.exports = router;