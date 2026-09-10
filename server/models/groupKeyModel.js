const mongoose = require("mongoose");

const groupKeySchema = new mongoose.Schema({
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Group",
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  encryptedKey: {
    type: String,
    required: true,
  },
  nonce: {
    type: String,
    required: true,
  },
  ephemeralPublicKey: {
    type: String,
    required: true,
  },
  keyVersion: {
    type: Number,
    default: 1,
  },
});

groupKeySchema.index({ group: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("GroupKey", groupKeySchema);
