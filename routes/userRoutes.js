import express from "express";
import { updateProfile, getAllUsers, getUserById, getUserLevel, getMyConnections } from "../controllers/userController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

router.put("/profile", authenticate, updateProfile);
router.get("/get/users", authenticate, getAllUsers);
router.get("/:userId", authenticate, getUserById);
router.get("/lvl/:id", authenticate, getUserLevel);
router.get("/my-connection/:Id", authenticate, getMyConnections);

/**
 * @swagger
 * /users/profile:
 *   put:
 *     summary: Update authenticated user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               location:
 *                 type: string
 *               avatar:
 *                 type: string
 *               bio:
 *                 type: string
 *               skills:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: No valid fields to update
 *       404:
 *         description: User not found
 *       409:
 *         description: Name already in use
 *       500:
 *         description: Failed to update profile
 *
 * /users/get/users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all users
 *       500:
 *         description: Server error
 *
 * /users/{userId}:
 *   get:
 *     summary: Get a user by ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user
 *     responses:
 *       200:
 *         description: User data
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 *
 * /users/lvl/{id}:
 *   get:
 *     summary: Get authenticated user's level and XP
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user (optional if using authenticated user)
 *     responses:
 *       200:
 *         description: Level and XP of user
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 *
 * /users/my-connection/{Id}:
 *   get:
 *     summary: Get authenticated user's connections
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: Id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user (authenticated user)
 *     responses:
 *       200:
 *         description: List of user's connections
 *       404:
 *         description: User not found
 *       500:
 *         description: Failed to fetch connections
 */


export default router;