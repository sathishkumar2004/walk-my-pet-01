const express = require("express");
const { getPets, addPet, updatePet, deletePet } = require("../controllers/petController");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

router.use(authMiddleware);

router.get("/", getPets);
router.post("/", addPet);
router.put("/:id", updatePet);
router.delete("/:id", deletePet);

module.exports = router;

