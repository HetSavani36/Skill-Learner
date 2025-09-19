import SkillSwapPost from "../models/skillswapPost.js";
import SkillSwapRequest from "../models/skillswaprequest.js";
import SkillSwap from "../models/skillswap.js";
import User from "../models/user.js";
import jwt from "jsonwebtoken";

function getXpForLevel(level) {
  if (level < 1) return 0;
  return 500 + (level - 1) * 100;
}

export const createSkillSwapRequest = async (req, res) => {
  try {
    const { toUser, skillOffered, skillWanted, message } = req.body;
    const fromUser = req.userId;
    const toPost = req.params.Id;
    const post = await SkillSwapPost.findById(toPost);
    if (!post) {
      return res.status(404).json({ message: "Target SkillSwap post not found" });
    }
    if (!toUser?.trim?.() || !skillOffered?.trim?.() || !skillWanted?.trim?.()) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    if (fromUser === toUser) {
      return res.status(400).json({ message: "Cannot send request to yourself" });
    }

    const newRequest = new SkillSwapRequest({
      fromUser,
      toUser,
      toPost,
      message,
      skillOffered: skillOffered.trim(),
      skillWanted: skillWanted.trim(),
      status: "pending",
    });
    post.status = "ongoing";
    await post.save();
    await newRequest.save();

    res.status(201).json({
      message: "Skill swap request created successfully",
      request: newRequest,
    });
  } catch (error) {
    console.error("Error creating request:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const respondToSkillSwapRequest = async (req, res) => {
  try {
    const requestId = req.params.id;
    const { action } = req.body;
    const userId = req.userId;
    const request = await SkillSwapRequest
      .findById(requestId)
      .populate("fromUser", "name email")
      .populate("toUser", "name email")
      .populate("toPost", "status");
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (request.toUser._id.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized to respond to this request" });
    }
    if (request.status !== "pending") {
      return res.status(400).json({ message: "Request already responded to" });
    }
    if (action === "accept") {
      request.status = "accepted";
      await request.save();
      const newSwap = new SkillSwap({
        userA: request.fromUser._id,
        userB: request.toUser._id,
        skillOffered: request.skillOffered,
        skillWanted: request.skillWanted,
        status: "active",
        startedAt: new Date(),
      });
      request.toPost.status = "closed";
      await request.toPost.save();
      await newSwap.save();
      return res.json({ message: "Request accepted", swap: newSwap });
    } else if (action === "reject") {
      request.status = "rejected";
      request.toPost.status = "open";
      await request.toPost.save();
      await request.save();
      return res.json({ message: "Request rejected" });
    } else {
      return res.status(400).json({ message: "Invalid action" });
    }
  } catch (error) {
    console.error("Error responding to request:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getSkillSwapRequests = async (req, res) => {
  try {
    const userId = req.userId;
    const requests = await SkillSwapRequest.find({
      status: "pending",
      $or: [{ fromUser: userId }, { toUser: userId }],
    })
      .populate("fromUser", "name email avatar lvl totalSwaps")
      .populate("toUser", "name email avatar lvl totalSwaps")
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    console.error("Error fetching requests:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getActiveSkillSwaps = async (req, res) => {
  try {
    const userId = req.userId;
    const swaps = await SkillSwap.find({
      status: "active",
      $or: [{ userA: userId }, { userB: userId }],
    })
      .populate("userA", "name email")
      .populate("userB", "name email");
    res.json(swaps);
  } catch (err) {
    console.error("Error fetching active swaps:", err);
    res.status(500).json({ message: "Error fetching active swaps" });
  }
};

export const completeSkillSwap = async (req, res) => {
  try {
    const { links } = req.body;
    const swapId = req.params.id;
    const userId = req.userId;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const swap = await SkillSwap.findById(swapId);
    if (!swap) return res.status(404).json({ message: "Skill swap not found" });

    if (swap.userA.toString() !== userId && swap.userB.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (swap.userA.toString() === userId) {
      if (swap.userACompleted) {
        return res.status(400).json({ message: "You already completed this swap" });
      }
      swap.userACompleted = true;
      if (links) swap.UserALinks = Array.isArray(links) ? links : [links];
    }

    if (swap.userB.toString() === userId) {
      if (swap.userBCompleted) {
        return res.status(400).json({ message: "You already completed this swap" });
      }
      swap.userBCompleted = true;
      if (links) swap.UserBLinks = Array.isArray(links) ? links : [links];
    }

    if (swap.userACompleted && swap.userBCompleted) {
      swap.status = "completed";
      await User.findByIdAndUpdate(swap.userA, {
        $inc: { skillsSharedCount: 1, totalSwaps: 1, xp: 500 },
      });
      await User.findByIdAndUpdate(swap.userB, {
        $inc: { skillsLearnedCount: 1, totalSwaps: 1, xp: 500 },
      });

      const user1 = await User.findById(swap.userA);
      const user2 = await User.findById(swap.userB);

      if (user1 && user1.xp >= getXpForLevel(user1.lvl)) {
        user1.lvl += 1;
        user1.xp = user1.xp - getXpForLevel(user1.lvl - 1);
        await user1.save();
      }

      if (user2 && user2.xp >= getXpForLevel(user2.lvl)) {
        user2.lvl += 1;
        user2.xp = user2.xp - getXpForLevel(user2.lvl - 1);
        await user2.save();
      }
    }

    await swap.save();

    const payload = {
      id: user._id,
      name: user.name,
      email: user.email,
      lvl: user.lvl,
      xp: user.xp,
      connections: Array.isArray(user.connections) ? user.connections.map(String) : [],
      skillsShared: user.skillsShared || [],
      skillsLearned: user.skillsLearned || [],
      totalSwaps: user.totalSwaps || 0,
      reviewsGiven: user.reviewsGiven || 0,
      reviewsReceived: user.reviewsReceived || 0,
      emailVerified: !!user.emailVerified,
      description: user.description || "",
      skills: user.skills || [],
      createdAt: user.createdAt || null,
      updatedAt: user.updatedAt || null,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ message: "Skill swap updated", swap, token });
  } catch (err) {
    console.error("Error completing skill swap:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getSkillSwapHistory = async (req, res) => {
  try {
    const userId = req.userId;
    const swaps = await SkillSwap.find({
      status: "completed",
      $or: [{ userA: userId }, { userB: userId }],
    })
      .populate("userA", "name email")
      .populate("userB", "name email")
      .sort({ completedAt: -1 });
    res.json(swaps.slice(0, 5));
  } catch (err) {
    console.error("Error fetching swap history:", err);
    res.status(500).json({ message: "Error fetching swap history" });
  }
};

export const getSkillSwapHistoryById = async (req, res) => {
  try {
    const userId = req.params.Id;
    const swaps = await SkillSwap.find({
      status: "completed",
      $or: [{ userA: userId }, { userB: userId }],
    })
      .populate("userA", "name email")
      .populate("userB", "name email")
      .sort({ completedAt: -1 });
    res.json(swaps.slice(0, 5));
  } catch (err) {
    console.error("Error fetching swap history:", err);
    res.status(500).json({ message: "Error fetching swap history" });
  }
};