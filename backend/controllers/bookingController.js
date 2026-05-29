const Booking = require("../models/Booking");
const Service = require("../models/Service");
const Pet = require("../models/Pet");
const User = require("../models/User");

// Check if user is an admin
const checkIsAdmin = async (uid) => {
    if (!uid) return false;
    const user = await User.findOne({ firebaseUid: uid });
    return user && user.role === "admin";
};

// Calculate booking price securely on the backend
const calculatePrice = async (serviceKey, bookingData, petId) => {
    const service = await Service.findOne({ serviceKey });
    if (!service) {
        throw new Error("Service not found");
    }

    const pricing = service.pricing || {};
    let total = 0;

    if (serviceKey === "pet_walking") {
        const walkType = bookingData.walkType || "both"; // morning, evening, both
        const rates = pricing || { morning: 15, evening: 15, both: 30 };
        
        let price = Number(rates.both) || 30;
        if (walkType === "morning") price = Number(rates.morning) || 15;
        else if (walkType === "evening") price = Number(rates.evening) || 15;

        total = price;
    } else if (serviceKey === "pet_sitting") {
        const bookingType = bookingData.bookingType || "hourly"; // hourly, oneDay, overnight
        const rates = pricing || { hourly: 15, oneDay: 80, overnightExtra: 25 };

        const hourlyRate = Number(rates.hourly) || 15;
        const oneDayRate = Number(rates.oneDay) || 80;
        const overnightExtraRate = Number(rates.overnightExtra) || 25;

        if (bookingType === "hourly") {
            const hours = parseInt(bookingData.hours) || 1;
            total = hourlyRate * hours;
        } else if (bookingType === "oneDay") {
            total = oneDayRate;
        } else if (bookingType === "overnight") {
            total = oneDayRate + overnightExtraRate;
        }
    } else if (serviceKey === "pet_taxi") {
        const transportType = bookingData.transportType || "both"; // pickup, drop, both
        const rates = pricing || { pickup: 20, drop: 20, both: 35 };

        const pickupRate = Number(rates.pickup) || 20;
        const dropRate = Number(rates.drop) || 20;
        const bothRate = Number(rates.both) || 35;

        if (transportType === "pickup") {
            total = pickupRate;
        } else if (transportType === "drop") {
            total = dropRate;
        } else {
            total = bothRate;
        }
    } else {
        total = 0;
    }

    return { total };
};

// Create a new booking
const createBooking = async (req, res) => {
    try {
        const uid = req.user?.uid;
        if (!uid) {
            return res.status(401).json({ success: false, message: "User not authenticated" });
        }

        const { serviceId, petId, bookingData } = req.body;

        if (!serviceId) {
            return res.status(400).json({ success: false, message: "Service ID is required" });
        }

        // Calculate and verify pricing on backend securely
        const { total } = await calculatePrice(serviceId, bookingData, petId);

        const newBooking = new Booking({
            serviceId,
            userId: uid,
            petId: petId || null,
            bookingData,
            totalPrice: total,
            status: "pending",
            paymentStatus: "unpaid",
        });

        await newBooking.save();

        return res.status(201).json({
            success: true,
            message: "Booking submitted successfully",
            booking: newBooking,
        });
    } catch (error) {
        console.error("Create Booking Error:", error);
        return res.status(500).json({ success: false, message: error.message || "Failed to create booking" });
    }
};

// Fetch bookings
// Normal users see their own bookings; admins see all bookings
const getBookings = async (req, res) => {
    try {
        const uid = req.user?.uid;
        const isAdmin = await checkIsAdmin(uid);

        let query = {};
        if (!isAdmin) {
            query.userId = uid;
        }

        const bookings = await Booking.find(query)
            .populate("petId")
            .sort({ createdAt: -1 });

        // Let's populate user details if admin is requesting
        let bookingsWithUsers = bookings;
        if (isAdmin) {
            const updatedBookings = [];
            for (let b of bookings) {
                const userObj = await User.findOne({ firebaseUid: b.userId });
                const bJson = b.toJSON();
                bJson.user = userObj ? {
                    displayName: userObj.displayName,
                    phone: userObj.phone,
                    email: userObj.email
                } : { displayName: "Pet Parent" };
                updatedBookings.push(bJson);
            }
            bookingsWithUsers = updatedBookings;
        }

        return res.status(200).json({
            success: true,
            bookings: bookingsWithUsers,
        });
    } catch (error) {
        console.error("Get Bookings Error:", error);
        return res.status(500).json({ success: false, message: "Failed to load bookings" });
    }
};

// Update booking status (Admin Only)
const updateBookingStatus = async (req, res) => {
    try {
        const uid = req.user?.uid;
        const isAdmin = await checkIsAdmin(uid);

        if (!isAdmin) {
            return res.status(403).json({ success: false, message: "Access denied. Admins only." });
        }

        const { id } = req.params;
        const { status } = req.body;

        if (!["pending", "approved", "rejected", "completed"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status" });
        }

        const updatedBooking = await Booking.findByIdAndUpdate(
            id,
            { $set: { status } },
            { new: true }
        ).populate("petId");

        if (!updatedBooking) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        // Return populated user details too
        const userObj = await User.findOne({ firebaseUid: updatedBooking.userId });
        const bJson = updatedBooking.toJSON();
        bJson.user = userObj ? {
            displayName: userObj.displayName,
            phone: userObj.phone,
            email: userObj.email
        } : { displayName: "Pet Parent" };

        return res.status(200).json({
            success: true,
            message: `Booking status updated to ${status}`,
            booking: bJson,
        });
    } catch (error) {
        console.error("Update Booking Status Error:", error);
        return res.status(500).json({ success: false, message: "Failed to update booking status" });
    }
};

// Get platform stats (Admin Only)
const getStats = async (req, res) => {
    try {
        const uid = req.user?.uid;
        const isAdmin = await checkIsAdmin(uid);

        if (!isAdmin) {
            return res.status(403).json({ success: false, message: "Access denied. Admins only." });
        }

        const totalServices = await Service.countDocuments();
        const totalBookings = await Booking.countDocuments();
        const pendingBookings = await Booking.countDocuments({ status: "pending" });
        
        // Sum total price of all bookings
        const revenueResult = await Booking.aggregate([
            { $match: { status: { $ne: "rejected" } } }, // Don't include rejected bookings in revenue
            { $group: { _id: null, totalRevenue: { $sum: "$totalPrice" } } }
        ]);

        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

        return res.status(200).json({
            success: true,
            stats: {
                totalServices,
                totalBookings,
                pendingBookings,
                totalRevenue,
            }
        });
    } catch (error) {
        console.error("Get Stats Error:", error);
        return res.status(500).json({ success: false, message: "Failed to load platform stats" });
    }
};

module.exports = {
    createBooking,
    getBookings,
    updateBookingStatus,
    getStats,
};
