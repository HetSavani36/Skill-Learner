import Message from "../models/message.js";

export const getMessages = async (req, res) => {
  try {
    const me = req.userId;
    const peer = req.params.peerId;
    const limit = Math.min(parseInt(req.query.limit || "50", 10), 200);
    const before = req.query.before ? new Date(req.query.before) : null;

    const query = {
      $or: [
        { from: me, to: peer },
        { from: peer, to: me },
      ],
    };
    if (before) query.createdAt = { $lt: before };

    const docs = await Message.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.json(docs.reverse());
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch messages" });
  }
};

export const markMessagesRead = async (req, res) => {
  try {
    const me = req.userId;
    const peer = req.params.peerId;
    const result = await Message.updateMany(
      { from: peer, to: me, readAt: null },
      { $set: { readAt: new Date() } }
    );
    return res.json({ updated: result.modifiedCount });
  } catch (err) {
    return res.status(500).json({ message: "Failed to mark read" });
  }
};