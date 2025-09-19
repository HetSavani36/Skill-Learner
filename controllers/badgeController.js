import User from "../models/user.js";

export const getBadges = async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: "User not found" });

  if (user.connections.length > 0) user.badges.push("First Connection");
  if (user.connections.length > 20) user.badges.push("Extrovert");
  if (user.totalSwaps > 0) user.badges.push("First Swap");
  if (user.totalSwaps >= 10) user.badges.push("Ten Swap");

  res.json(user.badges || []);
};