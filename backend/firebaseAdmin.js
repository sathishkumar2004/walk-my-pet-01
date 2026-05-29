const admin = require("firebase-admin");
const path = require("path");

const serviceAccountPath =
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    path.join(__dirname, "serviceAccountKey.json");

let serviceAccount;

try {
    serviceAccount = require(serviceAccountPath);
} catch (err) {
    console.error(
        "❌ Firebase service account missing!\n" +
        "Place serviceAccountKey.json in backend/ or set GOOGLE_APPLICATION_CREDENTIALS"
    );
    process.exit(1);
}

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
});

module.exports = admin;