const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const User = require('../models/User');
const { authenticateToken } = require('./auth');

// @route   GET /api/profile/orders
// @desc    Get all orders for the currently authenticated user
router.get('/orders', authenticateToken, async (req, res) => {
    try {
        const userProfile = await User.findById(req.user.id);
        if (!userProfile) return res.status(404).json({ error: 'User not found' });

        // Search for orders matching the user's phone or email
        const query = {};
        if (userProfile.phone) query['user.phone'] = userProfile.phone;
        else if (userProfile.email) query['user.email'] = userProfile.email;
        else return res.json([]);

        const orders = await Order.find(query).sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch (err) {
        console.error('Failed to fetch orders:', err);
        res.status(500).json({ error: 'Server error pulling order history' });
    }
});

// @route   PUT /api/profile/update
// @desc    Update user profile data (e.g. shipping address)
router.put('/update', authenticateToken, async (req, res) => {
    try {
        const { name, email, shippingAddress } = req.body;
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $set: { name, email, shippingAddress } },
            { new: true, runValidators: true }
        ).select('-firebaseUid');
        
        res.json({ success: true, user: updatedUser });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

module.exports = router;
