import express from "express";
import { getBadges } from "../controllers/badgeController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * /badges:
 *   get:
 *     summary: Get user badges
 *     description: Returns a list of badges earned by the authenticated user based on connections and skill swaps.
 *     tags: [Badges]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user badges
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: string
 *               example:
 *                 - "First Connection"
 *                 - "Extrovert"
 *                 - "First Swap"
 *                 - "Ten Swap"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       404:
 *         description: User not found
 */
router.get("/", authenticate, getBadges);

export default router;