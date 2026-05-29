const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

require("dotenv").config();

// Enable Mongoose debug – logs every query
mongoose.set("debug", true);

const authRoutes = require("./routes/authRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const petRoutes = require("./routes/petRoutes");
const healthRoutes = require("./routes/health");
const bookingRoutes = require("./routes/bookingRoutes");
// const workerRoutes = require("./routes/workerRoutes");
// const chatRoutes = require("./routes/chatRoutes");
// const notificationRoutes = require("./routes/notificationRoutes");

//token verify middleware
const verifyIdToken = require("./middleware/authMiddleware")

const { seedServices } = require("./controllers/serviceController");
// const autoSeed = require("./utils/seed");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
    },
});

// Bind io to app for access in controllers
app.set("io", io);

// MIDDLEWARE
app.use(cors());
app.use(express.json());

app.use("/api", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/pets", petRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api", healthRoutes);
// app.use("/api/workers", workerRoutes);
// app.use("/api/chats", chatRoutes);
// app.use("/api/notifications", notificationRoutes);

// SOCKET.IO CONNECTION
io.on("connection", (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Join room based on Booking ID
    socket.on("join_room", ({ bookingId }) => {
        socket.join(bookingId.toString());
        console.log(`👥 Client ${socket.id} joined room: ${bookingId}`);
    });

    // Handle messages
    socket.on("send_message", async (data) => {
        const { bookingId, senderId, receiverId, text, image } = data;
        try {
            const newMessage = new Message({
                bookingId,
                senderId,
                receiverId,
                text,
                image,
            });
            await newMessage.save();

            // Emit to all users in the booking room
            io.to(bookingId.toString()).emit("new_message", newMessage);
            console.log(`💬 Message sent in room ${bookingId} from ${senderId}`);
        } catch (error) {
            console.error("Socket send_message error:", error);
        }
    });

    // Handle typing indicators
    socket.on("typing", ({ bookingId, senderId, isTyping }) => {
        socket.to(bookingId.toString()).emit("typing_status", { senderId, isTyping });
    });

    socket.on("disconnect", () => {
        console.log(`🔌 Client disconnected: ${socket.id}`);
    });
});

// PORT
const PORT = process.env.PORT || 5000;

// ---------- DATABASE CONNECTION ----------
const { MongoMemoryServer } = require("mongodb-memory-server");

async function connectToDatabase() {
    // Try external MongoDB via MONGODB_URI if provided
    if (process.env.MONGODB_URI) {
        try {
            await mongoose.connect(process.env.MONGODB_URI);
            console.log('✅ MongoDB Connected (External)');
            console.log(`📝 Database URI: ${process.env.MONGODB_URI}`);
            return;
        } catch (err) {
            console.error('❌ Failed to connect to external MongoDB:', err);
        }
    }

    // Fallback to local persistent MongoDB
    const localUri = 'mongodb://127.0.0.1:27017/walk-my-pet';
    try {
        await mongoose.connect(localUri, {
            serverSelectionTimeoutMS: 5000,
            connectTimeoutMS: 5000,
        });
        console.log('✅ MongoDB Connected (Local Persistent)');
        console.log(`📝 Database URI: ${localUri}`);
        return;
    } catch (err) {
        console.error('❌ Failed to connect to local MongoDB:', err);
        // Exit process – do not fall back to in‑memory DB to avoid data loss
        process.exit(1);
    }
}


// Start server after database connection
async function startServer() {
    try {
        await connectToDatabase();
        console.log("✅ Database connection established");

        // Run default services seeder
        try {
            await seedServices();
            console.log("✅ Default services seeded");
        } catch (seedErr) {
            console.error("❌ Seeding default services failed:", seedErr);
        }

        server.listen(PORT, () => {
            console.log(`\n🚀 Server running on http://localhost:${PORT}`);
            console.log(`📡 Socket.IO ready for connections\n`);
        }).on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                console.error(`❌ Port ${PORT} is already in use`);
                process.exit(1);
            } else {
                console.error("Server error:", err);
            }
        });
    } catch (err) {
        console.error("❌ Failed to start server:", err);
        process.exit(1);
    }
}

startServer();