const express = require("express");
const {
    createBooking,
    getBookings,
    updateBookingStatus,
    getStats,
} = require("../controllers/bookingController");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// All booking operations require authenticated users
router.get("/", authMiddleware, getBookings);
router.post("/", authMiddleware, createBooking);

// Admin-moderation endpoints
router.get("/stats", authMiddleware, getStats);
router.put("/:id/status", authMiddleware, updateBookingStatus);

module.exports = router;
