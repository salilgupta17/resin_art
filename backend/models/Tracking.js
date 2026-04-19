const mongoose = require('mongoose');

const trackingSchema = new mongoose.Schema({
    orderID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true,
        unique: true
    },
    currentStatus: {
        type: String,
        enum: ['Processing', 'Shipped', 'In-Transit', 'Delivered'],
        default: 'Processing'
    },
    estimatedDeliveryDate: {
        type: Date
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Tracking', trackingSchema);
