const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    min: 3,
    max: 20,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    max: 50,
  },
  password: {
    type: String,
    required: true,
    min: 8,
  },
  isAvatarImageSet: {
    type: Boolean,
    default: false,
  },
  avatarImage: {
    type: String,
    default: "",
  },
  publicKey: {
    type: String,
    default: null,
  },
  encryptedPrivateKey: {
    type: String,
    default: null,
  },
  keyVersion: {
    type: Number,
    default: 1,
  },
});

module.exports = mongoose.model("User", userSchema);