import jwt from "jsonwebtoken";

export const authenticate = (req, res, next) => {
try {
    const authHeader = req.headers.authorization || "";
    const parts = authHeader.split(" ");
    if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({ message: "Authorization header missing or invalid" });
    }
    const token = parts[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.id;
    req.jwtPayload = payload;
    next();
} catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
}
};