// backend/middleware/verifyToken.js
const admin = require("../firebaseAdmin");

const verifyToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please provide a valid token."
            });
        }

        const token = authHeader.split(' ')[1];
        const decoded = await admin.auth().verifyIdToken(token);

        console.log("✅ Verified UID:", decoded.uid);
        req.user = decoded;
        next();
    } catch (err) {
        console.error("❌ Token verification error:", err);
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

module.exports = verifyToken;