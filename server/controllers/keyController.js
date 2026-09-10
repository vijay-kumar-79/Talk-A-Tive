const User = require("../models/userModel.js");
const GroupKey = require("../models/groupKeyModel.js");
const Group = require("../models/grpModel.js");

module.exports.uploadKeys = async (req, res, next) => {
  try {
    const { publicKey, encryptedPrivateKey } = req.body;
    const userId = req.user._id;

    const user = await User.findByIdAndUpdate(
      userId,
      {
        publicKey,
        encryptedPrivateKey,
        keyVersion: 1,
      },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ status: false, message: "User not found" });
    }

    return res.json({
      status: true,
      message: "Keys uploaded successfully",
      keyVersion: user.keyVersion,
    });
  } catch (err) {
    next(err);
  }
};

module.exports.getPublicKey = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select("publicKey keyVersion username avatarImage");

    if (!user) {
      return res.status(404).json({ status: false, message: "User not found" });
    }

    if (!user.publicKey) {
      return res.status(404).json({ status: false, message: "No public key found for this user" });
    }

    return res.json({
      status: true,
      publicKey: user.publicKey,
      keyVersion: user.keyVersion,
      username: user.username,
      avatarImage: user.avatarImage,
    });
  } catch (err) {
    next(err);
  }
};

module.exports.getPrivateKey = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId).select("encryptedPrivateKey keyVersion");

    if (!user) {
      return res.status(404).json({ status: false, message: "User not found" });
    }

    if (!user.encryptedPrivateKey) {
      return res.status(404).json({ status: false, message: "No private key found" });
    }

    return res.json({
      status: true,
      encryptedPrivateKey: user.encryptedPrivateKey,
      keyVersion: user.keyVersion,
    });
  } catch (err) {
    next(err);
  }
};

module.exports.updateKeys = async (req, res, next) => {
  try {
    const { publicKey, encryptedPrivateKey, currentKeyVersion } = req.body;
    const userId = req.user._id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ status: false, message: "User not found" });
    }

    if (currentKeyVersion && user.keyVersion !== currentKeyVersion) {
      return res.status(409).json({
        status: false,
        message: "Key version mismatch. Keys may have been updated by another device.",
        currentVersion: user.keyVersion,
      });
    }

    const newKeyVersion = user.keyVersion + 1;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        publicKey,
        encryptedPrivateKey,
        keyVersion: newKeyVersion,
      },
      { new: true }
    );

    return res.json({
      status: true,
      message: "Keys updated successfully",
      keyVersion: updatedUser.keyVersion,
    });
  } catch (err) {
    next(err);
  }
};

module.exports.getGroupKey = async (req, res, next) => {
  try {
    const { groupId } = req.params;
    const userId = req.user._id;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ status: false, message: "Group not found" });
    }

    if (!group.participants.includes(userId)) {
      return res.status(403).json({ status: false, message: "Not a member of this group" });
    }

    const groupKey = await GroupKey.findOne({ group: groupId, user: userId });

    if (!groupKey) {
      return res.status(404).json({ status: false, message: "No group key found for this user" });
    }

    return res.json({
      status: true,
      encryptedKey: groupKey.encryptedKey,
      nonce: groupKey.nonce,
      ephemeralPublicKey: groupKey.ephemeralPublicKey,
      keyVersion: groupKey.keyVersion,
    });
  } catch (err) {
    next(err);
  }
};

module.exports.storeGroupKey = async (req, res, next) => {
  try {
    const { groupId, encryptedKey, nonce, ephemeralPublicKey } = req.body;
    const userId = req.user._id;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ status: false, message: "Group not found" });
    }

    if (!group.participants.includes(userId)) {
      return res.status(403).json({ status: false, message: "Not a member of this group" });
    }

    const existingKey = await GroupKey.findOne({ group: groupId, user: userId });

    let groupKey;
    if (existingKey) {
      existingKey.encryptedKey = encryptedKey;
      existingKey.nonce = nonce;
      existingKey.ephemeralPublicKey = ephemeralPublicKey;
      existingKey.keyVersion += 1;
      groupKey = await existingKey.save();
    } else {
      groupKey = await GroupKey.create({
        group: groupId,
        user: userId,
        encryptedKey,
        nonce,
        ephemeralPublicKey,
        keyVersion: 1,
      });
    }

    return res.json({
      status: true,
      message: "Group key stored successfully",
      keyVersion: groupKey.keyVersion,
    });
  } catch (err) {
    next(err);
  }
};