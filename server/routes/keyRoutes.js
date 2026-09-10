const express = require("express");
const router = express.Router();
const {
  uploadKeys,
  getPublicKey,
  getPrivateKey,
  updateKeys,
  getGroupKey,
  storeGroupKey,
} = require("../controllers/keyController");
const { protect } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjects");

router.use(protect);

router.post("/", uploadKeys);
router.get("/private", getPrivateKey);
router.put("/", updateKeys);
router.get("/group/:groupId", getGroupKey);
router.post("/group", storeGroupKey);
router.get("/:id", validateObjectId, getPublicKey);

module.exports = router;