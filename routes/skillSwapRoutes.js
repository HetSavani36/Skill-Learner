import express from "express";
import { createSkillSwapRequest, respondToSkillSwapRequest, getSkillSwapRequests, getActiveSkillSwaps, completeSkillSwap, getSkillSwapHistory, getSkillSwapHistoryById } from "../controllers/skillSwapController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/:Id", authenticate, createSkillSwapRequest);
router.post("/respond/:id", authenticate, respondToSkillSwapRequest);
router.get("/", authenticate, getSkillSwapRequests);
router.get("/active", authenticate, getActiveSkillSwaps);
router.post("/complete/:id", authenticate, completeSkillSwap);
router.get("/history", authenticate, getSkillSwapHistory);
router.get("/history/:Id", authenticate, getSkillSwapHistoryById);

/**
 * @swagger
 * /skillswap/{Id}:
 *   post:
 *     summary: Create a new SkillSwap request for a specific post
 *     tags: [SkillSwap Requests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: Id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the SkillSwap post to request
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - toUser
 *               - skillOffered
 *               - skillWanted
 *             properties:
 *               toUser:
 *                 type: string
 *               skillOffered:
 *                 type: string
 *               skillWanted:
 *                 type: string
 *               message:
 *                 type: string
 *     responses:
 *       201:
 *         description: SkillSwap request created successfully
 *       400:
 *         description: Invalid input / missing fields / self-request
 *       404:
 *         description: Target post not found
 *       500:
 *         description: Server error
 *
 * /skillswap/respond/{id}:
 *   post:
 *     summary: Respond to a SkillSwap request
 *     tags: [SkillSwap Requests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the SkillSwap request
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - action
 *             properties:
 *               action:
 *                 type: string
 *                 enum: [accept, reject]
 *     responses:
 *       200:
 *         description: Request accepted or rejected
 *       400:
 *         description: Invalid action or already responded
 *       403:
 *         description: Not authorized to respond
 *       404:
 *         description: Request not found
 *       500:
 *         description: Server error
 *
 * /skillswap/:
 *   get:
 *     summary: Get all pending SkillSwap requests for the authenticated user
 *     tags: [SkillSwap Requests]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending requests
 *       500:
 *         description: Server error
 *
 * /skillswap/active:
 *   get:
 *     summary: Get all active SkillSwaps for the authenticated user
 *     tags: [SkillSwap Requests]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of active SkillSwaps
 *       500:
 *         description: Server error
 *
 * /skillswap/complete/{id}:
 *   post:
 *     summary: Complete a SkillSwap (mark as completed and optionally submit links)
 *     tags: [SkillSwap Requests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the active SkillSwap
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               links:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: SkillSwap updated successfully
 *       400:
 *         description: Already completed or invalid request
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Swap or user not found
 *       500:
 *         description: Server error
 *
 * /skillswap/history:
 *   get:
 *     summary: Get completed SkillSwaps for authenticated user (latest 5)
 *     tags: [SkillSwap Requests]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of completed SkillSwaps
 *       500:
 *         description: Server error
 *
 * /skillswap/history/{Id}:
 *   get:
 *     summary: Get completed SkillSwaps for a specific user by ID (latest 5)
 *     tags: [SkillSwap Requests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: Id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user
 *     responses:
 *       200:
 *         description: List of completed SkillSwaps for the user
 *       500:
 *         description: Server error
 */


export default router;