const express = require('express');
const router = express.Router();
const Tracking = require('../models/Tracking');
const Order = require('../models/Order');

// GET tracking by Intent ID, Mongo ID, or Phone Number
router.get('/:id', async (req, res) => {
    try {
        let searchTerm = req.params.id;
        let orderId = searchTerm;
        
        // 1. Check if intent ID
        if (searchTerm.startsWith('pi_')) {
            const orderDoc = await Order.findOne({ paymentID: searchTerm });
            if (!orderDoc) return res.status(404).json({ error: 'Tracking Not Found' });
            orderId = orderDoc._id;
        } 
        // 2. Exact match for Mongo ObjectId (24 hex characters)
        else if (/^[0-9a-fA-F]{24}$/.test(searchTerm)) {
            orderId = searchTerm; // It's definitively a raw MongoID
        }
        // 3. Check if Phone Number (mostly digits)
        else if (searchTerm.replace(/\D/g, '').length >= 7) {
            const cleanPhone = searchTerm.replace(/\D/g, '');
            const orderDoc = await Order.findOne({ "user.phone": { $regex: cleanPhone } }).sort({ createdAt: -1 });
            if (!orderDoc) return res.status(404).json({ error: 'No order bound to phone' });
            orderId = orderDoc._id;
        }

        const tracking = await Tracking.findOne({ orderID: orderId });
        
        if (!tracking) {
             return res.json({ currentStatus: 'Processing', estimatedDeliveryDate: null });
        }
        res.json(tracking);

    } catch (err) {
        res.status(500).json({ error: 'Server Error Fetching Trace' });
    }
});

module.exports = router;
