import jwt from "jsonwebtoken";
import User from "../models/user.js";

export const updateProfile = async (req, res) => {
  try {
    const { name, location, avatar, bio, skills } = req.body || {};
    const updates = {};
    if (typeof name === "string" && name.trim().length) updates.name = name.trim();
    if (typeof bio === "string") updates.discription = bio;
    if (typeof location === "string") updates.location = location;
    if (typeof avatar === "string") updates.avatar = avatar;

    if (Array.isArray(skills)) {
      updates.skills = skills.map((s) => String(s).trim()).filter(Boolean);
    } else if (typeof skills === "string") {
      updates.skills = skills.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    }

    if (Object.keys(updates).length === 0) return res.status(400).json({ message: "No valid fields to update" });

    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: "User not found" });

    const payload = {
      id: user._id,
      location: user.location,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      lvl: user.lvl,
      xp: user.xp,
      connections: Array.isArray(user.connections) ? user.connections.map(String) : [],
      skillsShared: user.skillsShared || [],
      skillsLearned: user.skillsLearned || [],
      totalSwaps: user.totalSwaps || 0,
      reviewsGiven: user.reviewsGiven || 0,
      reviewsReceived: user.reviewsReceived || 0,
      emailVerified: !!user.emailVerified,
      discription: user.discription || "",
      skills: user.skills || [],
      createdAt: user.createdAt || null,
      updatedAt: user.updatedAt || null,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
    return res.json({ message: "Profile updated", token });
  } catch (err) {
    if (err && err.code === 11000) return res.status(409).json({ message: "Name already in use" });
    return res.status(500).json({ message: "Failed to update profile" });
  }
};

export const getAllUsers = async (_req, res) => {
  const getAllUsers = await User.find();
  res.json(getAllUsers);
};

export const getUserById = async (req, res) => {
  const id = req.params.userId;
  const user = await User.findById(id);
  res.json(user);
};

export const getUserLevel = async (req, res) => {
  const id = req.userId;
  const user = await User.findById(id);
  if (!user) return res.status(404).json({ message: "User not found" });
  return res.json({ lvl: user.lvl, xp: user.xp });
};

export const getMyConnections = async (req, res) => {
  try {
    const id = req.userId;
    const user = await User.findById(id).populate("connections", "_id name email avatar");
    if (!user) return res.status(404).json({ message: "User not found" });
    const connections = Array.isArray(user.connections) ? user.connections : [];
    const plainConnections = connections.map((c) => ({
      _id: c._id,
      name: c.name,
      email: c.email,
      avatar: c.avatar,
    }));
    return res.json({ data: plainConnections });
  } catch (err) {
    console.error("Failed to fetch connections:", err);
    return res.status(500).json({ message: "Failed to fetch connections", data: [] });
  }
};