import SkillSwapPost from "../models/skillswapPost.js";
import AchivmentPost from "../models/achivementPost.js";

export const createSkillSwapPost = async (req, res) => {
  const userId = req.userId;
  const { OfferedSkill, WantedSkill, description } = req.body;
  const newSkillPost = new SkillSwapPost({ userId, OfferedSkill, WantedSkill, description });
  await newSkillPost.save();
  res.status(201).json({ message: "SkillSwap post created" });
};

export const getSkillSwapPosts = async (req, res) => {
  try {
    const posts = await SkillSwapPost.find()
      .populate("userId", "_id name email avatar description skills")
      .sort({ createdAt: -1 });

    const formattedPosts = posts.map((post) => {
      const user = post.userId
        ? {
            id: post.userId._id,
            name: post.userId.name,
            email: post.userId.email,
            status: post.status,
            avatar: post.userId.avatar,
            description: post.userId.description,
            skills: post.userId.skills,
          }
        : null;
      return { ...post.toObject(), user };
    });

    return res.status(200).json(formattedPosts);
  } catch (err) {
    console.error("Error fetching SkillSwap posts:", err);
    return res.status(500).json({ message: "Failed to fetch posts" });
  }
};

export const createAchievementPost = async (req, res) => {
  const userId = req.userId;
  const { title, description, tags } = req.body;
  const newAchievement = new AchivmentPost({ userId, title, description, tags });
  await newAchievement.save();
  res.status(201).json({ message: "Achievement created" });
};

export const getMyPosts = async (req, res) => {
  try {
    const userId = req.userId;
    const skillPosts = await SkillSwapPost.find({ userId }).sort({ createdAt: -1 });
    const achievements = await AchivmentPost.find({ userId }).sort({ createdAt: -1 });
    return res.status(200).json({ skillPosts, achievements });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch your posts" });
  }
};

export const getAchievementPosts = async (req, res) => {
  try {
    const achievements = await AchivmentPost.find()
      .populate("userId", "_id name email avatar description skills")
      .sort({ createdAt: -1 });

    const formattedAchievements = achievements.map((ach) => {
      const user = ach.userId
        ? {
            id: ach.userId._id,
            name: ach.userId.name,
            email: ach.userId.email,
            avatar: ach.userId.avatar,
            description: ach.userId.description,
            skills: ach.userId.skills,
          }
        : null;
      return { ...ach.toObject(), user };
    });
    const finalResult = formattedAchievements.slice(0, 20);
    return res.status(200).json(finalResult);
  } catch (err) {
    console.error("Error fetching Achievements:", err);
    return res.status(500).json({ message: "Failed to fetch achievements" });
  }
};

export const deletePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.userId;

    const skillPost = await SkillSwapPost.findOneAndDelete({ _id: postId, userId });
    if (skillPost) {
      return res.json({ message: "SkillSwap post deleted" });
    }

    const achievement = await AchivmentPost.findOneAndDelete({ _id: postId, userId });
    if (achievement) {
      return res.json({ message: "Achievement deleted" });
    }

    return res.status(404).json({ message: "Post not found or not authorized" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete post" });
  }
};