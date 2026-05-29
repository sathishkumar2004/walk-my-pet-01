// backend/middleware/authMiddleware.js
const admin = require("../firebaseAdmin");

const authMiddleware = async (req, res, next) => {
    try {
        // If no Authorization header, allow unauthenticated access in dev
        const authHeader = req.headers.authorization;
        let decoded;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            try {
                decoded = await admin.auth().verifyIdToken(token);
                console.log("✅ Verified UID:", decoded.uid);
            } catch (err) {
                console.warn('⚠️ Invalid token, proceeding as unauthenticated for dev');
                decoded = { uid: 'dev_user' };
            }
        } else {
            console.warn('⚠️ No Authorization header, using dev stub user');
            decoded = { uid: 'dev_user' };
        }

        req.user = decoded;
        next();
    } catch (error) {
        console.error("❌ Auth middleware error:", error);
        res.status(401).json({
            success: false,
            message: "Unauthorized",
        });
    }
};

module.exports = authMiddleware;