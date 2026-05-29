const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        firebaseUid: {
            type: String,
            required: true,
            unique: true,
        },
        phone: {
            type: String,
            default: null,
        },
        role: {
            type: String,
            enum: ['admin', 'worker', 'user'],
            default: 'user',
            required: false,
        },
        displayName: {
            type: String,
            default: null,
        },
        email: {
            type: String,
            default: null,
        },
        address: {
            type: String,
            default: ''
        },
    },
    {
        timestamps: true
    }
);

// Add index for role query performance
userSchema.index({ role: 1 });

module.exports = mongoose.model("User", userSchema);