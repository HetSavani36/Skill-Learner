import express from "express";
import { getMessages, markMessagesRead } from "../controllers/messageController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:peerId", authenticate, getMessages);
router.post("/:peerId/read", authenticate, markMessagesRead);

/**
 * @swagger
 * /messages/{peerId}:
 *   get:
 *     summary: Get messages between the authenticated user and a peer
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: peerId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the peer user
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 200
 *         description: Maximum number of messages to fetch
 *       - in: query
 *         name: before
 *         required: false
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fetch messages created before this date
 *     responses:
 *       200:
 *         description: List of messages
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   from:
 *                     type: string
 *                   to:
 *                     type: string
 *                   content:
 *                     type: string
 *                   readAt:
 *                     type: string
 *                     format: date-time
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed to fetch messages
 *
 * /messages/{peerId}/read:
 *   post:
 *     summary: Mark all messages from a peer as read
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: peerId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the peer user
 *     responses:
 *       200:
 *         description: Messages marked as read
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 updated:
 *                   type: integer
 *                   description: Number of messages updated
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed to mark messages as read
 */


export default router;