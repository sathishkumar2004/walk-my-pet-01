const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        serviceId: {
            type: String, // Dynamic reference to serviceKey (e.g. 'dog_walking')
            required: true,
            index: true,
        },
        userId: {
            type: String, // Firebase UID
            required: true,
            index: true,
        },
        petId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Pet",
            required: false,
        },
        bookingData: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        totalPrice: {
            type: Number,
            required: true,
            default: 0,
        },
        status: {
            type: String,
            enum: ["pending", "approved", "rejected", "completed"],
            default: "pending",
            index: true,
        },
        paymentStatus: {
            type: String,
            enum: ["unpaid", "paid"],
            default: "unpaid",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Booking", bookingSchema);
