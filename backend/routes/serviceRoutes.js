const express = require("express");
const {
    getServices,
    updateService,
    seedServices,
    createService,
} = require("../controllers/serviceController");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// Allow optional/assisted auth on service list to let getServices detect if client is admin
router.get("/", authMiddleware, getServices);
router.post("/", authMiddleware, createService);

// Public / dev seed endpoint (often called from frontend on init or startup)
router.post("/seed", seedServices);

// Admin only operations: update by serviceKey
router.put("/:serviceKey", authMiddleware, updateService);

module.exports = router;
