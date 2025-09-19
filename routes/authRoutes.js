import express from "express";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import { register, verifyEmail, login } from "../controllers/authController.js";

const router = express.Router();
const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
const fronendUrl = process.env.FRONTEND_URL || "http://localhost:8080";

// Passport Google Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${backendUrl}/auth/google/callback`,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ email: profile.emails[0].value });
        if (!user) {
          user = new User({
            name: profile.displayName,
            email: profile.emails[0].value,
            avatar: profile.photos[0]?.value,
            password: "google_oauth_no_password",
            emailVerified: true,
          });
          await user.save();
        }
        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);


passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// Routes
router.post("/register", register);
router.get("/verify-email", verifyEmail);
router.post("/login", login);

router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get(
  "/google/callback",
  passport.authenticate("google", { failureRedirect: "/login" }),
  (req, res) => {
    const user = req.user;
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
      discription: user.discription || "",
      skills: user.skills || [],
      createdAt: user.createdAt || null,
      updatedAt: user.updatedAt || null,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.redirect(`${fronendUrl}/auth-success?token=${token}`);
  }
);


/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Registered successfully, verification email sent
 *       400:
 *         description: Missing required fields
 *       409:
 *         description: Email already registered
 *       500:
 *         description: Server error
 *
 * /auth/verify-email:
 *   get:
 *     summary: Verify user's email using token
 *     tags: [Auth]
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Email verification token sent to user
 *     responses:
 *       302:
 *         description: Redirects to frontend with success or error status
 *       500:
 *         description: Server error
 *
 * /auth/login:
 *   post:
 *     summary: Login with email and password
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful, returns JWT token
 *       401:
 *         description: Invalid email or password
 *       403:
 *         description: Email not verified
 *       500:
 *         description: Server error
 *
 * /auth/google:
 *   get:
 *     summary: Authenticate using Google OAuth
 *     tags: [Auth]
 *     responses:
 *       302:
 *         description: Redirects to Google login page
 *
 * /auth/google/callback:
 *   get:
 *     summary: Google OAuth callback URL
 *     tags: [Auth]
 *     responses:
 *       302:
 *         description: Redirects to frontend with JWT token after successful login
 */


export default router;