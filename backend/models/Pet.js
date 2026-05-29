const mongoose = require('mongoose');

const petSchema = new mongoose.Schema({
    firebaseUid: {
        type: String,
        required: true,
        index: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String,
        required: true,
        enum: ['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'],
        default: 'Dog'
    },
    breed: {
        type: String,
        trim: true,
        default: ''
    },
    age: {
        type: String,
        default: ''
    },
    weight: {
        type: String,
        default: ''
    },
    notes: {
        type: String,
        default: ''
    },
    imageUrl: {
        type: String,
        default: ''
    }
}, { timestamps: true });

module.exports = mongoose.model('Pet', petSchema);
