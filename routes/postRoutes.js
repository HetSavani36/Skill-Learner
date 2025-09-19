import express from "express";
import { createSkillSwapPost, getSkillSwapPosts, createAchievementPost, getMyPosts, getAchievementPosts, deletePost } from "../controllers/postController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/skillswap", authenticate, createSkillSwapPost);
router.get("/skillswap", authenticate, getSkillSwapPosts);
router.post("/achievement", authenticate, createAchievementPost);
router.get("/my-posts", authenticate, getMyPosts);
router.get("/achievement", authenticate, getAchievementPosts);
router.delete("/:postId", authenticate, deletePost);

/**
 * @swagger
 * /posts/skillswap:
 *   post:
 *     summary: Create a new SkillSwap post
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - OfferedSkill
 *               - WantedSkill
 *             properties:
 *               OfferedSkill:
 *                 type: string
 *               WantedSkill:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: SkillSwap post created
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed to create post
 *   get:
 *     summary: Get all SkillSwap posts
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of SkillSwap posts
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed to fetch posts
 *
 * /posts/achievement:
 *   post:
 *     summary: Create a new Achievement post
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Achievement created
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed to create achievement
 *   get:
 *     summary: Get all Achievement posts (latest 20)
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of achievements
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed to fetch achievements
 *
 * /posts/my-posts:
 *   get:
 *     summary: Get all posts of authenticated user
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User's SkillSwap and Achievement posts
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed to fetch user's posts
 *
 * /posts/{postId}:
 *   delete:
 *     summary: Delete a post (SkillSwap or Achievement) by ID
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the post to delete
 *     responses:
 *       200:
 *         description: Post deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Post not found or not authorized
 *       500:
 *         description: Failed to delete post
 */



export default router;