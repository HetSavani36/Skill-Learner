import express from "express";
import { sendConnectionRequest, getConnectionRequests, respondToConnectionRequest, getConnections, getFriends } from "../controllers/connectionController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * /connections/request/{toUserId}:
 *   post:
 *     summary: Send a connection request
 *     tags: [Connections]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: toUserId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user to connect with
 *     responses:
 *       201:
 *         description: Request sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 request:
 *                   type: object
 *       400:
 *         description: Invalid request (already sent / self request / already friends)
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed to send request
 */
router.post("/request/:toUserId", authenticate, sendConnectionRequest);

/**
 * @swagger
 * /connections/requests:
 *   get:
 *     summary: Get pending connection requests
 *     tags: [Connections]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   fromUser:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       email:
 *                         type: string
 *                       avatar:
 *                         type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed to fetch requests
 */
router.get("/requests", authenticate, getConnectionRequests);

/**
 * @swagger
 * /connections/respond/{requestId}:
 *   post:
 *     summary: Respond to a connection request
 *     tags: [Connections]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: requestId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the connection request
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               action:
 *                 type: string
 *                 enum: [accept, reject]
 *                 example: accept
 *     responses:
 *       200:
 *         description: Request accepted or rejected
 *       400:
 *         description: Invalid action
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Not authorized to respond
 *       404:
 *         description: Request not found
 *       500:
 *         description: Failed to respond
 */
router.post("/respond/:requestId", authenticate, respondToConnectionRequest);

/**
 * @swagger
 * /connections:
 *   get:
 *     summary: Get all user connections
 *     tags: [Connections]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of connections
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   users:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         email:
 *                           type: string
 *                         avatar:
 *                           type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed to fetch connections
 */
router.get("/", authenticate, getConnections);

/**
 * @swagger
 * /connections/friends:
 *   get:
 *     summary: Get user's friends
 *     tags: [Connections]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user friends
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       email:
 *                         type: string
 *                       avatar:
 *                         type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 *       500:
 *         description: Failed to fetch friends
 */
router.get("/friends", authenticate, getFriends);


export default router;