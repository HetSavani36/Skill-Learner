import ConnectionRequest from "../models/connectionreq.js";
import User from "../models/user.js";
import Connection from "../models/connect.js";

export const sendConnectionRequest = async (req, res) => {
  try {
    const { toUserId } = req.params;
    const fromUserId = req.userId;

    if (fromUserId === toUserId) return res.status(400).json({ message: "You cannot send a request to yourself" });

    const existing = await ConnectionRequest.findOne({
      fromUser: fromUserId,
      toUser: toUserId,
      status: "pending",
    });
    if (existing) return res.status(400).json({ message: "Request already sent" });

    const fromUser = await User.findById(fromUserId);
    if (fromUser.connections.includes(toUserId)) {
      return res.status(400).json({ message: "Already friends" });
    }

    const request = await ConnectionRequest.create({
      fromUser: fromUserId,
      toUser: toUserId,
      status: "pending",
    });

    return res.status(201).json({ message: "Request sent", request });
  } catch (err) {
    return res.status(500).json({ message: "Failed to send request" });
  }
};

export const getConnectionRequests = async (req, res) => {
  try {
    const userId = req.userId;
    const requests = await ConnectionRequest.find({
      toUser: userId,
      status: "pending",
    }).populate("fromUser", "name email avatar");

    return res.json(requests);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch requests" });
  }
};

export const respondToConnectionRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { action } = req.body;

    const request = await ConnectionRequest.findById(requestId);
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (String(request.toUser) !== String(req.userId)) {
      return res.status(403).json({ message: "Not authorized to respond to this request" });
    }

    if (action === "accept") {
      request.status = "accepted";
      await request.save();

      await User.findByIdAndUpdate(request.fromUser, { $addToSet: { connections: request.toUser } });
      await User.findByIdAndUpdate(request.toUser, { $addToSet: { connections: request.fromUser } });

      return res.json({ message: "Connection accepted" });
    } else if (action === "reject") {
      request.status = "rejected";
      await request.save();
      return res.json({ message: "Connection rejected" });
    } else {
      return res.status(400).json({ message: "Invalid action" });
    }
  } catch (err) {
    return res.status(500).json({ message: "Failed to respond to request" });
  }
};

export const getConnections = async (req, res) => {
  try {
    const userId = req.userId;
    const connections = await Connection.find({ users: userId }).populate("users", "name email avatar");
    return res.json(connections);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch connections" });
  }
};

export const getFriends = async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate("connections", "_id name email avatar");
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
    console.error("Failed to fetch friends:", err);
    return res.status(500).json({ message: "Failed to fetch friends", data: [] });
  }
};