import crypto from "crypto";
import nodemailer from "nodemailer";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

const fronendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
const backendUrl = process.env.BACKEND_URL || "http://localhost:3000";

export const register = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required" });

    let user = await User.findOne({ email });

    if (user && !user.emailVerified) {
      const token = crypto.randomBytes(32).toString("hex");
      user.verifyToken = token;
      user.verifyTokenExpires = new Date(Date.now() + 3600000);
      await user.save();

      const link = `${backendUrl}/api/auth/verify-email?token=${token}`;
      try {
        const transporter = nodemailer.createTransport({
          service: "Gmail",
          auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
        });
        await transporter.sendMail({
          from: '"SkillSwap" <no-reply@solotodo.com>',
          to: user.email,
          subject: "Verify Your Email",
          html: `<h3>Hello, ${user.name}</h3><p>Click below to verify your email:</p><a href="${link}">${link}</a>`,
        });
      } catch (_) {}

      return res.status(200).json({ message: "Email exists but not verified. Verification email resent." });
    }

    if (user && user.emailVerified) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const token = crypto.randomBytes(32).toString("hex");
    user = await User.create({
      name,
      email,
      password,
      verifyToken: token,
      verifyTokenExpires: new Date(Date.now() + 3600000),
    });

    const link = `${backendUrl}/api/auth/verify-email?token=${token}`;
    try {
      const transporter = nodemailer.createTransport({
        service: "Gmail",
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
      });
      await transporter.sendMail({
        from: '"SkillSwap" <no-reply@solotodo.com>',
        to: user.email,
        subject: "Verify Your Email",
        html: `<h3>Hello, ${name}</h3><p>Click below to verify your email:</p><a href="${link}">${link}</a>`,
      });
    } catch (_) {}

    return res.status(201).json({ message: "Registered! Check your email to verify." });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", details: error.message });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const token = String(req.query.token || "").trim();
    if (!token) return res.redirect(`${fronendUrl}/email-verification?status=error`);

    const user = await User.findOne({
      verifyToken: token,
      verifyTokenExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.redirect(`${fronendUrl}/email-verification?status=error`);
    }

    user.emailVerified = true;
    user.verifyToken = null;
    user.verifyTokenExpires = null;
    await user.save();

    return res.redirect(`${fronendUrl}/email-verification?status=success`);
  } catch (err) {
    console.error("Email verification failed:", err);
    return res.redirect(`${fronendUrl}/email-verification?status=error`);
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid email or password" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

    if (!user.emailVerified) {
      return res.status(403).json({ message: "Email not verified. Please verify your email first." });
    }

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
    return res.json({ token });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};