const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firebaseUid: {
        type: String,
        unique: true, // We map the Firebase standard or mock Firebase UID
        required: true
    },
    authMethod: {
        type: String,
        enum: ['Email', 'Phone'],
        required: true
    },
    phone: {
        type: String,
        unique: true, 
        sparse: true // Allows multiple null values if they used Email
    },
    email: {
        type: String,
        unique: true,
        sparse: true // Allows multiple null values if they used Phone
    },
    name: {
        type: String,
        default: 'Resin Customer'
    },
    shippingAddress: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);
